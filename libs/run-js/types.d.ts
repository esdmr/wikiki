interface WikikiJsRequire {
	(path: string): unknown;
	cache: Record<never, never>;
	extensions: Record<never, never>;
	resolve: {
		(request: string): string;
		paths(request: string): string[];
	};
}

interface WikikiJsModule {
	children: readonly never[];
	exports: unknown;
	filename: string;
	id: string;
	isPreloading: false;
	loaded: boolean;
	path: string;
	paths: readonly string[];
	require: WikikiJsRequire;
}

declare module "wikiki:///run/js.ujs" {
	const mod: WikikiJsRunner;
	export = mod;
}
