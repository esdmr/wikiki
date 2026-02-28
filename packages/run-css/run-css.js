"use strict";

class WikikiCssRunner {
	/** @type {WikikiBuiltinRunner} */
	async run(resource) {
		const text = await resource.text();

		return {
			create() {
				const root = document.createElement("style");
				root.textContent = text;
				root.dataset.wikikiSource = resource.path;
				return root;
			},
			text,
		};
	}
}

wikikiUniversals.set("/run/css", new WikikiCssRunner());

//# sourceURL=wikiki:///run/css
