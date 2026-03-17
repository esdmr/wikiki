/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	ui.getSlot("content").textContent = ui.dataset.content ?? "";
	delete ui.dataset.content;
};
