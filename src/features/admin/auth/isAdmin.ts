interface AdminCandidate {
  app_metadata?: Record<string, unknown>;
}

export const isAdmin = (
  user: AdminCandidate | null | undefined,
): boolean => user?.app_metadata?.role === "admin";
