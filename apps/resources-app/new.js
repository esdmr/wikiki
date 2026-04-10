const { create } = require("wikiki:///ui.ujs");

/**
 * @param {WikikiUiElement} ui
 * @param {Event} event
 */
exports.handleEvent = (ui, event) => {
	ui.getSlot("editor").replaceChildren(
		create(require.resolve("./editor/init.js")),
	);
	/** @type {HTMLDialogElement} */ (ui.getSlot("dialog")).showModal();
};
