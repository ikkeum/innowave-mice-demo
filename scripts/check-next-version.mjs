import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { version } = require("next/package.json");
const minimumVersion = "16.4.5";
const [, release, prerelease] =
  /^(\d+\.\d+\.\d+)(-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.exec(version) ?? [];

const minimumParts = minimumVersion.split(".").map(Number);
const difference =
  release
    ?.split(".")
    .map((part, index) => Number(part) - minimumParts[index])
    .find((part) => part !== 0) ?? 0;

if (!release || difference < 0 || (difference === 0 && prerelease)) {
  console.error(`Installed Next.js ${version} must be at least ${minimumVersion}.`);
  process.exitCode = 1;
} else {
  console.log(`Installed Next.js ${version} meets the minimum ${minimumVersion}.`);
}
