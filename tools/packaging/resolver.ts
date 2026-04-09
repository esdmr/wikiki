import { DepGraph } from "dependency-graph";
import { readFileSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import type { WikikiResourceInit } from './index.ts';

function resolve(name: string, base: Readonly<URL>) {
	const require = createRequire(base);
	const result = require.resolve(name);
	return pathToFileURL(result);
}

export class Package {
	path;
	manifest;

	constructor(path: Readonly<URL>, manifest: any) {
		this.path = path;
		this.manifest = manifest;
	}
}

export class PackageRepo extends DepGraph<Package> {
	#nodes = new Set<string>();

	resolvePackage(path: Readonly<URL>) {
		try {
			const id = String(path);

			if (this.hasNode(id)) return id;

			const pkg = new Package(path, JSON.parse(readFileSync(path, "utf8")));
			if (!Array.isArray(pkg.manifest.resources)) return undefined;

			this.addNode(id, pkg);
			this.#nodes.add(id);

			for (const i of Object.keys(pkg.manifest.dependencies ?? {})) {
				const subpath = this.resolvePackage(resolve(`${i}/package.json`, path));

				if (subpath) {
					this.addDependency(id, subpath);
				}
			}

			return id;
		} catch (error) {
			console.error(`Error resolving file ${JSON.stringify(path)}:`, error);
			return undefined;
		}
	}

	getCommonPrefix() {
		if (this.size() === 0) return "";

		const paths = [...this.#nodes].map((i) => new URL(i).pathname.split("/"));
		const minLength = Math.min(...paths.map((i) => i.length));
		const commonParts = [];

		for (const [index, part] of paths[0].entries()) {
			if (index >= minLength || paths.some((other) => other[index] !== part))
				break;
			commonParts.push(part);
		}

		return "file://" + commonParts.join("/");
	}

	rewritePath(path: string, prefix = this.getCommonPrefix()) {
		return path
			.slice(prefix.length)
			.replaceAll("node_modules", "-")
			.replace(/\/package\.json$/, "");
	}

	rewriteAll(prefix = this.getCommonPrefix()) {
		const newRepo = new PackageRepo();

		for (const i of this.#nodes) {
			const i2 = this.rewritePath(i, prefix);
			newRepo.addNode(i2, this.getNodeData(i));
			newRepo.#nodes.add(i2);
		}

		for (const i of this.#nodes) {
			const i2 = this.rewritePath(i, prefix);

			for (const j of this.directDependenciesOf(i)) {
				const j2 = this.rewritePath(j, prefix);
				newRepo.addDependency(i2, j2);
			}
		}

		return newRepo;
	}

	*resources(): Generator<{ pkg: Package; resource: WikikiResourceInit }> {
		for (const i of this.overallOrder()) {
			const pkg = this.getNodeData(i);

			for (const j of pkg.manifest.resources) {
				yield { pkg, resource: j };
			}
		}
	}
}

export function resolveRepo(path: Readonly<URL>) {
	const repo = new PackageRepo();
	const root = repo.resolvePackage(path);

	if (!root) {
		throw new Error(
			"Given directory/package.json is not a valid Wikiki package",
		);
	}

	return repo.rewriteAll();
}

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
