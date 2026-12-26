// Refuse to publish pages recorded from a version that people cannot install yet.
import runs from "../src/data/runs.json";
import docs from "../src/data/docs.json";
import operations from "../src/data/operations.json";
import { VERSION } from "../src/data/version";

const faults: string[] = [];
if (runs.version !== `knotrail ${VERSION}`) faults.push(`The recordings come from "${runs.version}", but the site says ${VERSION}.`);
if (new Set([runs.commit, docs.commit, operations.commit]).size > 1) faults.push("The guides, operations and recordings come from different commits.");
if (faults.length) { console.error(faults.join("\n") + "\nSee \"For a new release\" in README.md."); process.exit(1); }
console.log(`Everything comes from ${VERSION}.`);
