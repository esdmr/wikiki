const wikiki = require("wikiki:///core.ujs");
const { WikikiUiElement, create } = require("wikiki:///ui.ujs");

/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	// FIXME: custom events isn't implemented yet...
	const parent = ui.closest('wikiki-ui[src="/ui/resources/init.js"]');

	if (!(parent instanceof WikikiUiElement)) {
		throw new Error("Resource item is not inside the resources app");
	}

	const elem = create(require.resolve("../editor/init.js"));
	elem.dataset.path = ui.dataset.path;
	parent.getSlot("editor").replaceChildren(elem);
	/** @type {HTMLDialogElement} */ (parent.getSlot("dialog")).showModal();
};
