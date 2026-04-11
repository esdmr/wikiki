#!/usr/bin/env node
import { statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { resolveRepo } from "./resolve-repo.ts";

if (import.meta.main) {
	const { positionals } = parseArgs({ allowPositionals: true });
	let path = positionals[0];

	if (!path) {
		console.error("Missing directory/package.json path.");
		process.exit(1);
	}

	if (statSync(path)?.isDirectory()) {
		path = join(path, "package.json");
	}

	console.log(resolveRepo(pathToFileURL(path)).resources().toArray());
}
