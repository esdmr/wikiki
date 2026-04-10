type WikikiUiInstance = Node | null | undefined;

interface WikikiUiCreatableComponent {
	create(): WikikiUiInstance;
}

interface WikikiUiApplicableComponent {
	apply(ui: WikikiUiElement): WikikiUiInstance;
}

interface WikikiUiCallableComponent {
	(ui: WikikiUiElement): WikikiUiInstance;
}

type WikikiUiComponent =
	| WikikiUiCreatableComponent
	| WikikiUiApplicableComponent
	| WikikiUiCallableComponent;

type WikikiUiInstanceOrComponent = WikikiUiInstance | WikikiUiComponent;
