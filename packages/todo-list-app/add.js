/** @type {WikikiUi} */
// @ts-ignore
const { create } = require("/ui.ujs");

/**
 *
 * @param {WikikiUiElement} ui
 * @param {SubmitEvent} event
 * @param {FormData} data
 */
exports.handleEvent = (ui, event, data) => {
	const element = create("/ui/todo-list/item/init.js");
	element.dataset.content = String(data.get("content"));
	ui.getSlot("list").append(element);
};
