"use strict";

const AsyncFunction = /** @type {FunctionConstructor} */ (
	async function () {}.constructor
);

class WikikiRunnerDispatch {
	/** @readonly */ #core;

	/** @readonly @type {WeakMap<WikikiResource, Promise<unknown>>} */
	#apis = new WeakMap();

	/**
	 * @param {Wikiki} core
	 */
	constructor(core) {
		this.#core = core;
	}

	/**
	 * @param {string | WikikiPath | WikikiResource} resource
	 * @returns {Promise<unknown>}
	 */
	async run(resource) {
		if (!(resource instanceof WikikiResource)) {
			const resolved = this.#core.read(String(resource));
			if (!resolved) return;
			resource = resolved;
		}

		switch (resource.scope) {
			case "u":
				return wikikiUniversals.get(resource.path);

			case "g":
				if (this.#apis.has(resource)) return this.#apis.get(resource);
				const apiPromise = this.runHook(
					new WikikiPath("/run").child(resource.kind),
					"run",
					resource,
				);
				this.#apis.set(resource, apiPromise);
				const api = await apiPromise;
				return api;

			case "":
				return;

			default:
				throw new Error(
					`Unknown scope ${JSON.stringify(resource.scope)} for resource ${JSON.stringify(resource.path)}`,
				);
		}
	}

	/**
	 * @param {string | WikikiPath | WikikiResource} resource
	 * @param {PropertyKey} [hookName]
	 * @param  {...unknown} args
	 */
	async runHook(resource, hookName, ...args) {
		const api = /** @type {Record<PropertyKey, any>} */ (
			await this.run(resource)
		);

		if (typeof api !== "object" || !api) return;

		if (hookName && hookName in api && typeof api[hookName] === "function") {
			const result = await api[hookName](...args);
			return result;
		}

		if ("handleEvent" in api && typeof api.handleEvent === "function") {
			const result = await api.handleEvent(...args);
			return result;
		}
	}
}

const wikikiRunnerDispatch = new WikikiRunnerDispatch(wikiki);

/**
 * @param {string | WikikiResource} resource
 */
async function run(resource) {
	return wikikiRunnerDispatch.run(resource);
}

wikikiUniversals.set("/run", wikikiRunnerDispatch);

//# sourceURL=wikiki:///run
