"use strict";

class WikikiCssRunner {
	/** @type {WikikiBuiltinRunner<WikikiCss>} */
	run(resource) {
		return {
			get text() {
				return resource.content;
			},
			get path() {
				return resource.path;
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

wikikiUniversals.set("/run/css.ujs", new WikikiCssRunner());

//# sourceURL=wikiki:///run/css.ujs
