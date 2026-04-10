type WikikiUiInstance = Node | null | undefined;

interface WikikiUiCreatableComponent {
	create(): WikikiUiInstance;
	readonly path?: string;
}

interface WikikiUiApplicableComponent {
	apply(ui: WikikiUiElement): WikikiUiInstance;
	readonly path?: string;
}

interface WikikiUiCallableComponent {
	(ui: WikikiUiElement): WikikiUiInstance;
	readonly path?: string;
}

type WikikiUiComponent =
	| WikikiUiCreatableComponent
	| WikikiUiApplicableComponent
	| WikikiUiCallableComponent;

type WikikiUiInstanceOrComponent = WikikiUiInstance | WikikiUiComponent;

declare module "wikiki:///ui.ujs" {
	const mod: WikikiUi;
	export = mod;
}
