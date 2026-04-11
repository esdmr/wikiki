import type { DOMWindow } from 'jsdom';

export interface Link {
	as?: string | undefined;
	blocking?: string | undefined;
	crossorigin?: string | undefined;
	disabled?: boolean | undefined;
	fetchpriority?: "high" | "low" | "auto" | undefined;
	href?: string | undefined;
	hreflang?: string | undefined;
	imagesizes?: string | undefined;
	imagesrcset?: string | undefined;
	integrity?: string | undefined;
	media?: string | undefined;
	referrerpolicy?: string | undefined;
	rel?: string | undefined;
	sizes?: string | undefined;
	title?: string | undefined;
	type?: string | undefined;
}

function createLink(window: DOMWindow, link: Link | null | undefined) {
	if (!link) return;
	const element = window.document.createElement("link");

	if (link.as) element.as = link.as;
	if (typeof link.blocking === "boolean") element.blocking = link.blocking;
	if (typeof link.crossorigin === "string")
		element.crossOrigin = link.crossorigin;
	if (typeof link.disabled === "boolean") element.disabled = link.disabled;
	if (link.fetchpriority) element.fetchPriority = link.fetchpriority;
	if (link.href) element.href = link.href;
	if (link.hreflang) element.hreflang = link.hreflang;
	if (link.imagesizes) element.imageSizes = link.imagesizes;
	if (link.imagesrcset) element.imageSrcset = link.imagesrcset;
	if (link.integrity) element.integrity = link.integrity;
	if (link.media) element.media = link.media;
	if (link.referrerpolicy) element.referrerPolicy = link.referrerpolicy;
	if (link.rel) element.rel = link.rel;
	if (link.sizes) element.sizes = link.sizes;
	if (link.title) element.title = link.title;
	if (link.type) element.type = link.type;

	return element;
}

export function createLinks(window: DOMWindow, links: Link[] | null | undefined) {
	const node = window.document.createDocumentFragment();

	for (const i of links ?? []) {
		const element = createLink(window, i);
		if (element) node.append(element);
	}

	return node;
}
