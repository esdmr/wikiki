"use strict";

class WikikiUiElement extends HTMLElement {
	static wikiki = wikiki;
	static wikikiRunnerDispatch = wikikiRunnerDispatch;

	get src() {
		return this.getAttribute("src") ?? "";
	}

	get init() {
		return this.hasAttribute("init");
	}

	#isSetup = false;

	get setup() {
		return this.#isSetup;
	}

	async connectedCallback() {
		try {
			if (this.#isSetup) return;
			await this.#initialize();
			this.#isSetup = true;
		} catch (error) {
			console.error("Error while rendering UI <", this, ">:", error);
			this.#uninitialize();

			const message = document.createElement("span");
			message.textContent = String(error);
			message.style.color = "red";
			message.style.background = "black";
			this.replaceChildren(message);

			throw error;
		}
	}

	async disconnectedCallback() {
		try {
			await undefined;
			if (this.isConnected || !this.#isSetup) return;
			this.#isSetup = false;
			this.#uninitialize();
		} catch (error) {
			console.error("Error while disposing UI <", this, ">:", error);

			const message = document.createElement("span");
			message.textContent = String(error);
			message.style.color = "red";
			message.style.background = "black";
			this.replaceChildren(message);

			throw error;
		}
	}

	/**
	 * @param {string} name
	 */
	getSlot(name) {
		const elements = this.querySelectorAll(`[slot=${CSS.escape(name)}]`);

		for (const element of elements) {
			const ui = element.closest("wikiki-ui");
			if (ui === this) return element;
		}

		throw new Error(`Could not find a slot named ${JSON.stringify(name)}`);
	}

	async #initialize() {
		if (this.hasAttribute("init") || this.shadowRoot) return;
		const source = this.getAttribute("src") ?? "";
		const api = await WikikiUiElement.wikikiRunnerDispatch.run(source);
		/** @type {Node} */
		let instance;
		let shouldClone;

		if (
			typeof api === "object" &&
			api &&
			"create" in api &&
			typeof api.create === "function"
		) {
			instance = await api.create();
			shouldClone = false;
		} else {
			instance = /** @type {Node} */ (api);
			shouldClone = true;
		}

		if (!(instance instanceof Node)) {
			throw new TypeError(
				`Module at ${JSON.stringify(
					source,
				)} is not a usable UI instance or component`,
			);
		}

		if (shouldClone) instance = document.importNode(instance, true);
		this.replaceChildren(instance);
		const hookPath = new WikikiPath(source).child("init").toString();
		console.debug(
			"Initialized <",
			this,
			">. Running init hook of",
			JSON.stringify(hookPath),
			"...",
		);
		await wikikiRunnerDispatch.runHook(hookPath, "init", this);
		if (!this.shadowRoot) this.setAttribute("init", "");
	}

	async #uninitialize() {
		this.removeAttribute("init");
		this.replaceChildren();

		for (const i of Object.keys(this.dataset)) {
			delete this.dataset[i];
		}
	}
}

class WikikiUi {
	/** @readonly */ Element = WikikiUiElement;

	/** @readonly */ #core;
	/** @readonly */ #runnerDispatch;

	/**
	 * @param {Wikiki} core
	 * @param {WikikiRunnerDispatch} runnerDispatch
	 */
	constructor(core, runnerDispatch) {
		this.#core = core;
		this.#runnerDispatch = runnerDispatch;
	}

	#onBoot = () => {
		customElements.define("wikiki-ui", WikikiUiElement);
		console.log("Registered custom UI element.");
	};

	setup() {
		WikikiUiElement.wikiki = this.#core;
		WikikiUiElement.wikikiRunnerDispatch = this.#runnerDispatch;
		this.#core.addEventListener("boot", this.#onBoot, { once: true });
		return this;
	}

	/**
	 * @param {string | WikikiPath} path
	 */
	create(path) {
		const element = document.createElement("wikiki-ui");
		element.setAttribute("src", String(path));
		return element;
	}
}

/**
 * @param {Element} element
 */
function ui(element) {
	let parent = element.closest("wikiki-ui") ?? element;

	while (!(parent instanceof WikikiUiElement)) {
		const root = parent.getRootNode();

		if (!(root instanceof ShadowRoot)) {
			throw new Error("Element is not in a <wikiki-ui>");
		}

		console.warn(
			"`ui()` was called from within a shadow DOM. Treading outside of it...",
		);

		parent = root.host.closest("wikiki-ui") ?? root.host;
	}

	return parent;
}

/**
 * @param {Event} event
 * @param {string | WikikiPath} hookPath
 * @param {string} [hookName]
 * @param {...unknown} args
 */
async function uiEvent(event, hookPath, hookName = event.type, ...args) {
	if (!(event.currentTarget instanceof Element)) {
		throw new Error("Event does not have a valid currentTarget");
	}

	const element = ui(event.currentTarget);
	hookPath = new WikikiPath(element.src).resolve(hookPath).toString();
	console.debug(
		"Got an event <",
		event,
		">. Running hook",
		JSON.stringify(hookName),
		"of",
		JSON.stringify(hookPath),
		"...",
	);
	await wikikiRunnerDispatch.runHook(
		hookPath,
		hookName,
		element,
		event,
		...args,
	);
}

/**
 * @param {SubmitEvent} event
 * @param {string | WikikiPath} hookPath
 * @param {string} [hookName]
 * @param {...unknown} args
 */
async function uiSubmit(event, hookPath, hookName = event.type, ...args) {
	if (!(event.target instanceof HTMLFormElement)) {
		throw new TypeError(
			"Cannot fetch the FormData for an event which does not target HTMLFormElement",
		);
	}

	event.preventDefault();
	const data = new FormData(event.target, event.submitter);
	event.target.reset();
	return uiEvent(event, hookPath, hookName, data, ...args);
}

wikikiUniversals.set("/ui", new WikikiUi(wikiki, wikikiRunnerDispatch).setup());

//# sourceURL=wikiki:///ui
