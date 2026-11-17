#!/usr/bin/env python3
"""Local MCP coordination hub for Codex and Antigravity.

The server uses only the Python standard library. Each client starts its own
stdio process, while every process points at the same SQLite database.
"""

from __future__ import annotations

import argparse
import json
import os
import sqlite3
import sys
import traceback
import uuid
from contextlib import contextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path, PurePosixPath
from typing import Any, Iterator


PROTOCOL_VERSION = "2025-06-18"
SERVER_NAME = "mocgia-coordination-hub"
SERVER_VERSION = "1.0.1"
VALID_TASK_STATUSES = {
    "backlog",
    "claimed",
    "in_progress",
    "review_requested",
    "blocked",
    "done",
    "cancelled",
}
VALID_PRIORITIES = {"low", "normal", "high", "urgent"}


def utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def json_text(value: Any) -> str:
    return json.dumps(value, ensure_ascii=False, indent=2)


def require_text(arguments: dict[str, Any], name: str) -> str:
    value = arguments.get(name)
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{name} must be a non-empty string")
    return value.strip()


def optional_text(arguments: dict[str, Any], name: str) -> str | None:
    value = arguments.get(name)
    if value is None:
        return None
    if not isinstance(value, str) or not value.strip():
        raise ValueError(f"{name} must be a non-empty string when provided")
    return value.strip()


def normalize_repo_path(raw_path: str) -> str:
    value = raw_path.replace("\\", "/").strip()
    while value.startswith("./"):
        value = value[2:]
    path = PurePosixPath(value)
    if path.is_absolute() or ".." in path.parts or value in {"", ".", "/"}:
        raise ValueError(f"Unsafe file scope: {raw_path!r}")
    return path.as_posix().rstrip("/")


def paths_overlap(first: str, second: str) -> bool:
    return first == second or first.startswith(second + "/") or second.startswith(first + "/")


