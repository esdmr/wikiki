import type { DOMWindow } from "jsdom";

export interface WElement {
	type?: undefined;
	namespace?: string | null | undefined;
	tagName: string;
	attributes?:
		| Record<string, string | number | boolean | null | undefined>
		| undefined;
	childNodes?: WNode[] | undefined;
}

export interface WComment {
	type: "comment";
	data: string;
}

export type WText = string;
export type WNode = WElement | WComment | WText;

export function createNode(window: DOMWindow, node: WNode): Node {
	if (typeof node === "string") {
		return window.document.createTextNode(node);
	}

	switch (node.type) {
		case "comment":
			return window.document.createComment(node.data);

		case undefined:
			const element = node.namespace
				? window.document.createElementNS(node.namespace, node.tagName)
				: window.document.createElement(node.tagName);

			for (const [k, v] of Object.entries(node.attributes ?? {})) {
				if (v !== null && v !== undefined && v !== false) {
					element.setAttribute(k, v === true ? k : String(v));
				}
			}

			for (const i of node.childNodes ?? []) {
				element.append(createNode(window, i));
			}

			return element;
	}
}
