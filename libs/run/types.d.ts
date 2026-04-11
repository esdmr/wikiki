interface WikikiRunner<T = unknown> {
	run(resource: WikikiResource): T;
}

declare module "wikiki:///run.ujs" {
	const mod: WikikiRunnerDispatch;
	export = mod;
}
