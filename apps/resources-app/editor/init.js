const wikiki = require("wikiki:///core.ujs");
const html = require("./index.html");

/**
 * @param {WikikiUiElement} ui
 */
exports.apply = (ui) => {
	try {
		require("wikiki:///save.ujs").inhibitSave();
	} catch {}

	ui.subinitialize(html);

	const form = /** @type {HTMLFormElement} */ (ui.getSlot("form"));
	const path = /** @type {HTMLInputElement} */ (
		form.elements.namedItem("path")
	);
	const content = /** @type {HTMLTextAreaElement} */ (
		form.elements.namedItem("content")
	);

	path.value = ui.dataset.path || "";
	const resource = ui.dataset.path ? wikiki.read(ui.dataset.path) : undefined;

	if (!resource) {
		/** @type {HTMLButtonElement} */ (ui.getSlot("write")).hidden = true;
		/** @type {HTMLButtonElement} */ (ui.getSlot("replace")).textContent =
			"Create";
		return;
	}

	path.value = resource.path;
	content.value = resource.content;
};
