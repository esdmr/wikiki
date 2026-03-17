"use strict";

const JAVASCRIPT_MEDIA_TYPES = new Set([
	"",
	"text/javascript",
	"application/javascript",
	"application/ecmascript",
	"application/x-ecmascript",
	"application/x-javascript",
	"text/ecmascript",
	"text/javascript1.0",
	"text/javascript1.1",
	"text/javascript1.2",
	"text/javascript1.3",
	"text/javascript1.4",
	"text/javascript1.5",
	"text/jscript",
	"text/livescript",
	"text/x-ecmascript",
	"text/x-javascript",
]);

const SPECIAL_TYPES = new Set([
	...JAVASCRIPT_MEDIA_TYPES,
	"module",
	"importmap",
	"speculationrules",
]);

class WikikiPath {
	#level = 0;

	get level() {
		return this.#level;
	}

	get absolute() {
		return this.#level === Infinity;
	}

	get relative() {
		return this.#level < Infinity;
	}

	/** @readonly @type {string[]} */
	#parts = [];

	/** @type {readonly string[]} */
	get parts() {
		return this.#parts;
	}

	/**
	 * @param {string | WikikiPath} [path='']
	 */
	constructor(path = "") {
		this.resolve(path);
	}

	reset() {
		this.#level = 0;
		this.#parts.length = 0;
		return this;
	}

	root() {
		this.#level = Infinity;
		this.#parts.length = 0;
		return this;
	}

	parent() {
		if (this.#parts.length === 0) {
			this.#level++;
		} else {
			this.#parts.pop();
		}

		return this;
	}

	/**
	 * @param {string} name
	 */
	child(name) {
		if (
			name === "" ||
			name === "." ||
			name === ".." ||
			name.includes("/") ||
			name.includes("\0")
		) {
			throw new Error(`Invalid path component: ${JSON.stringify(name)}`);
		}

		this.#parts.push(name);
		return this;
	}

	toString() {
		const base = this.#level === Infinity ? "/" : "../".repeat(this.#level);
		const parts = this.#parts.join("/");
		return this.#level === Infinity || parts ? base + parts : base.slice(0, -1);
	}

	copy() {
		return new WikikiPath(this);
	}

	/**
	 * @param {string | WikikiPath} other
	 */
	join(other) {
		for (const name of String(other).split("/")) {
			switch (name) {
				case "":
				case ".":
					break;

				case "..":
					this.parent();
					break;

				default:
					this.child(name);
			}
		}

		return this;
	}

	/**
	 * @param {string | WikikiPath} other
	 */
	resolve(other) {
		other = String(other);
		if (other.startsWith("/")) this.root();
		this.join(other);
		return this;
	}
}

class WikikiResource {
	/** @readonly */ #element;

	get element() {
		return this.#element;
	}

