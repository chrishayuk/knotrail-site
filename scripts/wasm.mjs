// Build what runs in the browser, and note which engine it came from.
// node scripts/wasm.mjs /path/to/clean/knotrail
// With the name of one program behind it, only that one is built: … /path/to/clean/knotrail lessons
// Needs zig, for the C in SQLite, and: rustup target add wasm32-wasip1
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, readdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { source } from "./source.mjs";

const only = process.argv[3], repo = resolve(process.argv[2] ?? "../../knotrail"), from = source(repo, { clean: true });
const jobs = process.env.CARGO_BUILD_JOBS ?? "4", triple = "wasm32-wasip1";
const env = { ...process.env, CARGO_BUILD_JOBS: jobs, CC_wasm32_wasip1: resolve("playground/cc/zig-cc"), AR_wasm32_wasip1: resolve("playground/cc/zig-ar") };
const cargo = (cwd, args, more = {}) => execFileSync("cargo", args, { cwd, stdio: "inherit", env: { ...env, ...more } });
// A message about a failure names its source file. It must not name whose computer that was on. The last one that fits counts.
const sysroot = execFileSync("rustc", ["--print", "sysroot"], { encoding: "utf8" }).trim();
const called = [["/private/tmp", "tmp"], [tmpdir(), "tmp"], [homedir(), "home"], [process.env.CARGO_TARGET_DIR && resolve(process.env.CARGO_TARGET_DIR), "target"], [process.env.CARGO_HOME ?? join(homedir(), ".cargo"), "cargo"], [sysroot, "rust"], [resolve("."), "site"], [repo, "knotrail"]]
	.flatMap(([path, name]) => (path ? [...new Set([path, existsSync(path) ? realpathSync(path) : path])].map((p) => [p.replace(/\/$/, ""), name]) : []));
const flags = [...(process.env.RUSTFLAGS?.split(" ").filter(Boolean) ?? []), ...called.map(([path, name]) => `--remap-path-prefix=${path}=${name}`)];
const unnamed = { CARGO_ENCODED_RUSTFLAGS: flags.join("\x1f"), CFLAGS_wasm32_wasip1: [process.env.CFLAGS_wasm32_wasip1, ...called.map(([path, name]) => `-ffile-prefix-map=${path}=${name}`)].filter(Boolean).join(" ") };
const built = (dir) => join(process.env.CARGO_TARGET_DIR ?? join(dir, "target"), triple, "release");

const files = {};
const keep = (path, name) => { copyFileSync(path, `public/${name}`); files[name] = createHash("sha256").update(readFileSync(path)).digest("hex"); };
for (const demo of readdirSync("playground")) {
	const dir = join("playground", demo);
	if (only && demo !== only) continue;
	if (!existsSync(join(dir, "Cargo.toml")) || !existsSync(join(dir, "src/lib.rs"))) continue;
	cargo(dir, ["test", "--release", "--locked"]);
	cargo(dir, ["build", "--release", "--locked", "--lib", "--target", triple], unnamed);
	keep(join(built(dir), demo + ".wasm"), demo + ".wasm");
}
if (only) {
	const last = JSON.parse(readFileSync("src/data/wasm.json", "utf8"));
	if (!files[`${only}.wasm`] || last.commit !== from.commit) throw new Error(`There is no program ${only}, or the others are from another commit`);
	writeFileSync("src/data/wasm.json", JSON.stringify({ ...last, files: { ...last.files, ...files } }, null, "\t") + "\n");
	process.exit();
}
// The command line tool itself, for the Try it page. Its release profile is set here, small for the web.
const small = { CARGO_PROFILE_RELEASE_OPT_LEVEL: "s", CARGO_PROFILE_RELEASE_LTO: "true", CARGO_PROFILE_RELEASE_CODEGEN_UNITS: "1", CARGO_PROFILE_RELEASE_PANIC: "abort", CARGO_PROFILE_RELEASE_STRIP: "true" };
cargo(repo, ["build", "--release", "--locked", "-p", "knotrail-cli", "--target", triple], { ...small, ...unnamed });
keep(join(built(repo), "knotrail.wasm"), "knotrail.wasm");
writeFileSync("src/data/wasm.json", JSON.stringify({ ...from, files }, null, "\t") + "\n");
