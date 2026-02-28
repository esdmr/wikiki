"use strict";

class WikikiHtmlRunner {
	/** @type {WikikiBuiltinRunner} */
	async run(resource) {
		const text = await resource.text();

		return {
			create() {
				const wrapper = document.createElement("template");
				wrapper.innerHTML = text.trim();
				return wrapper.content;
			},
			text,
		};
	}
}

wikikiUniversals.set("/run/html", new WikikiHtmlRunner());

//# sourceURL=wikiki:///run/html
