"use strict";

function compareVersions(left, right) {
  const a = String(left).split(".").map(Number);
  const b = String(right).split(".").map(Number);
  for (let index = 0; index < Math.max(a.length, b.length); index += 1) {
    const difference = (a[index] || 0) - (b[index] || 0);
    if (difference) return difference;
  }
  return 0;
}

function selectLatestMacRelease(releases) {
  if (!Array.isArray(releases)) return null;

  return releases.reduce((latest, release) => {
    if (release?.draft || release?.prerelease) return latest;
    const match = String(release?.tag_name || "").match(/^mac-v(\d+\.\d+\.\d+)$/);
    const asset = Array.isArray(release?.assets)
      ? release.assets.find(item => item?.name?.endsWith(".dmg") && typeof item.browser_download_url === "string")
      : null;
    if (!match || !asset) return latest;

    const candidate = { asset, release, version: match[1] };
    return !latest || compareVersions(candidate.version, latest.version) > 0 ? candidate : latest;
  }, null);
}

module.exports = { compareVersions, selectLatestMacRelease };
