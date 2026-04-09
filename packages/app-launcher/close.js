/** @type {WikikiUi} */
// @ts-ignore
const { create } = require("/ui.ujs");

/**
 *
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	const newUi = create('/ui/app-launcher/init.js');
	ui.replaceWith(newUi);
};
