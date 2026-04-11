import type { DOMWindow } from "jsdom";
import { createNode, type WElement } from "./node.ts";

export interface Body {
	attributes?: WElement["attributes"] | undefined;
	childNodes?: WElement["childNodes"] | undefined;
}

export function createBody(window: DOMWindow, body: Body | null | undefined) {
	return createNode(window, {
		tagName: "body",
		attributes: body?.attributes,
		childNodes: body?.childNodes,
	}) as HTMLBodyElement;
}
