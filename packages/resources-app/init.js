/** @type {Wikiki} */
// @ts-ignore
const wikiki = require("/wikiki.ujs");
/** @type {WikikiUi} */
// @ts-ignore
const { create } = require("/ui.ujs");
/** @type {WikikiHtml} */
// @ts-ignore
const html = require('./index.html');

/**
 * @param {WikikiUiElement} ui
 */
exports.apply = (ui) => {
	ui.replaceChildren(html.create());

	const items = wikiki.list("/", { recursive: true });
	ui.getSlot("list").replaceChildren(
		...Array.from(items, (i) => {
			const elem = create("/ui/resources/item/init.js");
			elem.dataset.path = i;
			return elem;
		}),
	);
};
