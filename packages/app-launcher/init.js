/** @type {Wikiki} */
// @ts-ignore
const wikiki = await require("/");

/**
 * @param {WikikiUiElement} ui
 */
exports.init = (ui) => {
	const paths = wikiki.list("/ui");
	const list = ui.getSlot("list");

	for (const i of paths) {
		try {
			const path = new wikiki.Path(i).child(".manifest");
			const resource = wikiki.read(path);
			if (!resource) continue;
			const manifest = JSON.parse(resource.content);
			if (typeof manifest !== "object" || !manifest) continue;
			const element = document.createElement("button");
			element.name = "page";
			element.value = i;
			element.textContent = String(manifest.name ?? "Unknown App");
			list.append(element, ", ");
		} catch (error) {
			console.warn(`Failed fetching manifest for ${JSON.stringify(i)}.`, error);
		}
	}

	if (list.lastChild instanceof Text) {
		list.lastChild.textContent = '.';
	}
};
