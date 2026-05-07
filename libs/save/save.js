class WikikiSaver {
	#inhibitors = 0;

	get inhibitors() {
		return this.#inhibitors;
	}

	inhibitSave() {
		this.#inhibitors++;
		console.debug(
			`Started inhibiting saving. (There ${this.#inhibitors === 1 ? "is 1 inhibitor" : "are " + this.#inhibitors + " inhibitors"} currently.)`,
		);
	}

	uninhibitSave() {
		if (this.#inhibitors <= 0) return;
		this.#inhibitors--;
		console.debug(
			`Stopped inhibiting saving. (There ${this.#inhibitors === 1 ? "is 1 inhibitor" : "are " + this.#inhibitors + " inhibitors"} currently.)`,
		);
	}

	save() {
		if (this.#inhibitors > 0) {
			console.warn("Cannot save. Saving is inhibited.");
			return;
		}

		console.info("Saving...");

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
