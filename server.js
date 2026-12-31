"use strict";

const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");
const { generateCode } = require("./lib/code");
const { readJson, sendJson } = require("./lib/http");

const PUBLIC_FILES = new Map([
  ["/", { file: "index.html", type: "text/html; charset=utf-8" }],
  ["/index.html", { file: "index.html", type: "text/html; charset=utf-8" }],
  ["/app.js", { file: "app.js", type: "text/javascript; charset=utf-8" }],
  ["/styles.css", { file: "styles.css", type: "text/css; charset=utf-8" }],
  ["/client/translations.js", { file: "client/translations.js", type: "text/javascript; charset=utf-8" }],
  ["/client/language.js", { file: "client/language.js", type: "text/javascript; charset=utf-8" }],
  ["/client/code-api.js", { file: "client/code-api.js", type: "text/javascript; charset=utf-8" }],
  ["/client/code-form.js", { file: "client/code-form.js", type: "text/javascript; charset=utf-8" }],
  ["/vendor/bulma.min.css", { file: "node_modules/bulma/css/bulma.min.css", type: "text/css; charset=utf-8" }],
]);

function createServer() {
  return http.createServer(async (request, response) => {
    const url = new URL(request.url, "http://localhost");

    if (request.method === "GET" && url.pathname === "/api/health") {
      sendJson(response, 200, { status: "ok" });
      return;
    }

    if (request.method === "POST" && url.pathname === "/api/generate") {
      try {
        const values = await readJson(request);
        const code = generateCode(values);
        sendJson(response, 200, { code });
      } catch (error) {
        sendJson(response, 400, { error: error.message });
      }
      return;
    }

    if (request.method !== "GET" && request.method !== "HEAD") {
      sendJson(response, 405, { error: "Method not allowed." });
      return;
    }

    const asset = PUBLIC_FILES.get(url.pathname);
    if (!asset) {
      sendJson(response, 404, { error: "Not found." });
      return;
    }

    try {
      const contents = await fs.readFile(path.join(__dirname, asset.file));
      response.writeHead(200, {
        "Content-Type": asset.type,
        "Cache-Control": "no-cache",
        "X-Content-Type-Options": "nosniff",
      });
      response.end(request.method === "HEAD" ? undefined : contents);
    } catch {
      sendJson(response, 404, { error: "Not found." });
    }
  });
}

if (require.main === module) {
  const host = process.env.HOST || "localhost";
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, host, () => {
    console.log(`UPRC server listening on http://${host}:${port}`);
  });
}

module.exports = { createServer };
