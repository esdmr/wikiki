/** @type {Wikiki} */
// @ts-ignore
const wikiki = await require("/");
/** @type {WikikiUi} */
// @ts-ignore
const wikikiUi = await require("/ui");

/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	// FIXME: custom events isn't implemented yet...
	const parent = ui.closest('wikiki-ui[src="/ui/resources"]');

	if (!(parent instanceof wikikiUi.Element)) {
		throw new Error("Resource item is not inside the resources app");
	}

	const elem = wikikiUi.create("/ui/resources/editor");
	elem.dataset.path = ui.dataset.path;
	parent.getSlot("editor").replaceChildren(elem);
	/** @type {HTMLDialogElement} */ (parent.getSlot("dialog")).showModal();
};
