import type { DOMWindow } from "jsdom";
import { readFileSync } from "node:fs";
import type { Package } from "../resolution/package.ts";
import { createBody } from "./body.ts";
import { createHead } from "./head.ts";
import { createNode } from "./node.ts";
import { type WikikiResourceInit, createResources } from "./resource.ts";

export function createHtmlFromTemplate(
	window: DOMWindow,
	root: Package,
	resources:
		| Iterable<
				{ pkg: Package; resource: WikikiResourceInit } | null | undefined
		  >
		| null
		| undefined,
) {
	let text = "";

	if (root.manifest.template.type === "external") {
		text = readFileSync(new URL(root.manifest.template.src, root.path), "utf8");
	} else {
		text = root.manifest.template.text;
	}

	window.document.open();
	window.document.write(text);
	window.document.close();

	window.document.head.append(createResources(window, resources));

	return window.document.documentElement;
}

export function createHtml(
	window: DOMWindow,
	root: Package,
	resources:
		| Iterable<
				{ pkg: Package; resource: WikikiResourceInit } | null | undefined
		  >
		| null
		| undefined,
) {
	if (root.manifest.template) {
		return createHtmlFromTemplate(window, root, resources);
	}

	const html = createNode(window, {
		tagName: "html",
		attributes: root.manifest.html.attributes,
	}) as HTMLHtmlElement;
	html.append(
		createHead(window, root, resources),
		createBody(window, root.manifest.body),
	);
	return html;
}
