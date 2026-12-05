const AUTH_RETURN_KEY = "tiketku:auth-return";

export const safeAuthReturn = (path: string | null | undefined): string => {
  if (
    typeof path !== "string" ||
    !path ||
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.startsWith("/\\")
  ) {
    return "/events";
  }
  return path;
};

export const rememberAuthReturn = (path: string): void => {
  try {
    sessionStorage.setItem(AUTH_RETURN_KEY, safeAuthReturn(path));
  } catch {
    // Storage unavailable; OAuth falls back to the default route.
  }
};

export const readAuthReturn = (): string | null => {
  try {
    return sessionStorage.getItem(AUTH_RETURN_KEY);
  } catch {
    return null;
  }
};

export const clearAuthReturn = (): void => {
  try {
    sessionStorage.removeItem(AUTH_RETURN_KEY);
  } catch {
    // Storage unavailable; nothing to clear.
  }
};
