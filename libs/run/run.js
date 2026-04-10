"use strict";

class WikikiRunnerDispatch {
	/** @readonly */ #core;

	/** @readonly @type {WeakMap<WikikiResource, unknown>} */
	#apis = new WeakMap();

	/** @readonly @type {Map<string, string>} */
	#runners = new Map();

	/**
	 * @param {Wikiki} core
	 */
	constructor(core) {
		this.#core = core;
	}

	/**
	 * @param {Event} [event]
	 */
	#reloadRunnersList = (event) => {
		if (
			event instanceof this.#core.ResourceEvent &&
			!event.resource.path.startsWith("/run/")
		) {
			return;
		}

		this.#runners.clear();
		const runners = this.#core.list("/run", { relative: true });

		for (const item of runners) {
			if (item.startsWith(".")) continue;
			const [kind] = item.split(".", 1);
			this.#runners.set(kind, "/run/" + item);
		}
	};

	setup() {
		this.#core.addEventListener("boot", this.#reloadRunnersList);
		this.#core.addEventListener("write", this.#reloadRunnersList);
		this.#core.addEventListener("delete", this.#reloadRunnersList);
		return this;
	}

	/**
	 * @param {string | WikikiPath | WikikiResource} resource
	 * @returns {unknown}
	 */
	run(resource) {
		if (!(resource instanceof WikikiResource)) {
			const resolved = this.#core.read(resource);
			if (!resolved) return;
			resource = resolved;
		}

		if (resource.ujs) {
			return wikikiUniversals.get(resource.path);
		}

		if (this.#apis.has(resource)) return this.#apis.get(resource);
		const runner = this.#runners.get(resource.kind);
		if (!runner) return;
		const api = this.runHook(runner, "run", resource);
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

		if (typeof api !== "object" && typeof api !== "function" || !api) return;

		if (hookName && hookName in api && typeof api[hookName] === "function") {
			const result = api[hookName](...args);
			return result;
		}

		if ("handleEvent" in api && typeof api.handleEvent === "function") {
			const result = api.handleEvent(...args);
			return result;
		}

		if (typeof api === "function") {
			const result = api(...args);
			return result;
		}
	}
}

const wikikiRunnerDispatch = new WikikiRunnerDispatch(wikiki).setup();

/**
 * @param {string | WikikiResource} resource
 */
function run(resource) {
	return wikikiRunnerDispatch.run(resource);
}

wikikiUniversals.set("/run.ujs", wikikiRunnerDispatch);

//# sourceURL=wikiki:///run.ujs
