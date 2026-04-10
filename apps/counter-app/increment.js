/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	const value = Number(ui.getSlot("times").textContent);
	ui.getSlot("times").textContent = String(value + 1);
};