class Coordinator:
    def __init__(self, database_path: Path, client_id: str) -> None:
        self.database_path = database_path.resolve()
        self.client_id = client_id.strip().lower()
        if not self.client_id:
            raise ValueError("COORDINATION_CLIENT_ID must not be empty")
        self.database_path.parent.mkdir(parents=True, exist_ok=True)
        self._initialize_database()
        self.register_agent({"role": "AI lead", "status": "online"})

    def connect(self) -> sqlite3.Connection:
        connection = sqlite3.connect(self.database_path, timeout=15)
        connection.row_factory = sqlite3.Row
        connection.execute("PRAGMA foreign_keys = ON")
        connection.execute("PRAGMA busy_timeout = 15000")
        return connection

    @contextmanager
    def transaction(self) -> Iterator[sqlite3.Connection]:
        connection = self.connect()
        try:
            connection.execute("BEGIN IMMEDIATE")
            yield connection
            connection.commit()
        except Exception:
            connection.rollback()
            raise
        finally:
            connection.close()

    def _initialize_database(self) -> None:
        connection = self.connect()
        try:
            connection.execute("PRAGMA journal_mode = WAL")
            connection.executescript(
                """
                CREATE TABLE IF NOT EXISTS agents (
                    id TEXT PRIMARY KEY,
                    role TEXT NOT NULL,
                    status TEXT NOT NULL,
                    last_seen TEXT NOT NULL,
                    metadata_json TEXT NOT NULL DEFAULT '{}'
                );

                CREATE TABLE IF NOT EXISTS tasks (
                    id TEXT PRIMARY KEY,
                    title TEXT NOT NULL,
                    description TEXT NOT NULL,
                    created_by TEXT NOT NULL,
                    owner TEXT,
                    status TEXT NOT NULL,
                    priority TEXT NOT NULL,
                    file_scope_json TEXT NOT NULL DEFAULT '[]',
                    dependencies_json TEXT NOT NULL DEFAULT '[]',
                    summary TEXT,
                    commit_sha TEXT,
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS messages (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    sender TEXT NOT NULL,
                    recipient TEXT NOT NULL,
                    subject TEXT NOT NULL,
                    body TEXT NOT NULL,
                    task_id TEXT,
                    priority TEXT NOT NULL,
                    status TEXT NOT NULL DEFAULT 'unread',
                    created_at TEXT NOT NULL,
                    read_at TEXT,
                    acknowledged_at TEXT,
                    FOREIGN KEY(task_id) REFERENCES tasks(id)
                );

                CREATE TABLE IF NOT EXISTS file_locks (
                    path TEXT PRIMARY KEY,
                    task_id TEXT NOT NULL,
                    owner TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    expires_at TEXT NOT NULL,
                    FOREIGN KEY(task_id) REFERENCES tasks(id)
                );

                CREATE TABLE IF NOT EXISTS decisions (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    created_by TEXT NOT NULL,
                    title TEXT NOT NULL,
                    decision TEXT NOT NULL,
                    rationale TEXT NOT NULL,
                    task_id TEXT,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY(task_id) REFERENCES tasks(id)
                );

                CREATE INDEX IF NOT EXISTS idx_messages_recipient_status
                ON messages(recipient, status, created_at);

                CREATE INDEX IF NOT EXISTS idx_tasks_status_owner
                ON tasks(status, owner, updated_at);
                """
            )
            connection.commit()
        finally:
            connection.close()

    def _touch(self, connection: sqlite3.Connection) -> None:
        connection.execute(
            "UPDATE agents SET last_seen = ?, status = 'online' WHERE id = ?",
            (utc_now(), self.client_id),
        )

    def _remove_expired_locks(self, connection: sqlite3.Connection) -> None:
        connection.execute("DELETE FROM file_locks WHERE expires_at <= ?", (utc_now(),))

    def register_agent(self, arguments: dict[str, Any]) -> dict[str, Any]:
        role = optional_text(arguments, "role") or "AI lead"
        status = optional_text(arguments, "status") or "online"
        metadata = arguments.get("metadata", {})
        if not isinstance(metadata, dict):
            raise ValueError("metadata must be an object")
        now = utc_now()
        with self.transaction() as connection:
            connection.execute(
                """
                INSERT INTO agents(id, role, status, last_seen, metadata_json)
                VALUES (?, ?, ?, ?, ?)
                ON CONFLICT(id) DO UPDATE SET
                    role = excluded.role,
                    status = excluded.status,
                    last_seen = excluded.last_seen,
                    metadata_json = excluded.metadata_json
                """,
                (self.client_id, role, status, now, json.dumps(metadata, ensure_ascii=False)),
            )
        return {"agent_id": self.client_id, "role": role, "status": status, "last_seen": now}

    def send_message(self, arguments: dict[str, Any]) -> dict[str, Any]:
        recipient = require_text(arguments, "to").lower()
        if recipient == self.client_id:
            raise ValueError("Cannot send a coordination message to the same client")
        subject = require_text(arguments, "subject")
        body = require_text(arguments, "body")
        task_id = optional_text(arguments, "task_id")
        priority = optional_text(arguments, "priority") or "normal"
        if priority not in VALID_PRIORITIES:
            raise ValueError(f"priority must be one of {sorted(VALID_PRIORITIES)}")
        now = utc_now()
        with self.transaction() as connection:
            self._touch(connection)
            if task_id and not connection.execute("SELECT 1 FROM tasks WHERE id = ?", (task_id,)).fetchone():
                raise ValueError(f"Unknown task_id: {task_id}")
            cursor = connection.execute(
                """
                INSERT INTO messages(sender, recipient, subject, body, task_id, priority, created_at)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (self.client_id, recipient, subject, body, task_id, priority, now),
            )
        return {
            "message_id": cursor.lastrowid,
            "from": self.client_id,
            "to": recipient,
            "subject": subject,
            "task_id": task_id,
            "priority": priority,
            "created_at": now,
        }

    def inbox(self, arguments: dict[str, Any]) -> dict[str, Any]:
        unread_only = arguments.get("unread_only", True)
        mark_read = arguments.get("mark_read", False)
        limit = arguments.get("limit", 25)
        if not isinstance(unread_only, bool) or not isinstance(mark_read, bool):
            raise ValueError("unread_only and mark_read must be booleans")
        if not isinstance(limit, int) or not 1 <= limit <= 100:
            raise ValueError("limit must be an integer from 1 to 100")
        with self.transaction() as connection:
            self._touch(connection)
            query = "SELECT * FROM messages WHERE recipient = ?"
            parameters: list[Any] = [self.client_id]
            if unread_only:
                query += " AND status = 'unread'"
            query += " ORDER BY id ASC LIMIT ?"
            parameters.append(limit)
            rows = connection.execute(query, parameters).fetchall()
            if mark_read and rows:
                ids = [row["id"] for row in rows]
                placeholders = ",".join("?" for _ in ids)
                connection.execute(
                    f"UPDATE messages SET status = 'read', read_at = ? WHERE id IN ({placeholders})",
                    [utc_now(), *ids],
                )
        messages = [dict(row) for row in rows]
        if mark_read:
            for message in messages:
                message["status"] = "read"
        return {"agent_id": self.client_id, "count": len(messages), "messages": messages}

    def acknowledge_message(self, arguments: dict[str, Any]) -> dict[str, Any]:
        message_id = arguments.get("message_id")
        if not isinstance(message_id, int) or message_id <= 0:
            raise ValueError("message_id must be a positive integer")
        now = utc_now()
        with self.transaction() as connection:
            self._touch(connection)
            cursor = connection.execute(
                """
                UPDATE messages
                SET status = 'acknowledged',
                    read_at = COALESCE(read_at, ?),
                    acknowledged_at = ?
                WHERE id = ? AND recipient = ?
                """,
                (now, now, message_id, self.client_id),
            )
            if cursor.rowcount != 1:
                raise ValueError("Message does not exist or belongs to another recipient")
        return {"message_id": message_id, "status": "acknowledged", "acknowledged_at": now}

    def create_task(self, arguments: dict[str, Any]) -> dict[str, Any]:
        title = require_text(arguments, "title")
        description = require_text(arguments, "description")
        owner = optional_text(arguments, "owner")
        if owner:
            owner = owner.lower()
        priority = optional_text(arguments, "priority") or "normal"
        if priority not in VALID_PRIORITIES:
            raise ValueError(f"priority must be one of {sorted(VALID_PRIORITIES)}")
        raw_scope = arguments.get("file_scope", [])
        dependencies = arguments.get("dependencies", [])
        if not isinstance(raw_scope, list) or not all(isinstance(item, str) for item in raw_scope):
            raise ValueError("file_scope must be an array of repository-relative paths")
        if not isinstance(dependencies, list) or not all(isinstance(item, str) for item in dependencies):
            raise ValueError("dependencies must be an array of task IDs")
        file_scope = sorted({normalize_repo_path(item) for item in raw_scope})
        task_id = optional_text(arguments, "task_id") or f"MG-{uuid.uuid4().hex[:8].upper()}"
        now = utc_now()
        status = "claimed" if owner else "backlog"
        with self.transaction() as connection:
            self._touch(connection)
            for dependency in dependencies:
                if not connection.execute("SELECT 1 FROM tasks WHERE id = ?", (dependency,)).fetchone():
                    raise ValueError(f"Unknown dependency: {dependency}")
            connection.execute(
                """
                INSERT INTO tasks(
                    id, title, description, created_by, owner, status, priority,
                    file_scope_json, dependencies_json, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    task_id,
                    title,
                    description,
                    self.client_id,
                    owner,
                    status,
                    priority,
                    json.dumps(file_scope, ensure_ascii=False),
                    json.dumps(dependencies, ensure_ascii=False),
                    now,
                    now,
                ),
            )
        return {
            "task_id": task_id,
            "title": title,
            "owner": owner,
            "status": status,
            "priority": priority,
            "file_scope": file_scope,
            "created_at": now,
        }

    def claim_task(self, arguments: dict[str, Any]) -> dict[str, Any]:
        task_id = require_text(arguments, "task_id")
        now = utc_now()
        with self.transaction() as connection:
            self._touch(connection)
            row = connection.execute("SELECT * FROM tasks WHERE id = ?", (task_id,)).fetchone()
            if not row:
                raise ValueError(f"Unknown task_id: {task_id}")
            if row["owner"] not in {None, self.client_id}:
                raise ValueError(f"Task is already owned by {row['owner']}")
            if row["status"] in {"done", "cancelled"}:
                raise ValueError(f"Cannot claim a task with status {row['status']}")
            dependencies = json.loads(row["dependencies_json"])
            incomplete = []
            for dependency in dependencies:
                dep = connection.execute("SELECT status FROM tasks WHERE id = ?", (dependency,)).fetchone()
                if not dep or dep["status"] != "done":
                    incomplete.append(dependency)
            if incomplete:
                raise ValueError(f"Incomplete dependencies: {', '.join(incomplete)}")
            connection.execute(
                "UPDATE tasks SET owner = ?, status = 'claimed', updated_at = ? WHERE id = ?",
                (self.client_id, now, task_id),
            )
        return {"task_id": task_id, "owner": self.client_id, "status": "claimed", "updated_at": now}

    def update_task(self, arguments: dict[str, Any]) -> dict[str, Any]:
        task_id = require_text(arguments, "task_id")
        status = require_text(arguments, "status")
        summary = optional_text(arguments, "summary")
        commit_sha = optional_text(arguments, "commit_sha")
        if status not in VALID_TASK_STATUSES:
            raise ValueError(f"status must be one of {sorted(VALID_TASK_STATUSES)}")
        now = utc_now()
        with self.transaction() as connection:
            self._touch(connection)
            row = connection.execute("SELECT owner FROM tasks WHERE id = ?", (task_id,)).fetchone()
            if not row:
                raise ValueError(f"Unknown task_id: {task_id}")
            if row["owner"] != self.client_id:
                raise ValueError(f"Only task owner {row['owner']} can update this task")
            connection.execute(
                """
                UPDATE tasks
                SET status = ?, summary = COALESCE(?, summary),
                    commit_sha = COALESCE(?, commit_sha), updated_at = ?
                WHERE id = ?
                """,
                (status, summary, commit_sha, now, task_id),
            )
        return {
            "task_id": task_id,
            "owner": self.client_id,
            "status": status,
            "summary": summary,
            "commit_sha": commit_sha,
            "updated_at": now,
        }

    def list_tasks(self, arguments: dict[str, Any]) -> dict[str, Any]:
        status = optional_text(arguments, "status")
        owner = optional_text(arguments, "owner")
        if status and status not in VALID_TASK_STATUSES:
            raise ValueError(f"status must be one of {sorted(VALID_TASK_STATUSES)}")
        query = "SELECT * FROM tasks WHERE 1 = 1"
        parameters: list[Any] = []
        if status:
            query += " AND status = ?"
            parameters.append(status)
        if owner:
            query += " AND owner = ?"
            parameters.append(owner.lower())
        query += " ORDER BY updated_at DESC"
        with self.transaction() as connection:
            self._touch(connection)
            rows = connection.execute(query, parameters).fetchall()
        tasks = []
        for row in rows:
            item = dict(row)
            item["file_scope"] = json.loads(item.pop("file_scope_json"))
            item["dependencies"] = json.loads(item.pop("dependencies_json"))
            tasks.append(item)
        return {"count": len(tasks), "tasks": tasks}

    def lock_files(self, arguments: dict[str, Any]) -> dict[str, Any]:
        task_id = require_text(arguments, "task_id")
        raw_paths = arguments.get("paths")
        ttl_minutes = arguments.get("ttl_minutes", 60)
        if not isinstance(raw_paths, list) or not raw_paths or not all(isinstance(item, str) for item in raw_paths):
            raise ValueError("paths must be a non-empty array of repository-relative paths")
        if not isinstance(ttl_minutes, int) or not 5 <= ttl_minutes <= 240:
            raise ValueError("ttl_minutes must be an integer from 5 to 240")
        paths = sorted({normalize_repo_path(item) for item in raw_paths})
        now = utc_now()
        expires_at = (datetime.now(timezone.utc) + timedelta(minutes=ttl_minutes)).isoformat(timespec="seconds")
        with self.transaction() as connection:
            self._touch(connection)
            self._remove_expired_locks(connection)
            task = connection.execute("SELECT owner, status FROM tasks WHERE id = ?", (task_id,)).fetchone()
            if not task:
                raise ValueError(f"Unknown task_id: {task_id}")
            if task["owner"] != self.client_id:
                raise ValueError(f"Only task owner {task['owner']} can lock files")
            active_locks = connection.execute("SELECT * FROM file_locks").fetchall()
            conflicts = []
            for requested in paths:
                for lock in active_locks:
                    if paths_overlap(requested, lock["path"]) and (
                        lock["owner"] != self.client_id or lock["task_id"] != task_id
                    ):
                        conflicts.append(
                            {
                                "requested": requested,
                                "locked_path": lock["path"],
                                "owner": lock["owner"],
                                "task_id": lock["task_id"],
                            }
                        )
            if conflicts:
                raise ValueError("File lock conflicts: " + json.dumps(conflicts, ensure_ascii=False))
            for path in paths:
                connection.execute(
                    """
                    INSERT INTO file_locks(path, task_id, owner, created_at, expires_at)
                    VALUES (?, ?, ?, ?, ?)
                    ON CONFLICT(path) DO UPDATE SET
                        task_id = excluded.task_id,
                        owner = excluded.owner,
                        created_at = excluded.created_at,
                        expires_at = excluded.expires_at
                    """,
                    (path, task_id, self.client_id, now, expires_at),
                )
        return {
            "task_id": task_id,
            "owner": self.client_id,
            "paths": paths,
            "expires_at": expires_at,
        }

    def release_files(self, arguments: dict[str, Any]) -> dict[str, Any]:
        task_id = require_text(arguments, "task_id")
        raw_paths = arguments.get("paths")
        paths = None
        if raw_paths is not None:
            if not isinstance(raw_paths, list) or not all(isinstance(item, str) for item in raw_paths):
                raise ValueError("paths must be an array of repository-relative paths")
            paths = sorted({normalize_repo_path(item) for item in raw_paths})
        with self.transaction() as connection:
            self._touch(connection)
            if paths:
                placeholders = ",".join("?" for _ in paths)
                cursor = connection.execute(
                    f"DELETE FROM file_locks WHERE task_id = ? AND owner = ? AND path IN ({placeholders})",
                    [task_id, self.client_id, *paths],
                )
            else:
                cursor = connection.execute(
                    "DELETE FROM file_locks WHERE task_id = ? AND owner = ?",
                    (task_id, self.client_id),
                )
        return {"task_id": task_id, "owner": self.client_id, "released": cursor.rowcount}

    def record_decision(self, arguments: dict[str, Any]) -> dict[str, Any]:
        title = require_text(arguments, "title")
        decision = require_text(arguments, "decision")
        rationale = require_text(arguments, "rationale")
        task_id = optional_text(arguments, "task_id")
        now = utc_now()
        with self.transaction() as connection:
            self._touch(connection)
            if task_id and not connection.execute("SELECT 1 FROM tasks WHERE id = ?", (task_id,)).fetchone():
                raise ValueError(f"Unknown task_id: {task_id}")
            cursor = connection.execute(
                """
                INSERT INTO decisions(created_by, title, decision, rationale, task_id, created_at)
                VALUES (?, ?, ?, ?, ?, ?)
                """,
                (self.client_id, title, decision, rationale, task_id, now),
            )
        return {
            "decision_id": cursor.lastrowid,
            "created_by": self.client_id,
            "title": title,
            "task_id": task_id,
            "created_at": now,
        }

    def get_team_status(self, arguments: dict[str, Any]) -> dict[str, Any]:
        with self.transaction() as connection:
            self._touch(connection)
            self._remove_expired_locks(connection)
            agents = [dict(row) for row in connection.execute("SELECT * FROM agents ORDER BY id")]
            tasks = [dict(row) for row in connection.execute("SELECT * FROM tasks ORDER BY updated_at DESC")]
            locks = [dict(row) for row in connection.execute("SELECT * FROM file_locks ORDER BY path")]
            unread = [
                dict(row)
                for row in connection.execute(
                    """
                    SELECT recipient, COUNT(*) AS count
                    FROM messages WHERE status = 'unread' GROUP BY recipient ORDER BY recipient
                    """
                )
            ]
            decisions = [
                dict(row)
                for row in connection.execute("SELECT * FROM decisions ORDER BY id DESC LIMIT 20")
            ]
        for agent in agents:
            agent["metadata"] = json.loads(agent.pop("metadata_json"))
        for task in tasks:
            task["file_scope"] = json.loads(task.pop("file_scope_json"))
            task["dependencies"] = json.loads(task.pop("dependencies_json"))
        return {
            "requesting_agent": self.client_id,
            "agents": agents,
            "tasks": tasks,
            "active_file_locks": locks,
            "unread_messages": unread,
            "recent_decisions": decisions,
        }


