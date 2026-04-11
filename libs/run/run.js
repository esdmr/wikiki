class WikikiRunnerDispatchError extends Error {}

class WikikiRunnerDispatchNotFoundError extends WikikiRunnerDispatchError {
	/** @readonly */ path;

	/**
	 * @param {string | WikikiPath} path
	 * @param {ErrorOptions} [options]
	 */
	constructor(path, options) {
		super(
			`Cannot find any resource at ${JSON.stringify(path.toString())} to run`,
			options,
		);
		this.path = path;
	}
}

class WikikiRunnerDispatchNoRunnerError extends WikikiRunnerDispatchError {
	/** @readonly */ kind;
	/** @readonly */ resource;

	/**
	 * @param {WikikiResource} resource
	 * @param {ErrorOptions} [options]
	 */
	constructor(resource, options) {
		super(
			`Cannot find any runner for kind ${JSON.stringify(resource.kind)} to run the resource at ${JSON.stringify(resource.path)}`,
			options,
		);
		this.kind = resource.kind;
		this.resource = resource;
	}
}

class WikikiRunnerDispatchUnmatchedHookError extends WikikiRunnerDispatchError {
	/** @readonly */ resource;
	/** @readonly */ hookName;

	/**
	 * @param {WikikiResource} resource
	 * @param {PropertyKey | undefined} hookName
	 * @param {ErrorOptions} [options]
	 */
	constructor(resource, hookName, options) {
		super(
			`The resource at ${JSON.stringify(resource.path)} does not provide a hook for ${JSON.stringify(hookName)}`,
			options,
		);
		this.resource = resource;
		this.hookName = hookName;
	}
}

class WikikiRunnerDispatch {
	/** @readonly */ Error = WikikiRunnerDispatchError;
	/** @readonly */ WikikiRunnerDispatchError = WikikiRunnerDispatchError;
	/** @readonly */ NotFoundError = WikikiRunnerDispatchNotFoundError;
	/** @readonly */ WikikiRunnerDispatchNotFoundError =
		WikikiRunnerDispatchNotFoundError;
	/** @readonly */ NoRunnerError = WikikiRunnerDispatchNoRunnerError;
	/** @readonly */ WikikiRunnerDispatchNoRunnerError =
		WikikiRunnerDispatchNoRunnerError;
	/** @readonly */ UnmatchedHookError = WikikiRunnerDispatchUnmatchedHookError;
	/** @readonly */ WikikiRunnerDispatchUnmatchedHookError =
		WikikiRunnerDispatchUnmatchedHookError;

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
			if (!resolved) throw new WikikiRunnerDispatchNotFoundError(resource);
			resource = resolved;
		}

		if (resource.ujs) {
			return wikikiUniversals.get(resource.path);
		}

		if (this.#apis.has(resource)) return this.#apis.get(resource);
		const runner = this.#runners.get(resource.kind);
		if (!runner) throw new WikikiRunnerDispatchNoRunnerError(resource);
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
		if (!(resource instanceof WikikiResource)) {
			const resolved = this.#core.read(resource);
			if (!resolved) throw new WikikiRunnerDispatchNotFoundError(resource);
			resource = resolved;
		}

		const api = /** @type {Record<PropertyKey, any>} */ (this.run(resource));

		if ((typeof api === "object" && api) || typeof api === "function") {
			if (hookName && hookName in api && typeof api[hookName] === "function") {
				const result = api[hookName](...args);
				return result;
			}

			if ("handleEvent" in api && typeof api.handleEvent === "function") {
				const result = api.handleEvent(...args);
				return result;
			}

			if (typeof api === "function") {
				const result = api(hookName, ...args);
				return result;
			}
		}

		throw new WikikiRunnerDispatchUnmatchedHookError(resource, hookName);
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
