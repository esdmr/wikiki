/** @type {WikikiUi} */
// @ts-ignore
const { create } = await require("/ui");

/**
 *
 * @param {WikikiUiElement} ui
 * @param {SubmitEvent} event
 * @param {FormData} data
 */
exports.handleEvent = (ui, event, data) => {
	const element = create("/ui/todo-list/item");
	element.dataset.content = String(data.get("content"));
	ui.getSlot("list").append(element);
};
