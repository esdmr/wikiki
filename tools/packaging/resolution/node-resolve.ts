import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";

export function nodeResolve(name: string, base: Readonly<URL>) {
	const require = createRequire(base);
	const result = require.resolve(name);
	return pathToFileURL(result);
}
