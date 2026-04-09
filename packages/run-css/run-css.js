"use strict";

class WikikiCssRunner {
	/** @type {WikikiBuiltinRunner} */
	async run(resource) {
		return {
			get text() {
				return resource.content;
			},
			create() {
				const root = document.createElement("style");
				root.textContent = resource.content;
				root.dataset.wikikiSource = resource.path;
				return root;
			},
		};
	}
}

wikikiUniversals.set("/run/css", new WikikiCssRunner());

//# sourceURL=wikiki:///run/css
