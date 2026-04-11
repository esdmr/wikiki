import { readFileSync } from "fs";
import type { DOMWindow } from "jsdom";
import type { WikikiSource } from "./source.ts";

export interface Style {
	blocking?: string | undefined;
	media?: string | undefined;
	nonce?: string | undefined;
	title?: string | undefined;
	source?: WikikiSource | undefined;
	external?: string | undefined;
	inline?: string | undefined;
}

function createStyle(window: DOMWindow, style: Style | null | undefined) {
	if (!style) return;
	const element = window.document.createElement("style");

	if (typeof style.blocking === "boolean") element.blocking = style.blocking;
	if (style.media) element.media = style.media;
	if (style.nonce) element.nonce = style.nonce;
	if (style.title) element.title = style.title;

	let source: WikikiSource;

	if (style.source) {
		source = style.source;
	} else if (style.external) {
		source = { type: "external", src: style.external };
	} else {
		source = { type: "inline", text: style.inline ?? "" };
	}

	let text = "";

	if (source.type === "external") {
		text = readFileSync(source.src, "utf8");
	} else {
		text = source.text;
	}

	element.textContent = text;

	return element;
}

export function createStyles(
	window: DOMWindow,
	styles?: Style[] | null | undefined,
) {
	const node = window.document.createDocumentFragment();

	for (const i of styles ?? []) {
		const element = createStyle(window, i);
		if (element) node.append(element);
	}

	return node;
}
