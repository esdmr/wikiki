/** @type {Wikiki} */
// @ts-ignore
const wikiki = require("/wikiki.ujs");

/**
 * @param {WikikiUiElement} ui
 * @param {SubmitEvent} event
 */
exports.handleEvent = (ui, event) => {
	const data = new FormData(
		/** @type {HTMLFormElement} */ (event.target),
		event.submitter,
	);
	const resource = new wikiki.Resource({
		path: String(data.get("path")),
		content: String(data.get("content")),
	});
	wikiki.write(resource);
};
