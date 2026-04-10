const wikiki = require("wikiki:///wikiki.ujs");
const html = require("./index.html");

/**
 * @param {WikikiUiElement} ui
 */
exports.apply = (ui) => {
	if (!ui.dataset.path) return;

	ui.subinitialize(html);

	const resource = wikiki.read(ui.dataset.path);
	if (!resource) return;
	ui.style.display = "contents";
	ui.getSlot("path").textContent = resource.path;
};
