/**
 * @param {WikikiUiElement} ui
 * @param {Event} event
 */
exports.handleEvent = (ui, event) => {
	ui.getSlot("editor").replaceChildren();

	try {
		require("wikiki:///save.ujs").uninhibitSave();
	} catch {}
};
