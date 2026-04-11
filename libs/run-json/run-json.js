/** @implements {WikikiRunner} */
class WikikiJsonRunner {
	/** @type {WikikiRunner["run"]} */
	run(resource) {
		return JSON.parse(resource.content);
	}
}

wikikiUniversals.set("/run/json.ujs", new WikikiJsonRunner());
