/** @type {Wikiki} */
// @ts-ignore
const wikiki = require("/");

/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	if (!ui.dataset.path) return;
	if (wikiki.delete(ui.dataset.path)) {
		ui.remove();
	}
};
