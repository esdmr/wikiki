/** @type {Wikiki} */
// @ts-ignore
const wikiki = await require("/");

/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	if (!ui.dataset.path) return;

	const form = /** @type {HTMLFormElement} */ (ui.getSlot("form"));
	const path = /** @type {HTMLInputElement} */ (
		form.elements.namedItem("path")
	);
	const kind = /** @type {HTMLInputElement} */ (
		form.elements.namedItem("kind")
	);
	const scope = /** @type {HTMLSelectElement} */ (
		form.elements.namedItem("scope")
	);
	const content = /** @type {HTMLTextAreaElement} */ (
		form.elements.namedItem("content")
	);

	path.value = ui.dataset.path;
	const resource = wikiki.read(ui.dataset.path);
	if (!resource) return;
	path.value = resource.path;
	kind.value = resource.kind;
	scope.value = resource.scope;
	content.value = resource.content;
};
