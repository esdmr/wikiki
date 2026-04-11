import type { DOMWindow } from "jsdom";
import type { Package } from "../resolution/package.ts";
import { createBase } from "./base.ts";
import { createCharset } from "./charset.ts";
import { createLinks } from "./link.ts";
import { createMetas } from "./meta.ts";
import { createNoscript } from "./noscript.ts";
import { type WikikiResourceInit, createResources } from "./resource.ts";
import { createStyles } from "./style.ts";
import { createTitle } from "./title.ts";

export function createHead(
	window: DOMWindow,
	root: Package,
	resources:
		| Iterable<
				{ pkg: Package; resource: WikikiResourceInit } | null | undefined
		  >
		| null
		| undefined,
) {
	const head = window.document.createElement("head");

	head.append(
		createCharset(window),
		createTitle(window, root.manifest.title),
		createMetas(window, root.manifest.metas),
	);

	const base = createBase(window, root.manifest.base);
	if (base) head.append(base);

	head.append(
		createLinks(window, root.manifest.links),
		createStyles(window, root.manifest.styles),
	);

	const noscript = createNoscript(window, root.manifest.noscript);
	if (noscript) head.append(noscript);

	head.append(createResources(window, resources));
	return head;
}
