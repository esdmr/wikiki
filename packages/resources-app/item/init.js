/** @type {Wikiki} */
// @ts-ignore
const wikiki = await require("/");

/**
 * @param {WikikiUiElement} ui
 */
exports.handleEvent = (ui) => {
	if (!ui.dataset.path) return;
	const resource = wikiki.read(ui.dataset.path);
	if (!resource) return;
	ui.style.display = "contents";
	ui.getSlot("path").textContent = resource.path;
	ui.getSlot("kind").textContent = resource.kind;
	ui.getSlot("scope").textContent = resource.scope;
};
