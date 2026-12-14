export const isAdmin = (
  user: { app_metadata?: Record<string, unknown> } | null | undefined,
): boolean => user?.app_metadata?.role === "admin";