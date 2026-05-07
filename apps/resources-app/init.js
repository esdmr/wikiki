const wikiki = require("wikiki:///core.ujs");
const { create } = require("wikiki:///ui.ujs");
const html = require("./index.html");

/**
 * @param {WikikiUiElement} ui
 */
exports.apply = (ui) => {
	ui.subinitialize(html);

	const items = wikiki.list("/", { recursive: true });
	ui.getSlot("list").replaceChildren(
		...Array.from(items, (i) => {
			const elem = create(require.resolve("./item/init.js"));
			elem.dataset.path = i;
			return elem;
		}),
	);
};

exports.handleEvent = exports.apply;