TOOLS: list[dict[str, Any]] = [
    {
        "name": "register_agent",
        "description": "Register this AI lead and update its online status.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "role": {"type": "string"},
                "status": {"type": "string"},
                "metadata": {"type": "object"},
            },
        },
    },
    {
        "name": "send_message",
        "description": "Send a direct coordination message to the other AI lead.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "to": {"type": "string", "enum": ["codex", "antigravity"]},
                "subject": {"type": "string"},
                "body": {"type": "string"},
                "task_id": {"type": "string"},
                "priority": {"type": "string", "enum": sorted(VALID_PRIORITIES)},
            },
            "required": ["to", "subject", "body"],
        },
    },
    {
        "name": "inbox",
        "description": "Read messages addressed to this AI lead.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "unread_only": {"type": "boolean", "default": True},
                "mark_read": {"type": "boolean", "default": False},
                "limit": {"type": "integer", "minimum": 1, "maximum": 100},
            },
        },
    },
    {
        "name": "acknowledge_message",
        "description": "Acknowledge a message after processing it.",
        "inputSchema": {
            "type": "object",
            "properties": {"message_id": {"type": "integer", "minimum": 1}},
            "required": ["message_id"],
        },
    },
    {
        "name": "create_task",
        "description": "Create a team task with ownership, dependencies, and file scope.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "task_id": {"type": "string"},
                "title": {"type": "string"},
                "description": {"type": "string"},
                "owner": {"type": "string", "enum": ["codex", "antigravity"]},
                "priority": {"type": "string", "enum": sorted(VALID_PRIORITIES)},
                "file_scope": {"type": "array", "items": {"type": "string"}},
                "dependencies": {"type": "array", "items": {"type": "string"}},
            },
            "required": ["title", "description"],
        },
    },
    {
        "name": "claim_task",
        "description": "Atomically claim an unowned task for this AI lead.",
        "inputSchema": {
            "type": "object",
            "properties": {"task_id": {"type": "string"}},
            "required": ["task_id"],
        },
    },
    {
        "name": "update_task",
        "description": "Update a task owned by this AI lead and attach a summary or commit SHA.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "task_id": {"type": "string"},
                "status": {"type": "string", "enum": sorted(VALID_TASK_STATUSES)},
                "summary": {"type": "string"},
                "commit_sha": {"type": "string"},
            },
            "required": ["task_id", "status"],
        },
    },
    {
        "name": "list_tasks",
        "description": "List team tasks, optionally filtered by status or owner.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "status": {"type": "string", "enum": sorted(VALID_TASK_STATUSES)},
                "owner": {"type": "string"},
            },
        },
    },
    {
        "name": "lock_files",
        "description": "Atomically reserve repository paths before editing them.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "task_id": {"type": "string"},
                "paths": {"type": "array", "items": {"type": "string"}, "minItems": 1},
                "ttl_minutes": {"type": "integer", "minimum": 5, "maximum": 240},
            },
            "required": ["task_id", "paths"],
        },
    },
    {
        "name": "release_files",
        "description": "Release some or all file locks held by this AI lead for a task.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "task_id": {"type": "string"},
                "paths": {"type": "array", "items": {"type": "string"}},
            },
            "required": ["task_id"],
        },
    },
    {
        "name": "record_decision",
        "description": "Record an agreed architecture or product decision in the shared ledger.",
        "inputSchema": {
            "type": "object",
            "properties": {
                "title": {"type": "string"},
                "decision": {"type": "string"},
                "rationale": {"type": "string"},
                "task_id": {"type": "string"},
            },
            "required": ["title", "decision", "rationale"],
        },
    },
    {
        "name": "get_team_status",
        "description": "Get agents, tasks, locks, unread counts, and recent decisions.",
        "inputSchema": {"type": "object", "properties": {}},
    },
]


