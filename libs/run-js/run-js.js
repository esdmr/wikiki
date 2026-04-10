"use strict";

class WikikiJsRunner {
	#core;
	#runnerDispatch;

	/**
	 * @param {Wikiki} core
	 * @param {WikikiRunnerDispatch} runnerDispatch
	 */
	constructor(core, runnerDispatch) {
		this.#core = core;
		this.#runnerDispatch = runnerDispatch;
	}

	/**
	 * @param {WikikiResource} resource
	 */
	createRequire(resource) {
		/** @type {WikikiJsRequire['resolve']} */
		const resolve = (path) => {
			if (path.startsWith("wikiki://")) {
				path = new URL(path).pathname;
			}

			return new WikikiPath(resource.path).resolve(path).toAbsolutePath();
		};

		resolve.paths = (path) => [resolve(path)];

		/** @type {WikikiJsRequire} */
		const require = (path) => this.#runnerDispatch.run(resolve(path));

		require.cache = Object.create(null);
		require.extensions = Object.create(null);
		require.resolve = resolve;
		return require;
	}

	/**
	 * @param {WikikiResource} resource
	 * @returns {WikikiJsModule}
	 */
	createModule(resource) {
		const dirname = new this.#core.Path(resource.path)
			.branchUp()
			.toAbsolutePath();

		return {
			children: [],
			exports: Object.create(null),
			filename: resource.path,
			id: resource.path,
			isPreloading: false,
			loaded: false,
			path: dirname,
			paths: [dirname],
			require: this.createRequire(resource),
		};
	}

	/** @type {WikikiBuiltinRunner} */
	run(resource) {
		const fn = new Function(
			"require",
			"module",
			"exports",
			"__dirname",
			"__filename",
			"'use strict';\n" +
				resource.content +
				`\n//# sourceURL=wikiki://${encodeURI(resource.path)}`,
		);
		Object.defineProperty(fn, "name", {
			value: "wikiki://" + resource.path,
			configurable: true,
		});
		const module = this.createModule(resource);
		fn(module.require, module, module.exports, module.path, module.filename);
		return module.exports;
	}
}

wikikiUniversals.set(
	"/run/js.ujs",
	new WikikiJsRunner(wikiki, wikikiRunnerDispatch),
);

//# sourceURL=wikiki:///run/js.ujs
