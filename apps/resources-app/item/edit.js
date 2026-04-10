/** @type {Wikiki} */
// @ts-ignore
const wikiki = require("/wikiki.ujs");
/** @type {WikikiUi} */
// @ts-ignore
const wikikiUi = require("/ui.ujs");

/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	// FIXME: custom events isn't implemented yet...
	const parent = ui.closest('wikiki-ui[src="/ui/resources/init.js"]');

	if (!(parent instanceof wikikiUi.Element)) {
		throw new Error("Resource item is not inside the resources app");
	}

	const elem = wikikiUi.create("/ui/resources/editor/init.js");
	elem.dataset.path = ui.dataset.path;
	parent.getSlot("editor").replaceChildren(elem);
	/** @type {HTMLDialogElement} */ (parent.getSlot("dialog")).showModal();
};
