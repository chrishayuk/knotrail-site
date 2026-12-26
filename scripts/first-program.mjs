/** Run playground/start and keep its code and output for the Rust page. node scripts/first-program.mjs */
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
const cwd = "playground/start";
const output = execFileSync("cargo", ["run", "-q", "--locked"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "inherit"] });
writeFileSync("src/data/program.json", JSON.stringify({ code: readFileSync(cwd + "/src/main.rs", "utf8"), output }, null, "\t") + "\n");
