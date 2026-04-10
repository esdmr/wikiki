declare module "*.json" {
	const mod: unknown;
	export = mod;
}

declare module "wikiki:///run/json.ujs" {
	const mod: WikikiJsonRunner;
	export = mod;
}
