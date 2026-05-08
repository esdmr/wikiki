class WikikiEncodingDispatchError extends Error {}

class WikikiEncodingDispatchNotFoundError extends WikikiEncodingDispatchError {
	/** @readonly */ path;

	/**
	 * @param {string | WikikiPath} path
	 * @param {ErrorOptions} [options]
	 */
	constructor(path, options) {
		super(
			`Cannot find any resource at ${JSON.stringify(path.toString())} to encode/decode`,
			options,
		);
		this.path = path;
	}
}

class WikikiEncodingDispatchNoEncodingError extends WikikiEncodingDispatchError {
	/** @readonly */ encodingKind;

	/**
	 * @param {string} encodingKind
	 * @param {ErrorOptions} [options]
	 */
	constructor(encodingKind, options) {
		super(`Cannot find any encoding ${JSON.stringify(encodingKind)}`, options);
		this.encodingKind = encodingKind;
	}
}

class WikikiEncodingDispatchBadEncodingResultError extends WikikiEncodingDispatchError {
	/** @readonly */ encodingKind;
	/** @readonly */ hookName;

	/**
	 * @param {string} encodingKind
	 * @param {PropertyKey | undefined} hookName
	 * @param {ErrorOptions} [options]
	 */
	constructor(encodingKind, hookName, options) {
		super(
			`The encoding ${JSON.stringify(encodingKind)} produced an invalid result from its hook for ${JSON.stringify(hookName)}`,
			options,
		);
		this.encodingKind = encodingKind;
		this.hookName = hookName;
	}
}

class WikikiEncodingDispatch {
	/** @readonly */ Error = WikikiEncodingDispatchError;
	/** @readonly */ WikikiEncodingDispatchError = WikikiEncodingDispatchError;
	/** @readonly */ NotFoundError = WikikiEncodingDispatchNotFoundError;
	/** @readonly */ WikikiEncodingDispatchNotFoundError =
		WikikiEncodingDispatchNotFoundError;
	/** @readonly */ NoEncodingError = WikikiEncodingDispatchNoEncodingError;
	/** @readonly */ WikikiEncodingDispatchNoEncodingError =
		WikikiEncodingDispatchNoEncodingError;
	/** @readonly */ BadEncodingResultError =
		WikikiEncodingDispatchBadEncodingResultError;
	/** @readonly */ WikikiEncodingDispatchBadEncodingResultError =
		WikikiEncodingDispatchBadEncodingResultError;

	/** @readonly */ textEncoder = new TextEncoder();
	/** @readonly */ textDecoder = new TextDecoder();

	/** @readonly */ #core;
	/** @readonly */ #runnerDispatch;

	/** @readonly @type {Map<string, string>} */
	#encodings = new Map();

	/**
	 * @param {Wikiki} core
	 * @param {WikikiRunnerDispatch} runnerDispatch
	 */
	constructor(core, runnerDispatch) {
		this.#core = core;
		this.#runnerDispatch = runnerDispatch;
	}

	/**
	 * @param {Event} [event]
	 */
	#reloadEncodingsList = (event) => {
		if (
			event instanceof this.#core.ResourceEvent &&
			!event.resource.path.startsWith("/encoding/")
		) {
			return;
		}

		this.#encodings.clear();
		const encodings = this.#core.list("/encoding", { relative: true });

		for (const item of encodings) {
			if (item.startsWith(".")) continue;
			const [kind] = item.split(".", 1);
			this.#encodings.set(kind, "/encoding/" + item);
		}
	};

	setup() {
		this.#core.addEventListener("boot", this.#reloadEncodingsList);
		this.#core.addEventListener("write", this.#reloadEncodingsList);
		this.#core.addEventListener("delete", this.#reloadEncodingsList);
		return this;
	}

	/**
	 * @param {string | undefined} encodingKind
	 * @param {string} text
	 */
	decode(encodingKind, text) {
		if (!encodingKind) return this.textEncoder.encode(text).buffer;
		const encoding = this.#encodings.get(encodingKind);
		if (!encoding)
			throw new WikikiEncodingDispatchNoEncodingError(encodingKind);
		const result = this.#runnerDispatch.runHook(encoding, "decode", text);
		if (result instanceof ArrayBuffer) return result;
		throw new WikikiEncodingDispatchBadEncodingResultError(
			encodingKind,
			"decode",
		);
	}

	/**
	 * @param {string | undefined} encodingKind
	 * @param {ArrayBuffer} buffer
	 */
	encode(encodingKind, buffer) {
		if (!encodingKind) return this.textDecoder.decode(buffer);
		const encoding = this.#encodings.get(encodingKind);
		if (!encoding)
			throw new WikikiEncodingDispatchNoEncodingError(encodingKind);
		const result = this.#runnerDispatch.runHook(encoding, "encode", buffer);
		if (typeof result === "string") return result;
		throw new WikikiEncodingDispatchBadEncodingResultError(
			encodingKind,
			"encode",
		);
	}

	/**
	 * @param {string | WikikiPath | WikikiResource} resource
	 */
	getEncodingKind(resource) {
		if (!(resource instanceof WikikiResource)) {
			const resolved = this.#core.read(resource);
			if (!resolved) throw new WikikiRunnerDispatchNotFoundError(resource);
			resource = resolved;
		}

		return resource.element.dataset.encoding || undefined;
	}

	/**
	 * @param {string | WikikiPath | WikikiResource} resource
	 * @param {string | undefined} encodingKind
	 */
	setEncodingKind(resource, encodingKind) {
		if (!(resource instanceof WikikiResource)) {
			const resolved = this.#core.read(resource);
			if (!resolved) throw new WikikiRunnerDispatchNotFoundError(resource);
			resource = resolved;
		}

		const buffer = resource.content ? this.readEncoded(resource) : undefined;
		resource.element.dataset.encoding = encodingKind;
		if (buffer) this.writeEncoded(resource, buffer);
	}

	/**
	 * @param {string | WikikiPath | WikikiResource} resource
	 * @returns {ArrayBuffer}
	 */
	readEncoded(resource) {
		if (!(resource instanceof WikikiResource)) {
			const resolved = this.#core.read(resource);
			if (!resolved) throw new WikikiRunnerDispatchNotFoundError(resource);
			resource = resolved;
		}

		return this.decode(this.getEncodingKind(resource), resource.content);
	}

	/**
	 * @param {string | WikikiPath | WikikiResource} resource
	 * @param {ArrayBuffer} buffer
	 */
	writeEncoded(resource, buffer) {
		if (!(resource instanceof WikikiResource)) {
			const resolved = this.#core.read(resource);
			if (!resolved) throw new WikikiRunnerDispatchNotFoundError(resource);
			resource = resolved;
		}

		resource.content = this.encode(this.getEncodingKind(resource), buffer);
	}
}

const wikikiEncodingDispatch = new WikikiEncodingDispatch(
	wikiki,
	wikikiRunnerDispatch,
).setup();

wikikiUniversals.set("/encoding.ujs", wikikiEncodingDispatch);
