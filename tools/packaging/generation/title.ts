import type { DOMWindow } from "jsdom";

export function createTitle(
	{ document }: DOMWindow,
	title: string | null | undefined,
) {
	const element = document.createElement("title");
	element.textContent = title ?? "Wikiki";
	return element;
}
