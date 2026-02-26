// #region /

interface WikikiExternalSource {
	type: "external";
	src: string;
}

interface WikikiInlineSource {
	type: "inline";
	text: string;
}

type WikikiSource = WikikiExternalSource | WikikiInlineSource;

interface WikikiResourceInit {
	element?: HTMLScriptElement;
	path?: string;
	kind?: string;
	scope?: string;
	source?: WikikiSource;
	external?: string;
	inline?: string;
}

type WikikiEventHandler<T extends Event> = (event: T) => void | Promise<void>;

type WikikiEventListenerOptions = Pick<
	AddEventListenerOptions,
	"once" | "signal"
>;

interface WikikiEventTypes {
	boot: Event;
	bundle: Event;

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
}

// #endregion

// #region /run

type WikikiBuiltinRunner = (resource: WikikiResource) => Promise<unknown>;

// #endregion
