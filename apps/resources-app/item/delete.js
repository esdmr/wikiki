const wikiki = require("wikiki:///core.ujs");

/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	if (!ui.dataset.path) return;
	if (wikiki.delete(ui.dataset.path)) {
		ui.remove();
	}
};
