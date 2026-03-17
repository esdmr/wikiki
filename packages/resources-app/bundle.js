/** @type {WikikiBundler} */
// @ts-ignore
const bundler = await require("/bundle");

/**
 * @param {WikikiUiElement} ui
 * @param {Event} event
 */
exports.handleEvent = async (ui, event) => {
	const { currentTarget } = event;

	if (!(currentTarget instanceof HTMLButtonElement)) {
		throw new Error("Invalid Event.currentTarget");
	}

	currentTarget.disabled = true;
	currentTarget.textContent = "Bundling";
	await bundler.bundle();
	currentTarget.disabled = false;
	currentTarget.textContent = "Bundled";
};
