/** @type {Wikiki} */
// @ts-ignore
const wikiki = require("/wikiki.ujs");
/** @type {WikikiHtml} */
// @ts-ignore
const html = require("./index.html");

/**
 * @param {WikikiUiElement} ui
 */
exports.apply = (ui) => {
	ui.replaceChildren(html.create());

	const paths = wikiki.list("/ui", { phantoms: true });
	const list = ui.getSlot("list");

	for (const i of paths) {
		try {
			const path = new wikiki.Path(i).child(".manifest.json");
			const resource = wikiki.read(path);
			if (!resource) continue;
			const manifest = JSON.parse(resource.content);
			if (typeof manifest !== "object" || !manifest) continue;
			const element = document.createElement("button");
			element.name = "page";
			element.value = new wikiki.Path(i)
				.branchDown()
				.resolve(manifest.main ?? "index.html")
				.toAbsolutePath();
			element.textContent = String(manifest.name ?? "Unknown App");
			list.append(element, ", ");
		} catch (error) {
			console.warn(`Failed fetching manifest for ${JSON.stringify(i)}.`, error);
		}
	}

	if (list.lastChild instanceof Text) {
		list.lastChild.textContent = ".";
	}
};
