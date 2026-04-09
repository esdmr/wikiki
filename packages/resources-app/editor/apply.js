/** @type {Wikiki} */
// @ts-ignore
const wikiki = require("/");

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
		kind: String(data.get("kind")),
		content: String(data.get("content")),
	});
	wikiki.write(resource);
};
