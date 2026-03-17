/** @type {Wikiki} */
// @ts-ignore
const wikiki = await require("/");

/**
 * @param {WikikiUiElement} ui
 * @param {SubmitEvent} event
 */
exports.handleEvent = async (ui, event) => {
	const data = new FormData(
		/** @type {HTMLFormElement} */ (event.target),
		event.submitter,
	);
	const resource = new wikiki.Resource({
		path: String(data.get("path")),
		kind: String(data.get("kind")),
		scope: String(data.get("scope")),
		source: data.get("external")
			? { type: "external", src: String(data.get("content")) }
			: { type: "inline", text: String(data.get("content")) },
	});
	await wikiki.write(resource);
};
