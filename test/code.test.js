"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { generateCode } = require("../lib/code");

test("generates an 18-character code", () => {
  const code = generateCode({
    givenNames: "Ana Sofia",
    firstSurname: "Garcia",
    secondSurname: "Lopez",
    birthDate: "1990-05-12",
    sex: "M",
    state: "DF",
  });

  assert.equal(code.length, 18);
  assert.match(code, /^[A-Z0-9Ñ]{18}$/);
});

test("generates a 13-character RFC-inspired code without CURP-only fields", () => {
  const code = generateCode({
    givenNames: "Ana Sofia",
    firstSurname: "Garcia",
    secondSurname: "Lopez",
    birthDate: "1990-05-12",
    format: "rfc",
  });

  assert.equal(code.length, 13);
  assert.match(code, /^[A-Z0-9]{13}$/);
  assert.ok(code.startsWith("GALA900512"));
});

test("rejects an unsupported code format", () => {
  assert.throws(
    () => generateCode({ givenNames: "Ana", firstSurname: "Garcia", birthDate: "1990-05-12", format: "other" }),
    /valid code format/,
  );
});

test("rejects missing names", () => {
  assert.throws(
    () => generateCode({ givenNames: "", firstSurname: "Garcia", birthDate: "1990-05-12", sex: "M", state: "DF" }),
    /given name and first surname/,
  );
});
