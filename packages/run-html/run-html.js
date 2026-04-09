"use strict";

class WikikiHtmlRunner {
	/** @type {WikikiBuiltinRunner} */
	async run(resource) {
		return {
			get text() {
				return resource.content;
			},
			create() {
				const wrapper = document.createElement("template");
				wrapper.innerHTML = resource.content.trim();
				return wrapper.content;
			},
		};
	}
}

wikikiUniversals.set("/run/html", new WikikiHtmlRunner());

//# sourceURL=wikiki:///run/html
