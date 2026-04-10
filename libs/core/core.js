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

	get isAbsolute() {
		return this.#level === Infinity;
	}

	get isRelative() {
		return this.#level < Infinity;
	}

	/** @readonly @type {string[]} */
	#parts = [];

	/** @type {readonly string[]} */
	get parts() {
		return this.#parts;
	}

	#isLeaf = false;

	get isLeaf() {
		return this.#isLeaf;
	}

	get isBranch() {
		return !this.#isLeaf;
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
		this.branchDown();
		return this;
	}

	root() {
		this.reset();
		this.#level = Infinity;
		return this;
	}

	parent() {
		if (this.#parts.length === 0) {
			this.#level++;
		} else {
			this.#parts.pop();
		}

		this.branchDown();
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
		this.#isLeaf = true;
		return this;
	}

	branchUp() {
		if (this.#isLeaf) this.parent();
		return this;
	}

	branchDown() {
		this.#isLeaf = false;
		return this;
	}

	leaf() {
		this.#isLeaf = this.#parts.length > 0;
		return this;
	}

	toPath() {
		const base = this.isAbsolute ? "/" : "../".repeat(this.#level);
		const parts = this.#parts.join("/");
		return this.isAbsolute || parts ? base + parts : base.slice(0, -1);
	}

	/**
	 * @param {string | WikikiPath} [base]
	 * @returns {string}
	 */
	toAbsolutePath(base) {
		if (this.isAbsolute) return this.toPath();
		if (base) return new WikikiPath(base).resolve(this).toAbsolutePath();
		throw new Error("Expected an absolute path");
	}

	toString() {
		const path = this.toPath();
		return !path || path.endsWith("/") || this.#isLeaf ? path : path + "/";
	}

	toURI() {
		if (this.isRelative) {
			throw new Error("Cannot create a wikiki:// URI from a relative path");
		}

		return (
			"wikiki://" +
			this.toString()
				.split("/")
				.map((i) => encodeURIComponent(i))
				.join("/")
		);
	}

	copy() {
		return new WikikiPath(this);
	}

	/**
	 * @param {string | WikikiPath} other
	 */
	join(other) {
		other = String(other);
		if (!other) return this;

		for (const name of other.split("/")) {
			switch (name) {
				case "":
				case ".":
					this.branchDown();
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
		else this.branchUp();
		this.join(other);
		return this;
	}
}

class WikikiResource {
	/** @readonly */ #element;

	get element() {
		return this.#element;
	}

	get content() {
		if (this.#element.src) {
			throw new Error(
				"Cannot fetch the content of a resource with the src attribute",
			);
		}

		return this.#element.text;
	}

	set content(value) {
		// This applies to this script too, since it will be bundled.
		if (value.includes("</" + "script>")) {
			throw new Error(
				"Cannot set inline content to something which has the substring </" +
					"script>",
			);
		}

		this.#element.removeAttribute("src");
		this.#element.text = value;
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

	get kind() {
		const lastSlash = this.#path.lastIndexOf("/");
		const lastDot = this.#path.lastIndexOf(".");
		return lastDot <= lastSlash + 1 ? "" : this.#path.slice(lastDot + 1);
	}

	get ujs() {
		return this.kind === "ujs";
	}

	/** @readonly */ #initialType;

	get abnormallyPreloaded() {
		return SPECIAL_TYPES.has(this.#initialType) && !this.ujs;
	}

	get abnormallyMissing() {
		return this.ujs && !JAVASCRIPT_MEDIA_TYPES.has(this.#initialType);
	}

	/**
	 * @param {WikikiResourceInit} options
	 */
	constructor(options) {
		const element = options.element ?? document.createElement("script");
		this.#element = element;
		this.#initialType = options.element?.type ?? "";

		// Path should use `toPath` and not `toAbsolutePath`, despite the fact that
		// it should be absolute. This is to allow using `denormalized` to find
		// resources with invalid paths.
		//
		// FIXME: Maybe this is not such a good idea?
		const path = options.path ?? element.dataset.path;
		this.#path = new WikikiPath(path).toPath();
		element.dataset.path = this.#path;

		if (this.ujs) {
			element.removeAttribute("type");
		} else {
			element.type = "application/octet-stream";
		}

		if (options.content) {
			this.content = options.content;
		}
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

class Wikiki extends EventTarget {
	/** @readonly */ Path = WikikiPath;
	/** @readonly */ WikikiPath = WikikiPath;
	/** @readonly */ Resource = WikikiResource;
	/** @readonly */ WikikiResource = WikikiResource;
	/** @readonly */ ResourceEvent = WikikiResourceEvent;
	/** @readonly */ WikikiResourceEvent = WikikiResourceEvent;

	/** @readonly @type {Map<string, WikikiResource>} */
	#resources = new Map();

	/**
	 * @param {WikikiResource} resource
	 */
	#addResource(resource) {
		if (resource.abnormallyPreloaded) {
			console.warn(
				"Resource <",
				resource,
				"> is marked with a special media type, but it is not a ujs. Something weird is going on. Proceed with caution.",
			);
			this.dispatchEvent(
				new WikikiResourceEvent("abnormallyPreloaded", resource),
			);
		}

		if (resource.abnormallyMissing) {
			console.warn(
				"Resource <",
				resource,
				"> is a ujs, but it is not marked with a JavaScript media type. This will probably break something!",
			);
			this.dispatchEvent(
				new WikikiResourceEvent("abnormallyMissing", resource),
			);
		}

		if (resource.denormalized) {
			console.warn(
				"Resource <",
				resource,
				"> has a denormalized path.",
				resource.ujs
					? "Trying to ignore it, but it is a ujs. This will probably break something!"
					: "Ignoring it. This might break something!",
			);
			this.dispatchEvent(new WikikiResourceEvent("denormalized", resource));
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
				resource.ujs
					? "Trying to ignore it, but it is a ujs. This will probably break something!"
					: "Ignoring it. This might break something!",
			);
			this.dispatchEvent(
				new WikikiResourceEvent("duplicated", resource, oldResource),
			);
			return false;
		}

		if (
			this.dispatchEvent(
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

	/** @readonly */ #onLoad = () => {
		console.group("Page load was dispatched.");

		try {
			console.log("Discovering resources...");

			for (const i of document.head.querySelectorAll("script")) {
				const resource = new WikikiResource({ element: i });
				const result = this.#addResource(resource);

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

			this.dispatchEvent(new Event("boot"));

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
		path = new WikikiPath(path).toAbsolutePath();
		return this.#resources.get(path);
	}

	/**
	 * @param {string | WikikiPath} path
	 * @param {WikikiListingOptions} [options]
	 */
	list(path, options = {}) {
		path = new WikikiPath(path);
		if (path.isRelative) throw new Error("Expected an absolute path");
		path = path.branchDown().toString();

		/** @type {Set<string>} */
		const items = new Set();

		for (const i of this.#resources.keys()) {
			if (!i.startsWith(path)) continue;

			if (options.recursive || !i.includes("/", path.length + 1)) {
				items.add(i.slice(options.relative ? path.length : 0));
			} else if (options.phantoms) {
				items.add(
					i.slice(
						options.relative ? path.length : 0,
						i.indexOf("/", path.length + 1),
					),
				);
			}
		}

		return items;
	}

	/**
	 * @param {WikikiResource} resource
	 */
	write(resource) {
		const oldResource = this.#resources.get(resource.path);

		if (
			!this.dispatchEvent(
				new WikikiResourceEvent("write", resource, oldResource, {
					cancelable: true,
				}),
			)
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
	 * @param {string | WikikiPath} path
	 */
	delete(path) {
		path = new WikikiPath(path).toAbsolutePath();
		const oldResource = this.#resources.get(path);
		if (!oldResource) return true;

		if (
			!this.dispatchEvent(
				new WikikiResourceEvent("delete", oldResource, undefined, {
					cancelable: true,
				}),
			)
		) {
			console.debug(
				"Rejecting to delete the resource <",
				oldResource,
				">. Delete event was cancelled.",
			);
			return false;
		}

		if (oldResource.ujs) {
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
const wikikiUniversals = new Map([["/wikiki.ujs", wikiki]]);
