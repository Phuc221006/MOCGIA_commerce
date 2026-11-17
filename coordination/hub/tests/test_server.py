import importlib.util
import tempfile
import unittest
from pathlib import Path


SERVER_PATH = Path(__file__).resolve().parents[1] / "server.py"
SPEC = importlib.util.spec_from_file_location("coordination_server", SERVER_PATH)
MODULE = importlib.util.module_from_spec(SPEC)
assert SPEC and SPEC.loader
SPEC.loader.exec_module(MODULE)


class CoordinationHubTests(unittest.TestCase):
    def setUp(self):
        self.temporary_directory = tempfile.TemporaryDirectory()
        database = Path(self.temporary_directory.name) / "coordination.db"
        self.codex = MODULE.Coordinator(database, "codex")
        self.antigravity = MODULE.Coordinator(database, "antigravity")

    def tearDown(self):
        self.temporary_directory.cleanup()

    def test_direct_message_and_acknowledgement(self):
        sent = self.codex.send_message(
            {
                "to": "antigravity",
                "subject": "Review API contract",
                "body": "Check authentication error responses.",
            }
        )
        inbox = self.antigravity.inbox({"mark_read": True})
        self.assertEqual(inbox["count"], 1)
        self.assertEqual(inbox["messages"][0]["sender"], "codex")
        acknowledged = self.antigravity.acknowledge_message({"message_id": sent["message_id"]})
        self.assertEqual(acknowledged["status"], "acknowledged")

    def test_task_claim_is_atomic(self):
        task = self.codex.create_task(
            {"title": "Implement login API", "description": "Create login endpoint and validation."}
        )
        claimed = self.antigravity.claim_task({"task_id": task["task_id"]})
        self.assertEqual(claimed["owner"], "antigravity")
        with self.assertRaisesRegex(ValueError, "already owned"):
            self.codex.claim_task({"task_id": task["task_id"]})

    def test_overlapping_file_locks_are_rejected(self):
        first = self.codex.create_task(
            {
                "title": "Implement frontend auth",
                "description": "Add login form.",
                "owner": "codex",
            }
        )
        second = self.antigravity.create_task(
            {
                "title": "Review auth UI",
                "description": "Review login UX.",
                "owner": "antigravity",
            }
        )
        self.codex.lock_files({"task_id": first["task_id"], "paths": ["apps/storefront/src/auth"]})
        with self.assertRaisesRegex(ValueError, "File lock conflicts"):
            self.antigravity.lock_files(
                {"task_id": second["task_id"], "paths": ["apps/storefront/src/auth/Login.tsx"]}
            )

    def test_decision_appears_in_team_status(self):
        self.antigravity.record_decision(
            {
                "title": "Authentication session",
                "decision": "Use HTTP-only cookies.",
                "rationale": "Keep tokens outside browser JavaScript.",
            }
        )
        status = self.codex.get_team_status({})
        self.assertEqual(status["recent_decisions"][0]["created_by"], "antigravity")

    def test_mcp_tools_list(self):
        server = MODULE.McpServer(self.codex)
        response = server.respond({"jsonrpc": "2.0", "id": 1, "method": "tools/list"})
        names = {tool["name"] for tool in response["result"]["tools"]}
        self.assertIn("send_message", names)
        self.assertIn("lock_files", names)
        self.assertIn("get_team_status", names)


if __name__ == "__main__":
    unittest.main()
