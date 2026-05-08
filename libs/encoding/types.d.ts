interface WikikiEncoding {
	encode(buffer: ArrayBuffer): string;
	decode(text: string): ArrayBuffer;
}

declare module "wikiki:///encoding.ujs" {
	const mod: WikikiEncodingDispatch;
	export = mod;
}
