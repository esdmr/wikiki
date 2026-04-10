import { JSDOM } from "jsdom";
import { createWriteStream, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { Package, resolveRepo } from "./resolver.ts";

const { window, reconfigure } = new JSDOM();
const { document } = window;

interface WikikiExternalSource {
	type: "external";
	src: string;
}

interface WikikiInlineSource {
	type: "inline";
	text: string;
}

type WikikiSource = WikikiExternalSource | WikikiInlineSource;

export interface WikikiResourceInit {
	element?: HTMLScriptElement;
	path?: string;
	source?: WikikiSource;
	external?: string;
	inline?: string;
}

function createResource(
	init?: { pkg: Package; resource: WikikiResourceInit } | null | undefined,
) {
	if (!init) return;

	const element = document.createElement("script");
	element.dataset.path = init.resource.path ?? "";

	const lastSlash = element.dataset.path.lastIndexOf("/");
	const lastDot = element.dataset.path.lastIndexOf(".");
	const kind =
		lastDot <= lastSlash + 1 ? "" : element.dataset.path.slice(lastDot + 1);

	if (kind !== "ujs") {
		element.type = "application/octet-stream";
	}

	let source: WikikiSource;

	if (init.resource.source) {
		source = init.resource.source;
	} else if (init.resource.external) {
		source = { type: "external", src: init.resource.external };
	} else {
		source = { type: "inline", text: init.resource.inline ?? "" };
	}

	let text = "";

	if (source.type === "external") {
		text = readFileSync(new URL(source.src, init.pkg.path), "utf8");
	} else {
		text = source.text;
	}

	if (kind === "ujs" && !text.includes("use strict")) {
		text = '"use strict";\n' + text;
	}

	if (kind === "ujs" && !text.includes("sourceURL=wikiki://")) {
		text += `\n//# sourceURL=wikiki://${encodeURI(init.resource.path ?? "")}`;
	}

	element.textContent = text;
	return element;
}

function createResources(
	inits?:
		| Iterable<
				{ pkg: Package; resource: WikikiResourceInit } | null | undefined
		  >
		| null
		| undefined,
) {
	const node = document.createDocumentFragment();

	for (const i of inits ?? []) {
		const element = createResource(i);
		if (element) node.append(element);
	}

	return node;
}

interface WElement {
	type?: undefined;
	namespace?: string | null | undefined;
	tagName: string;
	attributes?:
		| Record<string, string | number | boolean | null | undefined>
		| undefined;
	childNodes?: WNode[] | undefined;
}

interface WComment {
	type: "comment";
	data: string;
}

type WText = string;
type WNode = WElement | WComment | WText;

function createNode(node: WNode): Node {
	if (typeof node === "string") {
		return document.createTextNode(node);
	}

	switch (node.type) {
		case "comment":
			return document.createComment(node.data);

		case undefined:
			const element = node.namespace
				? document.createElementNS(node.namespace, node.tagName)
				: document.createElement(node.tagName);

			for (const [k, v] of Object.entries(node.attributes ?? {})) {
				if (v !== null && v !== undefined && v !== false) {
					element.setAttribute(k, v === true ? k : String(v));
				}
			}

			for (const i of node.childNodes ?? []) {
				element.append(createNode(i));
			}

			return element;
	}
}

function createCharset() {
	const element = document.createElement("meta");
	element.setAttribute("charset", "utf-8");
	return element;
}

function createTitle(title: string | null | undefined) {
	const element = document.createElement("title");
	element.textContent = title ?? "Wikiki";
	return element;
}

interface Base {
	href?: string | undefined;
	target?: string | undefined;
}

function createBase(base: Base | null | undefined) {
	if (!base) return;
	const element = document.createElement("base");
	if (base.href) element.href = base.href;
	if (base.target) element.target = base.target;
	return element;
}

interface Link {
	as?: string | undefined;
	blocking?: string | undefined;
	crossorigin?: string | undefined;
	disabled?: boolean | undefined;
	fetchpriority?: "high" | "low" | "auto" | undefined;
	href?: string | undefined;
	hreflang?: string | undefined;
	imagesizes?: string | undefined;
	imagesrcset?: string | undefined;
	integrity?: string | undefined;
	media?: string | undefined;
	referrerpolicy?: string | undefined;
	rel?: string | undefined;
	sizes?: string | undefined;
	title?: string | undefined;
	type?: string | undefined;
}

function createLink(link: Link | null | undefined) {
	if (!link) return;
	const element = document.createElement("link");

	if (link.as) element.as = link.as;
	if (typeof link.blocking === "boolean") element.blocking = link.blocking;
	if (typeof link.crossorigin === "string")
		element.crossOrigin = link.crossorigin;
	if (typeof link.disabled === "boolean") element.disabled = link.disabled;
	if (link.fetchpriority) element.fetchPriority = link.fetchpriority;
	if (link.href) element.href = link.href;
	if (link.hreflang) element.hreflang = link.hreflang;
	if (link.imagesizes) element.imageSizes = link.imagesizes;
	if (link.imagesrcset) element.imageSrcset = link.imagesrcset;
	if (link.integrity) element.integrity = link.integrity;
	if (link.media) element.media = link.media;
	if (link.referrerpolicy) element.referrerPolicy = link.referrerpolicy;
	if (link.rel) element.rel = link.rel;
	if (link.sizes) element.sizes = link.sizes;
	if (link.title) element.title = link.title;
	if (link.type) element.type = link.type;

	return element;
}

function createLinks(links: Link[] | null | undefined) {
	const node = document.createDocumentFragment();

	for (const i of links ?? []) {
		const element = createLink(i);
		if (element) node.append(element);
	}

	return node;
}

interface DocumentMeta {
	name: string;
	content?: string | undefined;
	media?: string | undefined;
}

interface PragmaMeta {
	"http-equiv": string;
	content?: string | undefined;
}

type Meta = DocumentMeta | PragmaMeta;

function createMeta(meta: Meta | null | undefined) {
	if (!meta) return;
	const element = document.createElement("meta");

	if ("name" in meta) {
		element.name = meta.name;
		if (meta.content) element.content = meta.content;
		if (meta.media) element.media = meta.media;
	} else if ("http-equiv" in meta) {
		element.httpEquiv = meta["http-equiv"];
		if (meta.content) element.content = meta.content;
	} else {
		return;
	}

	return element;
}

function createMetas(metas: Meta[] | null | undefined) {
	const node = document.createDocumentFragment();

	for (const i of metas ?? []) {
		const element = createMeta(i);
		if (element) node.append(element);
	}

	return node;
}

interface Style {
	blocking?: string | undefined;
	media?: string | undefined;
	nonce?: string | undefined;
	title?: string | undefined;
	source?: WikikiSource | undefined;
	external?: string | undefined;
	inline?: string | undefined;
}

function createStyle(style: Style | null | undefined) {
	if (!style) return;
	const element = document.createElement("style");

	if (typeof style.blocking === "boolean") element.blocking = style.blocking;
	if (style.media) element.media = style.media;
	if (style.nonce) element.nonce = style.nonce;
	if (style.title) element.title = style.title;

	let source: WikikiSource;

	if (style.source) {
		source = style.source;
	} else if (style.external) {
		source = { type: "external", src: style.external };
	} else {
		source = { type: "inline", text: style.inline ?? "" };
	}

	let text = "";

	if (source.type === "external") {
		text = readFileSync(source.src, "utf8");
	} else {
		text = source.text;
	}

	element.textContent = text;

	return element;
}

function createStyles(styles?: Style[] | null | undefined) {
	const node = document.createDocumentFragment();

	for (const i of styles ?? []) {
		const element = createStyle(i);
		if (element) node.append(element);
	}

	return node;
}

interface Noscript {
	links?: Link[] | undefined;
	metas?: Meta[] | undefined;
	styles?: Style[] | undefined;
}

function createNoscript(noscript: Noscript | null | undefined) {
	if (!noscript) return;
	const element = document.createElement("noscript");
	element.append(
		createLinks(noscript?.links),
		createMetas(noscript?.metas),
		createStyles(noscript?.styles),
	);
	return element;
}

interface Body {
	attributes?: WElement["attributes"] | undefined;
	childNodes?: WElement["childNodes"] | undefined;
}

function createBody(body: Body | null | undefined) {
	return createNode({
		tagName: "body",
		attributes: body?.attributes,
		childNodes: body?.childNodes,
	}) as HTMLBodyElement;
}

function createHead(
	root: Package,
	resources:
		| Iterable<
				{ pkg: Package; resource: WikikiResourceInit } | null | undefined
		  >
		| null
		| undefined,
) {
	const head = document.createElement("head");

	head.append(
		createCharset(),
		createTitle(root.manifest.title),
		createMetas(root.manifest.metas),
	);

	const base = createBase(root.manifest.base);
	if (base) head.append(base);

	head.append(
		createLinks(root.manifest.links),
		createStyles(root.manifest.styles),
	);

	const noscript = createNoscript(root.manifest.noscript);
	if (noscript) head.append(noscript);

	head.append(createResources(resources));
	return head;
}

function createHtmlFromTemplate(
	root: Package,
	resources:
		| Iterable<
				{ pkg: Package; resource: WikikiResourceInit } | null | undefined
		  >
		| null
		| undefined,
) {
	let text = "";

	if (root.manifest.template.type === "external") {
		text = readFileSync(new URL(root.manifest.template.src, root.path), "utf8");
	} else {
		text = root.manifest.template.text;
	}

	document.open();
	document.write(text);
	document.close();

	document.head.append(createResources(resources));

	return document.documentElement;
}

function createHtml(
	root: Package,
	resources:
		| Iterable<
				{ pkg: Package; resource: WikikiResourceInit } | null | undefined
		  >
		| null
		| undefined,
) {
	if (root.manifest.template) {
		return createHtmlFromTemplate(root, resources);
	}

	const html = createNode({
		tagName: "html",
		attributes: root.manifest.html.attributes,
	}) as HTMLHtmlElement;
	html.append(createHead(root, resources), createBody(root.manifest.body));
	return html;
}

if (import.meta.main) {
	const {
		positionals,
		values: { help },
	} = parseArgs({
		allowPositionals: true,
		options: {
			help: {
				type: "boolean",
				short: "h",
			},
		},
	});

	if (help) {
		console.log(
			"usage: node tools/packaging/index.ts <dirname or package.json> <output .html or - for stdout>",
		);
		process.exit(0);
	}

	let path = positionals[0];
	let outFile = positionals[1];

	if (!path) {
		console.error("Missing directory/package.json path.");
		process.exit(1);
	}

	if (!outFile) {
		console.error("Missing output html path.");
		process.exit(1);
	}

	if (statSync(path)?.isDirectory()) {
		path = join(path, "package.json");
	}

	const repo = resolveRepo(pathToFileURL(path));

	const pkg = new Package(
		pathToFileURL(path),
		JSON.parse(readFileSync(pathToFileURL(path), "utf8")),
	);

	const stream =
		outFile === "-" ? process.stdout : createWriteStream(outFile, "utf8");

	stream.cork();

	queueMicrotask(() => {
		stream.uncork();
	});

	stream.write("<!doctype html>");
	stream.write(createHtml(pkg, repo.resources()).outerHTML);
	stream.write("\n");
}
