const { create } = require("wikiki:///ui.ujs");

/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	const newUi = create(require.resolve("./init.js"));
	ui.replaceWith(newUi);
};
