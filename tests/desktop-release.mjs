import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { compareVersions, selectLatestMacRelease } = require("../desktop/release.cjs");

test("macOS updater ignores Android, drafts, prereleases, and incomplete releases", () => {
  const release = selectLatestMacRelease([
    { tag_name: "android-v36", assets: [{ name: "app-debug.apk", browser_download_url: "https://example.test/app.apk" }] },
    { tag_name: "mac-v9.0.0", draft: true, assets: [{ name: "Nexora.dmg", browser_download_url: "https://example.test/draft.dmg" }] },
    { tag_name: "mac-v3.0.0", prerelease: true, assets: [{ name: "Nexora.dmg", browser_download_url: "https://example.test/pre.dmg" }] },
    { tag_name: "mac-v2.1.0", assets: [{ name: "release-notes.txt", browser_download_url: "https://example.test/notes" }] },
    { tag_name: "mac-v1.0.2", assets: [{ name: "Nexora.AI-1.0.2-universal.dmg", browser_download_url: "https://example.test/1.0.2.dmg" }] },
    { tag_name: "mac-v1.10.0", assets: [{ name: "Nexora.AI-1.10.0-universal.dmg", browser_download_url: "https://example.test/1.10.0.dmg" }] }
  ]);

  assert.equal(release.version, "1.10.0");
  assert.equal(release.asset.browser_download_url, "https://example.test/1.10.0.dmg");
});

test("macOS updater compares semantic version components numerically", () => {
  assert(compareVersions("1.10.0", "1.2.0") > 0);
  assert(compareVersions("1.0.2", "1.0.2") === 0);
  assert(compareVersions("1.0.2", "1.1.0") < 0);
});

test("macOS build paths use the locked dependency graph", async () => {
  const [buildWorkflow, releaseWorkflow, readme, lockfile, gitignore] = await Promise.all([
    readFile(new URL("../.github/workflows/build-macos.yml", import.meta.url), "utf8"),
    readFile(new URL("../.github/workflows/release-macos.yml", import.meta.url), "utf8"),
    readFile(new URL("../desktop/README.md", import.meta.url), "utf8"),
    readFile(new URL("../desktop/package-lock.json", import.meta.url), "utf8"),
    readFile(new URL("../.gitignore", import.meta.url), "utf8")
  ]);

  assert.match(buildWorkflow, /npm ci --no-audit --no-fund/);
  assert.match(releaseWorkflow, /npm ci --no-audit --no-fund/);
  assert.match(readme, /npm ci/);
  assert.equal(JSON.parse(lockfile).lockfileVersion, 3);
  assert.match(gitignore, /^desktop\/node_modules\/$/m);
  assert.match(gitignore, /^desktop\/dist\/$/m);
});
