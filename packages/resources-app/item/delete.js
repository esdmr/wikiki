/** @type {Wikiki} */
// @ts-ignore
const wikiki = await require("/");

/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = async (ui) => {
	if (!ui.dataset.path) return;
	if (await wikiki.delete(ui.dataset.path)) {
		ui.remove();
	}
};
