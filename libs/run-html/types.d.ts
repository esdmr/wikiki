interface WikikiHtml extends WikikiUiCreatableComponent {
	get text(): string;
	get path(): string;
	create(): DocumentFragment;
}

declare module "*.html" {
	const mod: WikikiHtml;
	export = mod;
}

declare module "wikiki:///run/html.ujs" {
	const mod: WikikiHtmlRunner;
	export = mod;
}
