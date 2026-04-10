interface WikikiResourceInit {
	element?: HTMLScriptElement;
	path?: string | WikikiPath;
	content?: string;
}

interface WikikiEventTypes {
	boot: Event;

	denormalized: WikikiResourceEvent;
	abnormallyPreloaded: WikikiResourceEvent;
	abnormallyMissing: WikikiResourceEvent;
	duplicated: WikikiResourceEvent;
	discovered: WikikiResourceEvent;
	write: WikikiResourceEvent;
	delete: WikikiResourceEvent;
}

interface WikikiListingOptions {
	recursive?: boolean;
	phantoms?: boolean;
	relative?: boolean;
}

declare module "wikiki:///wikiki.ujs" {
	const mod: Wikiki;
	export = mod;
}
