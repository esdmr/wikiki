/** @type {Wikiki} */
// @ts-ignore
const wikiki = require("/wikiki.ujs");
/** @type {WikikiHtml} */
// @ts-ignore
const html = require('./index.html');

/**
 * @param {WikikiUiElement} ui
 */
exports.apply = (ui) => {
	if (!ui.dataset.path) return;

	ui.replaceChildren(html.create());

	const form = /** @type {HTMLFormElement} */ (ui.getSlot("form"));
	const path = /** @type {HTMLInputElement} */ (
		form.elements.namedItem("path")
	);
	const content = /** @type {HTMLTextAreaElement} */ (
		form.elements.namedItem("content")
	);

	path.value = ui.dataset.path;
	const resource = wikiki.read(ui.dataset.path);
	if (!resource) return;
	path.value = resource.path;
	content.value = resource.content;
};
