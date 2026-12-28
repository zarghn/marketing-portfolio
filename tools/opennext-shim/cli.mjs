#!/usr/bin/env node
import { spawnSync } from "node:child_process";

const [command = "build", ...restArgs] = process.argv.slice(2);
const useShell = process.platform === "win32";

function run(cmd, args) {
  const result = spawnSync(cmd, args, { stdio: "inherit", shell: useShell });
  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }
  process.exit(result.status ?? 0);
}

if (command === "build") {
  run("npm", ["run", "build"]);
} else if (command === "deploy") {
  run("npx", ["wrangler", "deploy", ...restArgs]);
} else if (command === "upload") {
  run("npx", ["wrangler", "versions", "upload", ...restArgs]);
} else if (command === "preview") {
  run("npx", ["wrangler", "dev", ...restArgs]);
} else {
  run("npm", ["run", "build"]);
}
