const assert = require("node:assert/strict");

const memory = new Map();
global.sessionStorage = {
  getItem: (key) => memory.get(key) ?? null,
  setItem: (key, value) => memory.set(key, value),
  removeItem: (key) => memory.delete(key),
};

const { safeAuthReturn, rememberAuthReturn, readAuthReturn, clearAuthReturn } = require("./authReturn.cjs");

assert.equal(safeAuthReturn("/events/1/checkout?qty=2"), "/events/1/checkout?qty=2");
assert.equal(safeAuthReturn("https://contoh.com"), "/events");
assert.equal(safeAuthReturn("//contoh.com"), "/events");
assert.equal(safeAuthReturn("/\\contoh.com"), "/events");
assert.equal(safeAuthReturn(null), "/events");

rememberAuthReturn("/orders/1/ticket");
assert.equal(readAuthReturn(), "/orders/1/ticket");
clearAuthReturn();
assert.equal(readAuthReturn(), null);

global.sessionStorage = {
  getItem: () => { throw new Error("blocked"); },
  setItem: () => { throw new Error("blocked"); },
  removeItem: () => { throw new Error("blocked"); },
};

rememberAuthReturn("/events");
assert.equal(readAuthReturn(), null);
clearAuthReturn();

console.log("authReturn checks passed");
