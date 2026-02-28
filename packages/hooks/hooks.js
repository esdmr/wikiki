"use strict";

class WikikiLifeCycleHooks {
	/** @readonly */ #wikiki;
	/** @readonly */ #wikikiRunnerDispatch;
	/** @readonly @type {keyof WikikiEventTypes} */
	#eventName;
	/** @readonly */ #hookPrefix;

	/**
	 * @param {Wikiki} wikiki
	 * @param {WikikiRunnerDispatch} wikikiRunnerDispatch
	 * @param {keyof WikikiEventTypes} eventName
	 * @param {string} hookPrefix
	 */
	constructor(wikiki, wikikiRunnerDispatch, eventName, hookPrefix) {
		this.#wikiki = wikiki;
		this.#wikikiRunnerDispatch = wikikiRunnerDispatch;
		this.#eventName = eventName;
		this.#hookPrefix = hookPrefix;
	}

	/**
	 * @readonly
	 * @param {Event} event
	 */
	#onEvent = async (event) => {
		const items = this.#wikiki.list(this.#hookPrefix);

		if (items.size === 0) {
			console.log("No", this.#eventName, "lifecycle hooks to run.");
			return;
		}

		console.log("Running", this.#eventName, "lifecycle hooks...");

		for (const i of items) {
			try {
				await this.#wikikiRunnerDispatch.runHook(i, this.#eventName, event);
			} catch (error) {
				console.error(
					"Error while running a",
					this.#eventName,
					"lifecycle hook.",
					error,
				);
			}
		}

		console.log("Done running", this.#eventName, "lifecycle hooks.");
	};

	setup() {
		this.#wikiki.addEventListener(this.#eventName, this.#onEvent);
		return this;
	}
}

const wikikiHooksBoot = new WikikiLifeCycleHooks(
	wikiki,
	wikikiRunnerDispatch,
	"boot",
	"/hooks/boot",
).setup();

const wikikiHooksBundle = new WikikiLifeCycleHooks(
	wikiki,
	wikikiRunnerDispatch,
	"bundle",
	"/hooks/bundle",
).setup();

wikikiUniversals.set("/hooks", {
	boot: wikikiHooksBoot,
	bundle: wikikiHooksBundle,
});

//# sourceURL=wikiki:///hooks
