import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const app = await readFile(new URL("../app.js", import.meta.url), "utf8");
const worker = await readFile(new URL("../ai-gateway/worker.js", import.meta.url), "utf8");
const docs = await readFile(new URL("../docs/free-mobile-youtube-engine.md", import.meta.url), "utf8");

test("publishing documentation matches the current direct-public and scheduled-upload guards", () => {
  const start = app.indexOf('if(a==="video-publish")');
  const end = app.indexOf('if(a==="video-download-again")', start);
  assert.ok(start >= 0 && end > start, "public publish handler must exist");
  const handler = app.slice(start, end);
  assert.ok(handler.includes("تأیید انتشار عمومی"), "public publishing must ask the user to confirm");
  assert.ok(handler.includes('uploadGeneratedVideo("public")'), "the separate public action must be explicit");

  assert.ok(worker.includes('if (requestedPrivacy === "public" && String(form.get("confirmPublic") || "") !== "true")'), "direct public uploads must be guarded server-side");
  assert.ok(!worker.includes("requestedPrivacy === \"public\" || publishAt"), "main must not be documented as guarding scheduled uploads until that code changes");

  assert.ok(docs.includes("separate public-publish action"));
  assert.ok(docs.includes("do not use scheduled publishing until the server-side guard"));
  assert.ok(docs.includes("Scheduled uploads are a separate case"));
  assert.ok(!docs.includes("generated-video upload helper is private-only"));
});
