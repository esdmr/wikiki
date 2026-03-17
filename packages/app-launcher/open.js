/** @type {WikikiUi} */
// @ts-ignore
const { create } = await require("/ui");

/**
 * @param {WikikiUiElement} ui
 * @param {SubmitEvent} _event
 * @param {FormData} data
 */
exports.submit = (ui, _event, data) => {
	const target = data.get("page");
	ui.getSlot("menu").remove();
	/** @type {HTMLElement} */ (ui.getSlot("back")).hidden = false;
	/** @type {HTMLElement} */ (ui.getSlot("content")).hidden = false;
	ui.getSlot("content").replaceChildren(create(String(target)));
};
