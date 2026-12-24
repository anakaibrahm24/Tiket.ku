var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/features/auth/service/authReturn.ts
var authReturn_exports = {};
__export(authReturn_exports, {
  clearAuthReturn: () => clearAuthReturn,
  readAuthReturn: () => readAuthReturn,
  rememberAuthReturn: () => rememberAuthReturn,
  safeAuthReturn: () => safeAuthReturn
});
module.exports = __toCommonJS(authReturn_exports);
var AUTH_RETURN_KEY = "tiketku:auth-return";
var safeAuthReturn = (path) => {
  if (typeof path !== "string" || !path || !path.startsWith("/") || path.startsWith("//") || path.startsWith("/\\")) {
    return "/events";
  }
  return path;
};
var rememberAuthReturn = (path) => {
  try {
    sessionStorage.setItem(AUTH_RETURN_KEY, safeAuthReturn(path));
  } catch {
  }
};
var readAuthReturn = () => {
  try {
    return sessionStorage.getItem(AUTH_RETURN_KEY);
  } catch {
    return null;
  }
};
var clearAuthReturn = () => {
  try {
    sessionStorage.removeItem(AUTH_RETURN_KEY);
  } catch {
  }
};
