/** @type {WikikiUi} */
// @ts-ignore
const { create } = await require("/ui");

/**
 *
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	const newUi = create('/ui/app-launcher');
	ui.replaceWith(newUi);
};
