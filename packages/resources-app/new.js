/** @type {WikikiUi} */
// @ts-ignore
const { create } = await require("/ui");

/**
 * @param {WikikiUiElement} ui
 * @param {Event} event
 */
exports.handleEvent = async (ui, event) => {
	ui.getSlot("editor").replaceChildren(create("/ui/resources/editor"));
	/** @type {HTMLDialogElement} */ (ui.getSlot("dialog")).showModal();
};
