import { PackageRepo } from './package-repo.ts';


export function resolveRepo (path: Readonly<URL>) {
	const repo = new PackageRepo();
	const root = repo.resolvePackage(path);

	if (!root) {
		throw new Error(
			"Given directory/package.json is not a valid Wikiki package"
		);
	}

	return repo.rewriteAll();
}
