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

	const resource = wikiki.read(ui.dataset.path);
	if (!resource) return;
	ui.style.display = "contents";
	ui.getSlot("path").textContent = resource.path;
};
