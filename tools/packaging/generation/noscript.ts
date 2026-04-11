import type { DOMWindow } from "jsdom";
import { createLinks, type Link } from "./link.ts";
import { createMetas, type Meta } from "./meta.ts";
import { createStyles, type Style } from "./style.ts";

export interface Noscript {
	links?: Link[] | undefined;
	metas?: Meta[] | undefined;
	styles?: Style[] | undefined;
}

export function createNoscript(
	window: DOMWindow,
	noscript: Noscript | null | undefined,
) {
	if (!noscript) return;
	const element = window.document.createElement("noscript");
	element.append(
		createLinks(window, noscript?.links),
		createMetas(window, noscript?.metas),
		createStyles(window, noscript?.styles),
	);
	return element;
}
