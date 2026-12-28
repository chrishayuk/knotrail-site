// Build what runs in the browser, and note which engine it came from.
// node scripts/wasm.mjs /path/to/clean/knotrail
// Needs zig, for the C in SQLite, and: rustup target add wasm32-wasip1
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { source } from "./source.mjs";

const repo = resolve(process.argv[2] ?? "../../knotrail"), from = source(repo, { clean: true });
const jobs = process.env.CARGO_BUILD_JOBS ?? "4", triple = "wasm32-wasip1";
const env = { ...process.env, CARGO_BUILD_JOBS: jobs, CC_wasm32_wasip1: resolve("playground/cc/zig-cc"), AR_wasm32_wasip1: resolve("playground/cc/zig-ar") };
const cargo = (cwd, args, more = {}) => execFileSync("cargo", args, { cwd, stdio: "inherit", env: { ...env, ...more } });
const built = (dir) => join(process.env.CARGO_TARGET_DIR ?? join(dir, "target"), triple, "release");

const files = {};
const keep = (path, name) => { copyFileSync(path, `public/${name}`); files[name] = createHash("sha256").update(readFileSync(path)).digest("hex"); };
for (const demo of readdirSync("playground")) {
	const dir = join("playground", demo);
	if (!existsSync(join(dir, "Cargo.toml")) || !existsSync(join(dir, "src/lib.rs"))) continue;
	cargo(dir, ["test", "--release", "--locked"]);
	cargo(dir, ["build", "--release", "--locked", "--lib", "--target", triple]);
	keep(join(built(dir), demo + ".wasm"), demo + ".wasm");
}
// The command line tool itself, for the Try it page. Its release profile is set here, small for the web.
const small = { CARGO_PROFILE_RELEASE_OPT_LEVEL: "s", CARGO_PROFILE_RELEASE_LTO: "true", CARGO_PROFILE_RELEASE_CODEGEN_UNITS: "1", CARGO_PROFILE_RELEASE_PANIC: "abort", CARGO_PROFILE_RELEASE_STRIP: "true" };
cargo(repo, ["build", "--release", "--locked", "-p", "knotrail-cli", "--target", triple], small);
keep(join(built(repo), "knotrail.wasm"), "knotrail.wasm");
writeFileSync("src/data/wasm.json", JSON.stringify({ ...from, files }, null, "\t") + "\n");
