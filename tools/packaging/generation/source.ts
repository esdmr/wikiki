export interface WikikiExternalSource {
	type: "external";
	src: string;
}

export interface WikikiInlineSource {
	type: "inline";
	text: string;
}

export type WikikiSource = WikikiExternalSource | WikikiInlineSource;
