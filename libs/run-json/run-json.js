"use strict";

class WikikiJsonRunner {
	/** @type {WikikiBuiltinRunner} */
	run(resource) {
		return JSON.parse(resource.content);
	}
}

wikikiUniversals.set("/run/json.ujs", new WikikiJsonRunner());

//# sourceURL=wikiki:///run/json.ujs
