import type { DOMWindow } from "jsdom";

export function createCharset({ document }: DOMWindow) {
	const element = document.createElement("meta");
	element.setAttribute("charset", "utf-8");
	return element;
}
