interface WikikiCss extends WikikiUiCreatableComponent {
	get text(): string;
	get path(): string;
	create(): HTMLStyleElement;
}

declare module "*.css" {
	const mod: WikikiCss;
	export = mod;
}

declare module "wikiki:///run/css.ujs" {
	const mod: WikikiCssRunner;
	export = mod;
}
