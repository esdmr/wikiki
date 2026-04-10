interface WikikiHtml extends WikikiUiCreatableComponent {
	get text(): string;
	get path(): string;
	create(): DocumentFragment;
}
