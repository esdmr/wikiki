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
	run(resource) {
		const fn = new Function(
			"require",
			"exports",
			"'use strict';\n" +
				resource.content +
				`\n//# sourceURL=wikiki://${encodeURI(resource.path)}`,
		);
		Object.defineProperty(fn, "name", {
			value: "wikiki://" + resource.path,
			configurable: true,
		});
		const api = {};
		fn(
			/**
			 * @param {string | WikikiPath} path
			 */
			(path) => {
				return this.#runnerDispatch.run(
					new WikikiPath(resource.path).resolve(path),
				);
			},
			api,
		);
		return api;
	}
}

wikikiUniversals.set("/run/js.ujs", new WikikiJsRunner(wikikiRunnerDispatch));

//# sourceURL=wikiki:///run/js.ujs
