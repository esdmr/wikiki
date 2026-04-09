/** @type {Wikiki} */
// @ts-ignore
const wikiki = require("/");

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
	const content = /** @type {HTMLTextAreaElement} */ (
		form.elements.namedItem("content")
	);

	path.value = ui.dataset.path;
	const resource = wikiki.read(ui.dataset.path);
	if (!resource) return;
	path.value = resource.path;
	kind.value = resource.kind;
	content.value = resource.content;
};
