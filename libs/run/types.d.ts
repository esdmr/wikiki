type WikikiBuiltinRunner<T = unknown> = (resource: WikikiResource) => T;

declare module "wikiki:///run.ujs" {
	const mod: WikikiRunnerDispatch;
	export = mod;
}
