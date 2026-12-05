"use client";

import React from "react";
import type { AdminRole, AdminSessionContext } from "@/lib/admin-api";

/**
 * UX-only permission guard for hiding/gating UI elements.
 * NEVER replaces server-side RBAC authorization on /api/v1/admin/** endpoints.
 */
export function PermissionGuard({
  session,
  allowedRoles,
  requiredPermission,
  fallback = null,
  children,
}: {
  session: AdminSessionContext | null;
  allowedRoles?: AdminRole[];
  requiredPermission?: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}) {
  if (!session) return <>{fallback}</>;
  const roleOk = !allowedRoles || session.roles.some((r) => allowedRoles.includes(r));
  const permOk = !requiredPermission || session.permissions.includes(requiredPermission);
  return <>{roleOk && permOk ? children : fallback}</>;
}
