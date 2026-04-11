import type { DOMWindow } from "jsdom";

interface Base {
	href?: string | undefined;
	target?: string | undefined;
}

export function createBase(
	{ document }: DOMWindow,
	base: Base | null | undefined,
) {
	if (!base) return;
	const element = document.createElement("base");
	if (base.href) element.href = base.href;
	if (base.target) element.target = base.target;
	return element;
}
