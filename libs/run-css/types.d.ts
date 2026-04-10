interface WikikiCss extends WikikiUiCreatableComponent {
	get text(): string;
	get path(): string;
	create(): HTMLStyleElement;
}
