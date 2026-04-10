/** @type {WikikiUi} */
// @ts-ignore
const { create } = require("/ui.ujs");

/**
 * @param {WikikiUiElement} ui
 * @param {Event} event
 */
exports.handleEvent = (ui, event) => {
	ui.getSlot("editor").replaceChildren(create("/ui/resources/editor/init.js"));
	/** @type {HTMLDialogElement} */ (ui.getSlot("dialog")).showModal();
};
