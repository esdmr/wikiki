/** @type {Wikiki} */
// @ts-ignore
const wikiki = await require("/");
/** @type {WikikiUi} */
// @ts-ignore
const { create } = await require("/ui");

/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = async (ui) => {
	const items = wikiki.list("/", { recursive: true });
	ui.getSlot("list").replaceChildren(
		...Array.from(items, (i) => {
			const elem = create("/ui/resources/item");
			elem.dataset.path = i;
			return elem;
		}),
	);
};
