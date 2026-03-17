/**
 * @param {WikikiUiElement} ui
 * @param {Event} event
 */
exports.handleEvent = async (ui, event) => {
	ui.getSlot("editor").replaceChildren();
};
