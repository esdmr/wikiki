import { readFileSync } from "fs";
import type { DOMWindow } from "jsdom";
import type { Package } from "../resolution/package.ts";
import type { WikikiSource } from "./source.ts";

export interface WikikiResourceInit {
	path?: string;
	source?: WikikiSource;
	external?: string;
	inline?: string;
	dataset?: Record<string, string>;
}

function createResource(
	window: DOMWindow,
	init?: { pkg: Package; resource: WikikiResourceInit } | null | undefined,
) {
	if (!init) return;

	const element = window.document.createElement("script");

	for (const [k, v] of Object.entries(init.resource.dataset ?? {})) {
		element.dataset[k] = v;
	}

	element.dataset.path = init.resource.path ?? "";

	const lastSlash = element.dataset.path.lastIndexOf("/");
	const lastDot = element.dataset.path.lastIndexOf(".");
	const kind =
		lastDot <= lastSlash + 1 ? "" : element.dataset.path.slice(lastDot + 1);

	if (kind !== "ujs") {
		element.type = "application/octet-stream";
	}

	let source: WikikiSource;

	if (init.resource.source) {
		source = init.resource.source;
	} else if (init.resource.external) {
		source = { type: "external", src: init.resource.external };
	} else {
		source = { type: "inline", text: init.resource.inline ?? "" };
	}

	let text = "";

	if (source.type === "external") {
		text = readFileSync(new URL(source.src, init.pkg.path), "utf8");
	} else {
		text = source.text;
	}

	if (kind === "ujs") {
		text =
			'"use strict";\n' +
			text +
			"\n//# sourceURL=wikiki://" +
			(init.resource.path ?? "")
				.split("/")
				.map((i) => encodeURIComponent(i))
				.join("/");
	}

	element.textContent = text;
	return element;
}

export function createResources(
	window: DOMWindow,
	inits?:
		| Iterable<
				{ pkg: Package; resource: WikikiResourceInit } | null | undefined
		  >
		| null
		| undefined,
) {
	const node = window.document.createDocumentFragment();

	for (const i of inits ?? []) {
		const element = createResource(window, i);
		if (element) node.append(element);
	}

	return node;
}
