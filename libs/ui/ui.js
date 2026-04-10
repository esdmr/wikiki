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

	connectedCallback() {
		try {
			if (this.#isSetup) return;
			this.#initialize();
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

	disconnectedCallback() {
		try {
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

	#initialize() {
		if (this.hasAttribute("init") || this.shadowRoot) return;
		const path = this.getAttribute("src") ?? "";
		const api = WikikiUiElement.wikikiRunnerDispatch.run(path);
		this.subinitialize(/** @type {WikikiUiInstanceOrComponent} */ (api), path);
		if (!this.shadowRoot) this.setAttribute("init", "");
	}

	/**
	 * @param {WikikiUiInstanceOrComponent} api
	 * @param {string | WikikiPath} [path]
	 */
	subinitialize(api, path) {
		if (this.hasAttribute("init") || this.shadowRoot) return;

		/** @type {unknown} */
		let instance = api;
		let messageOnNullish = "has a nullish export";
		let shouldClone = true;

		if (typeof api === "function") {
			this.replaceChildren();
			instance = api(this);
			shouldClone = false;
			messageOnNullish = "";
			if ("path" in api && typeof api.path === "string") path ||= api.path;
		} else if (typeof api === "object" && api) {
			if ("apply" in api && typeof api.apply === "function") {
				this.replaceChildren();
				instance = api.apply(this);
				shouldClone = false;
				messageOnNullish = "";
			} else if ("create" in api && typeof api.create === "function") {
				instance = api.create();
				shouldClone = false;
				messageOnNullish = "returned a nullish value from the create method";
			}

			if ("path" in api && typeof api.path === "string") path ||= api.path;
		}

		if (
			!(instance instanceof Node) &&
			instance !== undefined &&
			instance !== null
		) {
			throw new TypeError(
				`Module at ${
					path
						? JSON.stringify(new WikikiUiElement.wikiki.Path(path).toString())
						: "unknown path"
				} is not a usable UI instance or component`,
			);
		}

		if (instance) {
			this.replaceChildren(
				shouldClone ? document.importNode(instance, true) : instance,
			);
		}

		if ((instance === null || instance === undefined) && messageOnNullish) {
			throw new TypeError(
				`Module at ${
					path
						? JSON.stringify(new WikikiUiElement.wikiki.Path(path).toString())
						: "unknown path"
				} ${messageOnNullish}. UI instances and creatable components may not instantiate into nullish values. If this is intentional, return an empty DocumentFragment instead.`,
			);
		}
	}

	#uninitialize() {
		this.removeAttribute("init");
		this.replaceChildren();

		for (const i of Object.keys(this.dataset)) {
			delete this.dataset[i];
		}
	}
}

class WikikiUi {
	/** @readonly */ Element = WikikiUiElement;
	/** @readonly */ WikikiUiElement = WikikiUiElement;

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
		element.setAttribute("src", new WikikiPath(path).toPath());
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
function uiEvent(event, hookPath, hookName = event.type, ...args) {
	if (!(event.currentTarget instanceof Element)) {
		throw new Error("Event does not have a valid currentTarget");
	}

	const element = ui(event.currentTarget);
	hookPath = new WikikiPath(element.src).resolve(hookPath).toPath();
	console.debug(
		"Got an event <",
		event,
		">. Running hook",
		JSON.stringify(hookName),
		"of",
		JSON.stringify(hookPath),
		"...",
	);
	wikikiRunnerDispatch.runHook(hookPath, hookName, element, event, ...args);
}

/**
 * @param {SubmitEvent} event
 * @param {string | WikikiPath} hookPath
 * @param {string} [hookName]
 * @param {...unknown} args
 */
function uiSubmit(event, hookPath, hookName = event.type, ...args) {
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

wikikiUniversals.set(
	"/ui.ujs",
	new WikikiUi(wikiki, wikikiRunnerDispatch).setup(),
);

//# sourceURL=wikiki:///ui.ujs
