/** @type {Wikiki} */
// @ts-ignore
const wikiki = require("/wikiki.ujs");

/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	if (!ui.dataset.path) return;
	if (wikiki.delete(ui.dataset.path)) {
		ui.remove();
	}
};
