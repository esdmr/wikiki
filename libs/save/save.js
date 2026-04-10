"use strict";

class WikikiSaver {
	save() {
		const fileName = location.pathname
			.replace(/.*\//, "")
			.replace(/(?<!.html)$/, ".html");

		const content = "<!doctype html>\n" + document.documentElement.outerHTML;
		const url = URL.createObjectURL(
			new File([content], fileName, {
				endings: "native",
				type: "text/html",
			}),
		);

		const link = document.createElement("a");
		link.href = url;
		link.download = fileName;
		document.body.append(link);
		link.click();

		setTimeout(() => {
			link.remove();
			URL.revokeObjectURL(url);
		}, 100);
	}

	/**
	 * @readonly
	 * @param {KeyboardEvent} event
	 */
	#onKey = (event) => {
		if (!event.ctrlKey || event.code !== "KeyS") return;
		event.preventDefault();
		this.save();
	};

	setup() {
		document.addEventListener("keydown", this.#onKey);
		console.log("Registered key binding for [ctrl+s].");
		return this;
	}
}

wikikiUniversals.set("/save.ujs", new WikikiSaver().setup());

//# sourceURL=wikiki:///save.ujs
