import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

function sh(command) {
  return execSync(command, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "ignore"],
  }).trim();
}

function parseSemver(value) {
  const match = String(value).replace(/^v/, "").match(/^(\d+)\.(\d+)\.(\d+)$/);
  if (!match) {
    throw new Error(`Versión inválida: ${value}`);
  }
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
  };
}

function formatSemver({ major, minor, patch }) {
  return `${major}.${minor}.${patch}`;
}

function bump(version, level) {
  const current = parseSemver(version);
  if (level === "major") {
    return formatSemver({ major: current.major + 1, minor: 0, patch: 0 });
  }
  if (level === "minor") {
    return formatSemver({ major: current.major, minor: current.minor + 1, patch: 0 });
  }
  return formatSemver({
    major: current.major,
    minor: current.minor,
    patch: current.patch + 1,
  });
}

function lastReleaseTag() {
  try {
    return sh('git describe --tags --match "v*" --abbrev=0');
  } catch {
    return "";
  }
}

function headReleaseTag() {
  try {
    return sh('git describe --exact-match --tags --match "v*" HEAD');
  } catch {
    return "";
  }
}

function commitsSince(tag) {
  const range = tag ? `${tag}..HEAD` : "HEAD";
  const output = sh(`git log --format=%B%x1e ${range}`);
  return output
    .split("\x1e")
    .map(message => message.trim())
    .filter(Boolean)
    .filter(message => !/^chore: bump version to v/i.test(message.split("\n")[0]));
}

function bumpLevel(commits) {
  const subjects = commits.map(message => message.split("\n")[0]);
  const bodies = commits.join("\n");
  if (
    /^BREAKING CHANGE:/m.test(bodies) ||
    subjects.some(subject => /^[a-z]+(\([^)]*\))?!:/.test(subject))
  ) {
    return "major";
  }
  if (subjects.some(subject => /^feat(\([^)]*\))?:/.test(subject))) {
    return "minor";
  }
  return "patch";
}

function result(payload) {
  process.stdout.write(`${JSON.stringify(payload)}\n`);
}

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const current = pkg.version;
parseSemver(current);

const taggedHead = headReleaseTag();
if (taggedHead) {
  result({
    action: "release",
    version: taggedHead.replace(/^v/, ""),
    level: "none",
    reason: "already-tagged",
  });
  process.exit(0);
}

const lastTag = lastReleaseTag();
const commits = commitsSince(lastTag);
if (commits.length === 0) {
  result({
    action: "skip",
    version: current,
    level: "none",
    reason: "no-commits",
  });
  process.exit(0);
}

const lastVersion = lastTag ? lastTag.replace(/^v/, "") : "";
if (lastVersion && current !== lastVersion) {
  parseSemver(current);
  result({
    action: "bump",
    version: current,
    level: "manual",
    reason: "package.json already differs from last tag",
  });
  process.exit(0);
}

if (!lastVersion) {
  result({
    action: "bump",
    version: current,
    level: "none",
    reason: "no previous tag",
  });
  process.exit(0);
}

const level = bumpLevel(commits);
result({
  action: "bump",
  version: bump(lastVersion, level),
  level,
  reason: "conventional-commits",
});
