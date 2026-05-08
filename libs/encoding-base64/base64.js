/** @implements {WikikiEncoding} */
class WikikiBase64Encoding {
	/** @readonly */ #encodeOptions;
	/** @readonly */ #decodeOptions;

	/**
	 * @param {Parameters<Uint8Array['toBase64']>[0]} encodeOptions
	 * @param {Parameters<Uint8ArrayConstructor['fromBase64']>[1]} decodeOptions
	 */
	constructor(encodeOptions, decodeOptions) {
		this.#encodeOptions = encodeOptions;
		this.#decodeOptions = decodeOptions;
	}

	/** @type {WikikiEncoding['encode']} */
	encode(buffer) {
		return new Uint8Array(buffer).toBase64(this.#encodeOptions);
	}

	/** @type {WikikiEncoding['decode']} */
	decode(text) {
		return Uint8Array.fromBase64(text.trim(), this.#decodeOptions).buffer;
	}
}

wikikiUniversals.set(
	"/encoding/base64.ujs",
	new WikikiBase64Encoding({ alphabet: "base64" }, { alphabet: "base64" }),
);
