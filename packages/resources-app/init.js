/** @type {Wikiki} */
// @ts-ignore
const wikiki = require("/");
/** @type {WikikiUi} */
// @ts-ignore
const { create } = require("/ui");

/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	const items = wikiki.list("/", { recursive: true });
	ui.getSlot("list").replaceChildren(
		...Array.from(items, (i) => {
			const elem = create("/ui/resources/item");
			elem.dataset.path = i;
			return elem;
		}),
	);
};
