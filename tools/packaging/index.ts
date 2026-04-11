#!/usr/bin/env node
import { JSDOM } from "jsdom";
import { createWriteStream, mkdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { createHtml } from "./generation/html.ts";
import { Package } from "./resolution/package.ts";
import { resolveRepo } from "./resolution/resolve-repo.ts";

const { window } = new JSDOM();

if (import.meta.main) {
	const {
		positionals,
		values: { help },
	} = parseArgs({
		allowPositionals: true,
		options: {
			help: {
				type: "boolean",
				short: "h",
			},
		},
	});

	if (help) {
		console.log(
			"usage: node tools/packaging/index.ts <dirname or package.json> <output .html or - for stdout>",
		);
		process.exit(0);
	}

	let path = positionals[0];
	let outFile = positionals[1];

	if (!path) {
		console.error("Missing directory/package.json path.");
		process.exit(1);
	}

	if (!outFile) {
		console.error("Missing output html path.");
		process.exit(1);
	}

	if (statSync(path)?.isDirectory()) {
		path = join(path, "package.json");
	}

	const repo = resolveRepo(pathToFileURL(path));

	const pkg = new Package(
		pathToFileURL(path),
		JSON.parse(readFileSync(pathToFileURL(path), "utf8")),
	);

	if (outFile !== "-") {
		const outDir = dirname(outFile);
		mkdirSync(outDir, { recursive: true });
	}

	const stream =
		outFile === "-" ? process.stdout : createWriteStream(outFile, "utf8");

	stream.cork();

	stream.write("<!doctype html>");
	stream.write(createHtml(window, pkg, repo.resources()).outerHTML);
	stream.write("\n");

	queueMicrotask(() => {
		stream.uncork();
	});
}
