"use strict";

class WikikiRunnerDispatch {
	/** @readonly */ #core;

	/** @readonly @type {WeakMap<WikikiResource, unknown>} */
	#apis = new WeakMap();

	/**
	 * @param {Wikiki} core
	 */
	constructor(core) {
		this.#core = core;
	}

	/**
	 * @param {string | WikikiPath | WikikiResource} resource
	 * @returns {unknown}
	 */
	run(resource) {
		if (!(resource instanceof WikikiResource)) {
			const resolved = this.#core.read(String(resource));
			if (!resolved) return;
			resource = resolved;
		}

		if (resource.kind === "ujs") {
			return wikikiUniversals.get(resource.path);
		}

		if (this.#apis.has(resource)) return this.#apis.get(resource);
		const api = this.runHook(
			new WikikiPath("/run").child(resource.kind),
			"run",
			resource,
		);
		if (api !== undefined) this.#apis.set(resource, api);
		return api;
	}

	/**
	 * @param {string | WikikiPath | WikikiResource} resource
	 * @param {PropertyKey} [hookName]
	 * @param  {...unknown} args
	 */
	runHook(resource, hookName, ...args) {
		const api = /** @type {Record<PropertyKey, any>} */ (this.run(resource));

		if (typeof api !== "object" || !api) return;

		if (hookName && hookName in api && typeof api[hookName] === "function") {
			const result = api[hookName](...args);
			return result;
		}

		if ("handleEvent" in api && typeof api.handleEvent === "function") {
			const result = api.handleEvent(...args);
			return result;
		}
	}
}

const wikikiRunnerDispatch = new WikikiRunnerDispatch(wikiki);

/**
 * @param {string | WikikiResource} resource
 */
function run(resource) {
	return wikikiRunnerDispatch.run(resource);
}

wikikiUniversals.set("/run", wikikiRunnerDispatch);

//# sourceURL=wikiki:///run
