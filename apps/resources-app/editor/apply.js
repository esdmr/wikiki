const wikiki = require("wikiki:///core.ujs");

/**
 * @param {WikikiUiElement} ui
 * @param {SubmitEvent} event
 */
exports.handleEvent = (ui, event) => {
	const data = new FormData(
		/** @type {HTMLFormElement} */ (event.target),
		event.submitter,
	);
	const path = String(data.get("path"));
	const content = String(data.get("content"));
	const resource = wikiki.read(path);

	if (data.get("action") === "write" && resource) {
		resource.content = content;
		return;
	}

	wikiki.write(new wikiki.Resource({ path, content }));
};
