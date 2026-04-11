import type { DOMWindow } from 'jsdom';

export interface DocumentMeta {
	name: string;
	content?: string | undefined;
	media?: string | undefined;
}

export interface PragmaMeta {
	"http-equiv": string;
	content?: string | undefined;
}

export type Meta = DocumentMeta | PragmaMeta;

export function createMeta(window: DOMWindow, meta: Meta | null | undefined) {
	if (!meta) return;
	const element = window.document.createElement("meta");

	if ("name" in meta) {
		element.name = meta.name;
		if (meta.content) element.content = meta.content;
		if (meta.media) element.media = meta.media;
	} else if ("http-equiv" in meta) {
		element.httpEquiv = meta["http-equiv"];
		if (meta.content) element.content = meta.content;
	} else {
		return;
	}

	return element;
}

export function createMetas(window: DOMWindow, metas: Meta[] | null | undefined) {
	const node = window.document.createDocumentFragment();

	for (const i of metas ?? []) {
		const element = createMeta(window, i);
		if (element) node.append(element);
	}

	return node;
}
