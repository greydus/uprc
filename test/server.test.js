"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createServer } = require("../server");

test("serves the page and health endpoint", async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const page = await fetch(`${baseUrl}/`);
    assert.equal(page.status, 200);
    assert.match(page.headers.get("content-type"), /text\/html/);

    const bulma = await fetch(`${baseUrl}/vendor/bulma.min.css`);
    assert.equal(bulma.status, 200);
    assert.match(bulma.headers.get("content-type"), /text\/css/);

    const languageModule = await fetch(`${baseUrl}/client/language.js`);
    assert.equal(languageModule.status, 200);
    assert.match(languageModule.headers.get("content-type"), /javascript/);

    const health = await fetch(`${baseUrl}/api/health`);
    assert.equal(health.status, 200);
    assert.deepEqual(await health.json(), { status: "ok" });
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});

test("generates a code through the API", async () => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  try {
    const response = await fetch(`${baseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        givenNames: "Ana Sofia",
        firstSurname: "Garcia",
        secondSurname: "Lopez",
        birthDate: "1990-05-12",
        sex: "M",
        state: "DF",
      }),
    });

    test("generates an RFC-inspired code through the API", async () => {
      const server = createServer();
      await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
      const baseUrl = `http://127.0.0.1:${server.address().port}`;

      try {
        const response = await fetch(`${baseUrl}/api/generate`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            givenNames: "Ana Sofia",
            firstSurname: "Garcia",
            secondSurname: "Lopez",
            birthDate: "1990-05-12",
            format: "rfc",
          }),
        });

        assert.equal(response.status, 200);
        const body = await response.json();
        assert.equal(body.code.length, 13);
      } finally {
        await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
      }
    });

    assert.equal(response.status, 200);
    const body = await response.json();
    assert.equal(body.code.length, 18);
  } finally {
    await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  }
});
