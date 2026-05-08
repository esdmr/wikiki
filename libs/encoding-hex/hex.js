/** @implements {WikikiEncoding} */
class WikikiHexEncoding {
	/** @type {WikikiEncoding['encode']} */
	encode(buffer) {
		return new Uint8Array(buffer).toHex();
	}

	/** @type {WikikiEncoding['decode']} */
	decode(text) {
		return Uint8Array.fromHex(text.trim()).buffer;
	}
}

wikikiUniversals.set("/encoding/hex.ujs", new WikikiHexEncoding());