	/** @type {WikikiSource} */
	get source() {
		return this.#element.src
			? { type: "external", src: this.#element.src }
			: { type: "inline", text: this.#element.text };
	}

	set source(value) {
		if (value.type === "external") {
			if (!value.src) {
				throw new Error("Cannot set external source to an empty string");
			}

			this.#element.src = value.src;
			this.#element.text = "";
			return;
		}

		// This applies to this script too... since `bundle.js` exists.
		if (value.text.includes("</" + "script>")) {
			throw new Error(
				"Cannot set inline content to something which has the substring </" +
					"script>",
			);
		}

		this.#element.removeAttribute("src");
		this.#element.text = value.text;
	}

	/** @readonly */ #path;

	get path() {
		return this.#path;
	}

	get denormalized() {
		return (
			!this.#path.startsWith("/") ||
			(this.#path !== "/" && this.#path.endsWith("/")) ||
			this.#path.endsWith("/.") ||
			this.#path.endsWith("/..") ||
			this.#path.includes("//") ||
			this.#path.includes("/./") ||
			this.#path.includes("/../") ||
			this.#path.includes("\0")
		);
	}

	/** @readonly */ #kind;

	get kind() {
		return this.#kind;
	}

	/** @readonly */ #scope;

	get scope() {
		return this.#scope;
	}

	/** @readonly */ #initialType;

	get abnormallyPreloaded() {
		return SPECIAL_TYPES.has(this.#initialType) && this.#scope !== "u";
	}

	get abnormallyMissing() {
		return (
			this.#scope === "u" && !JAVASCRIPT_MEDIA_TYPES.has(this.#initialType)
		);
	}

	/**
	 * @param {WikikiResourceInit} options
	 */
	constructor(options) {
		const element = options.element ?? document.createElement("script");
		this.#element = element;
		this.#initialType = options.element?.type ?? "";

		const path = options.path ?? element.dataset.path;
		this.#path = path ?? "";
		element.dataset.path = path;

		const kind = options.kind ?? element.dataset.kind;
		this.#kind = kind ?? "";
		element.dataset.kind = kind;

		const scope = options.scope ?? element.dataset.scope;
		this.#scope = scope ?? "";
		element.dataset.scope = scope;

		if (scope === "u") {
			element.removeAttribute("type");
		} else {
			element.type = "application/octet-stream";
		}

		if (options.source) {
			this.source = options.source;
		} else if (options.external) {
			this.source = { type: "external", src: options.external };
		} else if (options.inline) {
			this.source = { type: "inline", text: options.inline };
		}
	}

	async fetch() {
		if (!this.#element.src) {
			return new Response(this.#element.text);
		}

		console.debug("Fetching resource <", this, ">...");

		const response = await fetch(this.#element.src, {
			mode: "same-origin",
		});

		return response;
	}

	async bytes() {
		const response = await this.fetch();
		const result = await response.bytes();
		return result;
	}

	async text() {
		const response = await this.fetch();
		const result = await response.text();
		return result;
	}
}

class WikikiResourceEvent extends Event {
	/** @readonly */ #resource;
	/** @readonly */ #oldResource;

	get resource() {
		return this.#resource;
	}

	get oldResource() {
		return this.#oldResource;
	}

	/**
	 * @param {string} name
	 * @param {WikikiResource} resource
	 * @param {WikikiResource} [oldResource]
	 * @param {EventInit} [options]
	 */
	constructor(name, resource, oldResource, options) {
		super(name, options);
		this.#resource = resource;
		this.#oldResource = oldResource;
	}
}

/**
 * @template T
 */
class WikikiTarget {
	/** @readonly @type {Map<string | keyof T, Map<WikikiEventHandler<any>, WikikiEventListenerOptions>>} */
	#events = new Map();

	/**
	 * @template {keyof T} K
	 * @param {K} type
	 * @param {WikikiEventHandler<T[K] & Event>} handler
	 * @param {WikikiEventListenerOptions} [options]
	 */
	addEventListener(type, handler, options = {}) {
		const listeners = this.#events.get(type) ?? new Map();
		this.#events.set(type, listeners);
		listeners.set(handler, options);
	}

	/**
	 * @template {keyof T} K
	 * @param {K} type
	 * @param {WikikiEventHandler<T[K] & Event>} handler
	 */
	removeEventListener(type, handler) {
		const listeners = this.#events.get(type);
		if (!listeners) return;
		listeners.delete(handler);
	}

	/**
	 * @param {T[keyof T] & Event} event
	 */
	async dispatchEvent(event) {
		const listeners = this.#events.get(event.type);
		if (!listeners) return !event.defaultPrevented;

		let immediatePropagationStopped = false;

		Object.defineProperties(event, {
			target: {
				get: () => this,
				configurable: true,
				enumerable: true,
			},
			currentTarget: {
				get: () => this,
				configurable: true,
				enumerable: true,
			},
			stopImmediatePropagation: {
				value: () => {
					immediatePropagationStopped = true;
				},
				writable: true,
				configurable: true,
				enumerable: true,
			},
		});

		for (const [fn, options] of listeners) {
			if (options.signal?.aborted) {
				listeners.delete(fn);
				continue;
			}

			try {
				await fn(event);
			} catch (error) {
				console.error(
					"Error while running an event handler. Ignoring it.",
					error,
				);
			}

			if (options.once) listeners.delete(fn);
			if (immediatePropagationStopped) break;
		}

		return !event.defaultPrevented;
	}
}

/**
 * @extends {WikikiTarget<WikikiEventTypes>}
 */
class Wikiki extends WikikiTarget {
	/** @readonly */ Path = WikikiPath;
	/** @readonly */ Resource = WikikiResource;
	/** @readonly */ ResourceEvent = WikikiResourceEvent;
	/** @readonly */ Target = WikikiTarget;

	/** @readonly @type {Map<string, WikikiResource>} */
	#resources = new Map();

	/**
	 * @param {WikikiResource} resource
	 */
	async #addResource(resource) {
		if (resource.abnormallyPreloaded) {
			console.warn(
				"Resource <",
				resource,
				"> was marked with a special media type, but it is not in the universal scope. Something weird is going on. Proceed with caution.",
			);
			await this.dispatchEvent(
				new WikikiResourceEvent("abnormallyPreloaded", resource),
			);
		}

		if (resource.abnormallyMissing) {
			console.warn(
				"Resource <",
				resource,
				"> was in the universal scope, but it is not marked with a JavaScript media type. This will probably break something!",
			);
			await this.dispatchEvent(
				new WikikiResourceEvent("abnormallyMissing", resource),
			);
		}

		if (resource.denormalized) {
			console.warn(
				"Resource <",
				resource,
				"> has a denormalized path.",
				resource.scope === "u"
					? "Trying to ignore it, but it has a universal scope. This will probably break something!"
					: "Ignoring it. This might break something!",
			);
			await this.dispatchEvent(
				new WikikiResourceEvent("denormalized", resource),
			);
			return false;
		}

		const oldResource = this.#resources.get(resource.path);

		if (oldResource) {
			console.warn(
				"Resource <",
				resource,
				"> has the same path as resource <",
				oldResource,
				">.",
				resource.scope === "u"
					? "Trying to ignore it, but it has a universal scope. This will probably break something!"
					: "Ignoring it. This might break something!",
			);
			await this.dispatchEvent(
				new WikikiResourceEvent("duplicated", resource, oldResource),
			);
			return false;
		}

		if (
			await this.dispatchEvent(
				new WikikiResourceEvent("discovered", resource, undefined, {
					cancelable: true,
				}),
			)
		) {
			this.#resources.set(resource.path, resource);
			return true;
		}

		return false;
	}

	/** @readonly */ #onLoad = async () => {
		console.group("Page load was dispatched.");

		try {
			console.log("Discovering resources...");

			for (const i of document.head.querySelectorAll("script")) {
				const resource = new WikikiResource({ element: i });
				const result = await this.#addResource(resource);

				if (result && resource.abnormallyMissing) {
					const { previousSibling, parentElement } = i;
					i.remove();

					if (previousSibling) {
						previousSibling.after(i);
					} else {
						parentElement?.prepend(i);
					}
				}

				console.debug(
					"Discovered resource <",
					resource,
					">.",
					result
						? resource.abnormallyMissing
							? "It was admitted and reloaded."
							: "It was admitted."
						: "It was barred.",
				);
			}

			console.log(
				"Done discovering resources. Dispatching boot lifecycle event...",
			);

			await this.dispatchEvent(new Event("boot"));

			console.info("Boot lifecycle is done.");
		} finally {
			console.groupEnd();
		}
	};

	setup() {
		addEventListener("load", this.#onLoad, { once: true });
		console.log("Done setting up wikiki. Waiting for page load event...");
		return this;
	}

	/**
	 * @param {string | WikikiPath} path
	 */
	read(path) {
		return this.#resources.get(String(path));
	}

	/**
	 * @param {string} prefix
	 * @param {WikikiListingOptions} [options]
	 */
	list(prefix, options = {}) {
		prefix = prefix.endsWith("/") ? prefix : prefix + "/";

		/** @type {Set<string>} */
		const items = new Set();

		for (const i of this.#resources.keys()) {
			if (!i.startsWith(prefix)) continue;

			if (options.recursive || !i.includes("/", prefix.length + 1)) {
				items.add(i);
			} else if (options.phantoms) {
				items.add(i.slice(0, i.indexOf("/", prefix.length + 1)));
			}
		}

		return items;
	}

	/**
	 * @param {WikikiResource} resource
	 */
	async write(resource) {
		const oldResource = this.#resources.get(resource.path);

		if (
			!(await this.dispatchEvent(
				new WikikiResourceEvent("write", resource, oldResource, {
					cancelable: true,
				}),
			))
		) {
			console.debug(
				"Rejecting to write the resource <",
				resource,
				">, replacing <",
				oldResource,
				">. Write event was cancelled.",
			);
			return false;
		}

		if (oldResource) {
			oldResource.element.replaceWith(resource.element);
		} else {
			document.head.append(resource.element);
		}

		this.#resources.set(resource.path, resource);

		console.debug(
			"Written the resource <",
			resource,
			">, replacing <",
			oldResource,
			">.",
		);
		return true;
	}

	/**
	 * @param {string} path
	 */
	async delete(path) {
		const oldResource = this.#resources.get(path);
		if (!oldResource) return true;

		if (
			!(await this.dispatchEvent(
				new WikikiResourceEvent("delete", oldResource, undefined, {
					cancelable: true,
				}),
			))
		) {
			console.debug(
				"Rejecting to delete the resource <",
				oldResource,
				">. Delete event was cancelled.",
			);
			return false;
		}

		if (oldResource.scope === "u") {
			wikikiUniversals.delete(oldResource.path);
		}

		oldResource.element.remove();
		this.#resources.delete(path);

		console.debug("Deleted the resource <", oldResource, ">.");
		return true;
	}
}

const wikiki = new Wikiki().setup();

/** @type {Map<string, unknown>} */
const wikikiUniversals = new Map([["/", wikiki]]);

//# sourceURL=wikiki:///
