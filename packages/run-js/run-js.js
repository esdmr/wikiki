"use strict";

class WikikiJsRunner {
	#runnerDispatch;

	/**
	 * @param {WikikiRunnerDispatch} runnerDispatch
	 */
	constructor(runnerDispatch) {
		this.#runnerDispatch = runnerDispatch;
	}

	/** @type {WikikiBuiltinRunner} */
	async run(resource) {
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
			 * @param {string | WikikiPath} path
			 */
			async (path) => {
				return this.#runnerDispatch.run(
					new WikikiPath(resource.path).resolve(path),
				);
			},
			api,
		);
		return api;
	}
}

wikikiUniversals.set("/run/js", new WikikiJsRunner(wikikiRunnerDispatch));

//# sourceURL=wikiki:///run/js
