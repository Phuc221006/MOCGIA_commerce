"use client";

import React from "react";
import type { AdminRole, AdminUser } from "@/lib/admin-api";

/**
 * UX-only permission guard for hiding/gating UI elements.
 * NEVER replaces server-side RBAC authorization on /api/v1/admin/** endpoints.
 */
export function PermissionGuard({
  user,
  allowedRoles,
  fallback = null,
  children,
}: {
  user: AdminUser | null;
  allowedRoles: AdminRole[];
  fallback?: React.ReactNode;
  children: React.ReactNode;
}) {
  if (!user || !user.mfaVerified) return <>{fallback}</>;
  const hasRole = user.roles.some((r) => allowedRoles.includes(r));
  return <>{hasRole ? children : fallback}</>;
}
