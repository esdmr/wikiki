interface WikikiResourceInit {
	element?: HTMLScriptElement;
	path?: string;
	kind?: string;
	scope?: string;
	content?: string;
}

type WikikiEventHandler<T extends Event> = (event: T) => void | Promise<void>;

type WikikiEventListenerOptions = Pick<
	AddEventListenerOptions,
	"once" | "signal"
>;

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
}