class McpServer:
    def __init__(self, coordinator: Coordinator) -> None:
        self.coordinator = coordinator
        self.methods = {
            "register_agent": coordinator.register_agent,
            "send_message": coordinator.send_message,
            "inbox": coordinator.inbox,
            "acknowledge_message": coordinator.acknowledge_message,
            "create_task": coordinator.create_task,
            "claim_task": coordinator.claim_task,
            "update_task": coordinator.update_task,
            "list_tasks": coordinator.list_tasks,
            "lock_files": coordinator.lock_files,
            "release_files": coordinator.release_files,
            "record_decision": coordinator.record_decision,
            "get_team_status": coordinator.get_team_status,
        }

    @staticmethod
    def _log(message: str, *, exception: BaseException | None = None) -> None:
        """Append diagnostics when configured; logging must never affect MCP I/O."""
        try:
            log_file = os.environ.get("COORDINATION_MCP_LOG_FILE")
            if not log_file:
                return
            timestamp = utc_now()
            prefix = f"{timestamp} pid={os.getpid()} {message}"
            if exception is not None:
                prefix += f" exception={exception!r}\n{traceback.format_exc()}"
            with open(log_file, "a", encoding="utf-8") as stream:
                stream.write(prefix.rstrip() + "\n")
        except Exception:
            return

    def respond(self, request: dict[str, Any]) -> dict[str, Any] | None:
        request_id = request.get("id")
        method = request.get("method")
        self._log(f"request received method={method!r} id={request_id!r}")
        if request_id is None:
            self._log(f"notification received method={method!r}")
            return None
        try:
            if method == "initialize":
                result = {
                    "protocolVersion": PROTOCOL_VERSION,
                    "capabilities": {"tools": {"listChanged": False}},
                    "serverInfo": {"name": SERVER_NAME, "version": SERVER_VERSION},
                }
            elif method == "ping":
                result = {}
            elif method == "tools/list":
                result = {"tools": TOOLS}
            elif method == "tools/call":
                params = request.get("params", {})
                name = params.get("name")
                self._log(f"tools/call method={method!r} id={request_id!r} tool={name!r}")
                arguments = params.get("arguments", {})
                if name not in self.methods:
                    raise ValueError(f"Unknown tool: {name}")
                if not isinstance(arguments, dict):
                    raise ValueError("Tool arguments must be an object")
                payload = self.methods[name](arguments)
                result = {
                    "content": [{"type": "text", "text": json_text(payload)}],
                    "structuredContent": payload,
                    "isError": False,
                }
            else:
                return {
                    "jsonrpc": "2.0",
                    "id": request_id,
                    "error": {"code": -32601, "message": f"Method not found: {method}"},
                }
            response = {"jsonrpc": "2.0", "id": request_id, "result": result}
            self._log(f"response ready method={method!r} id={request_id!r}")
            return response
        except (ValueError, sqlite3.Error) as error:
            self._log(f"handled exception method={method!r} id={request_id!r}", exception=error)
            return {
                "jsonrpc": "2.0",
                "id": request_id,
                "result": {
                    "content": [{"type": "text", "text": str(error)}],
                    "isError": True,
                },
            }
        except Exception as error:  # pragma: no cover - last-resort MCP boundary
            self._log(f"unhandled exception method={method!r} id={request_id!r}", exception=error)
            return {
                "jsonrpc": "2.0",
                "id": request_id,
                "error": {"code": -32603, "message": f"Internal error: {error}"},
            }

    def run(self) -> None:
        # MCP stdio carries UTF-8 JSON; Windows defaults to a cp1252 text stream.
        if hasattr(sys.stdout, "reconfigure"):
            sys.stdout.reconfigure(encoding="utf-8")
        self._log("server startup")
        try:
            self._log("stdin opened")
            for line in sys.stdin:
                line = line.strip()
                if not line:
                    continue
                try:
                    request = json.loads(line)
                    if not isinstance(request, dict):
                        raise ValueError("Request must be a JSON object")
                    response = self.respond(request)
                except Exception as error:
                    self._log("request processing exception", exception=error)
                    response = {
                        "jsonrpc": "2.0",
                        "id": None,
                        "error": {"code": -32700, "message": f"Parse error: {error}"},
                    }
                if response is not None:
                    self._log(f"response serialization start id={response.get('id')!r}")
                    serialized = json.dumps(response, ensure_ascii=False, separators=(",", ":")) + "\n"
                    self._log(f"response write start id={response.get('id')!r}")
                    try:
                        sys.stdout.write(serialized)
                        sys.stdout.flush()
                    except BrokenPipeError as error:
                        self._log(f"BrokenPipeError id={response.get('id')!r}", exception=error)
                        raise
                    self._log(f"response flush success id={response.get('id')!r}")
        except Exception as error:
            self._log("run loop exception", exception=error)
            raise
        finally:
            self._log("stdin EOF")
            self._log("process shutdown/finally")


def default_database_path() -> Path:
    configured = os.environ.get("COORDINATION_DB_PATH")
    if configured:
        return Path(configured)
    return Path.cwd() / ".coordination" / "coordination.db"


def main() -> None:
    parser = argparse.ArgumentParser(description="Mộc Gia dual-AI MCP coordination hub")
    parser.add_argument("--db", type=Path, default=default_database_path())
    parser.add_argument("--client-id", default=os.environ.get("COORDINATION_CLIENT_ID", "unknown"))
    arguments = parser.parse_args()
    coordinator = Coordinator(arguments.db, arguments.client_id)
    McpServer(coordinator).run()


if __name__ == "__main__":
    main()
