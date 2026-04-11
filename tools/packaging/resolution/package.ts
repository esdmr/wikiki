export class Package {
	path;
	manifest;

	constructor(path: Readonly<URL>, manifest: any) {
		this.path = path;
		this.manifest = manifest;
	}
}
