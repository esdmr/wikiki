"use strict";

const AsyncFunction = /** @type {FunctionConstructor} */ (
	async function () {}.constructor
);

class WikikiRunnerDispatch {
	/** @readonly */ #wikiki;

	/** @readonly @type {WeakMap<WikikiResource, Promise<unknown>>} */
	#apis = new WeakMap();

	/**
	 * @readonly
	 * @param {string} path
	 */
	#require = async (path) => {
		return this.run(path);
	};

	/** @readonly @type {Map<string, WikikiBuiltinRunner>} */
	#runners = new Map([
		[
			"js",
			async (resource) => {
				if (resource.scope === "u") {
					return wikikiUniversals.get(resource.path);
				}

				const text = await resource.text();
				const fn = new AsyncFunction(
					"require",
					"exports",
					"'use strict';\n" +
						text +
						`\n//# sourceURL=wikiki://${encodeURI(resource.path)}`,
				);
				Object.defineProperty(fn, "name", {
					value: "wikiki://" + resource.path,
					configurable: true,
				});
				const api = {};
				await fn(
					/**
					 * @param {string} path
					 */
					async (path) => {
						return this.run(new WikikiPath(resource.path).resolve(path));
					},
					api,
				);
				return api;
			},
		],
		[
			"html",
			async (resource) => {
				const text = await resource.text();

				return {
					create() {
						const wrapper = document.createElement("template");
						wrapper.innerHTML = text.trim();
						return wrapper.content;
					},
					text,
				};
			},
		],
		[
			"css",
			async (resource) => {
				const text = await resource.text();

				return {
					create() {
						const root = document.createElement("style");
						root.textContent = text;
						root.dataset.wikikiSource = resource.path;
						return root;
					},
					text,
				};
			},
		],
	]);

	/**
	 * @param {Wikiki} wikiki
	 */
	constructor(wikiki) {
		this.#wikiki = wikiki;
	}

	/**
	 * @param {string | WikikiPath | WikikiResource} resource
	 * @returns {Promise<unknown>}
	 */
	async run(resource) {
		if (!(resource instanceof WikikiResource)) {
			const resolved = this.#wikiki.read(String(resource));
			if (!resolved) return;
			resource = resolved;
		}

		if (resource.scope === "") return;
		if (this.#apis.has(resource)) return this.#apis.get(resource);
		let runner;
		const runnerApi = await this.run(`/run/${resource.kind}`);

		if (
			typeof runnerApi === "object" &&
			runnerApi &&
			"run" in runnerApi &&
			typeof runnerApi.run === "function"
		) {
			runner = runnerApi.run;
		}

		runner ??= this.#runners.get(resource.kind);
		if (!runner) return;
		const apiPromise = runner(resource);
		this.#apis.set(resource, apiPromise);
		const api = await apiPromise;
		return api;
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

	/**
	 * @param {string} kind
	 * @param {WikikiBuiltinRunner} runner
	 */
	registerRunner(kind, runner) {
		if (this.#runners.has(kind)) {
			throw new Error(
				"A builtin runner has already been registered for this resource kind",
			);
		}

		this.#runners.set(kind, runner);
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
