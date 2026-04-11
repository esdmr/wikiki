/** @implements {WikikiRunner<WikikiHtml>} */
class WikikiHtmlRunner {
	/** @type {WikikiRunner<WikikiHtml>["run"]} */
	run(resource) {
		return {
			get text() {
				return resource.content;
			},
			get path() {
				return resource.path;
			},
			create() {
				const wrapper = document.createElement("template");
				wrapper.innerHTML = resource.content.trim();
				return wrapper.content;
			},
		};
	}
}

wikikiUniversals.set("/run/html.ujs", new WikikiHtmlRunner());
