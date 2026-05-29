const test = require("node:test");
const assert = require("node:assert/strict");
const {
  parseId,
  validateProductCreate,
  validateProductPatch,
  validateUserCreate,
  validateUserPatch
} = require("../src/utils/validation");

test("validateUserCreate normalizes correct user payload", () => {
  assert.deepEqual(validateUserCreate({
    first_name: " Иван ",
    last_name: " Петров ",
    age: "21"
  }), {
    first_name: "Иван",
    last_name: "Петров",
    age: 21
  });
});

test("validateUserPatch rejects empty patch", () => {
  assert.throws(() => validateUserPatch({}), /At least one user field/);
});

test("validateProductCreate normalizes price and description", () => {
  assert.deepEqual(validateProductCreate({
    name: "Ноутбук",
    price: "74999.999",
    description: "  Игровой ноутбук  "
  }), {
    name: "Ноутбук",
    price: 75000,
    description: "Игровой ноутбук"
  });
});

test("validateProductPatch rejects invalid description", () => {
  assert.throws(() => validateProductPatch({ description: 100 }), /description must be a string/);
});

test("parseId accepts positive integers only", () => {
  assert.equal(parseId("15"), 15);
  assert.throws(() => parseId("0"), /positive integer/);
  assert.throws(() => parseId("abc"), /positive integer/);
});

