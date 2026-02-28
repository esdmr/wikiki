"use strict";

class WikikiBundler {
	#wikiki;

	/**
	 * @param {Wikiki} wikiki
	 */
	constructor(wikiki) {
		this.#wikiki = wikiki;
	}

	async bundle() {
		const items = this.#wikiki.list("/", { recursive: true });
		console.group("Got request to bundle.");

		try {
			console.log("Dispatching bundle lifecycle event...");

			if (
				!(await this.#wikiki.dispatchEvent(
					new Event("bundle", { cancelable: true }),
				))
			) {
				console.info("Bundle lifecycle event was cancelled.");
				return;
			}

			console.log(
				"Bundle lifecycle event is done. Bundling external resources...",
			);

			for (const i of items) {
				try {
					const resource = this.#wikiki.read(i);
					if (!resource || resource.source.type === "inline") continue;
					let text = await resource.text();

					if (resource.kind === "js" && !text.includes("use strict")) {
						text = '"use strict";\n' + text;
					}

					if (resource.kind === "js" && !text.includes("sourceURL=wikiki://")) {
						text += `\n//# sourceURL=wikiki://${encodeURI(resource.path)}`;
					}

					resource.source = { type: "inline", text };
				} catch (error) {
					console.error("Failed to bundle a resource.", error);
				}
			}

			console.info("Bundling is done.");
		} finally {
			console.groupEnd();
		}
	}
}

const wikikiBundler = new WikikiBundler(wikiki);

wikikiUniversals.set("/bundle", wikikiBundler);

//# sourceURL=wikiki:///bundle
