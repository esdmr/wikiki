/** @type {WikikiHtml} */
// @ts-ignore
const html = require('./index.html');

/**
 * @param {WikikiUiElement} ui
 */
exports.apply = (ui) => {
	ui.subinitialize(html);

	ui.getSlot("content").textContent = ui.dataset.content ?? "";
	delete ui.dataset.content;
};
