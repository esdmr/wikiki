# Wikiki Packaging Tool

This package is responsible with generating Wikiki files via standard `package.json` packages.

You should use a Node.js compatible package manager. I recommend `pnpm`.

## Creating libraries or apps

Create a folder and paste the following text into `package.json`:

```json
{
  "name": "wikiki-library-or-app-name-here",
  "version": "0.1.0",
  "author": "Author Info Here",
  "license": "MIT",
  "resources": []
}
```

Adjust the values as per needed. The `package.json` file must conform to `npm` package specification, and in fact, must be publishable on an `npm` registry.

Of particular note is the `resources` property. It must exist and be an array for the package to be recognized as a Wikiki-compatible package. We will be adding to it as we add more resources to the library/app.

Right now, you must specify resources via absolute paths. This restriction will be eased once the packaging tool supports relative paths.

Let us try to make a basic calculator library, exposing simple arithmetic operations as methods.


```js
exports.add = (a, b) => a + b;
exports.mul = (a, b) => a * b;

// TODO: Implement the rest.
```

If we store this as `arith.js`, we can include this as `/calc/arith.js` by adding the following item inside the `resources` property:

```json
"resources": [
	{
		"path": "/calc/arith.js",
		"external": "arith.js"
	}
]
```

We are using the `js` kind for the resource. This means that the template will need an appropriate runner for `js` to run this resource. We should add the `js` runner as both a peer dependency and a dev dependency:

```sh
pnpm add --save-peer @esdmr/wikiki-run-js
```

And it is done! Packaging a template which depends on this package will automatically add this resource to the resulting Wikiki file.

Apps would typically depend on the UI library, HTML runner, and CSS runner too. Using them involves the `ui.create(path)` function, usually.

## Creating templates or demos

Also read [§ Creating libraries or apps](#creating-libraries-or-apps), as it may be relevant if a template contains more than just a pre-built app.

A notable difference is that you should not install runners as peer dependencies, but as a (production) dependency:

```sh
pnpm add @esdmr/wikiki-run-js
```

A template must be eventually packaged into a Wikiki file. The simplest way is to run the packaging tool in the `prepare` lifecycle script of `package.json`:

```json
"scripts": {
	"prepare": "wikiki-packaging . dist/index.html"
}
```

```sh
pnpm add -D @esdmr/wikiki-packaging-tool
```

You can also manually package a Wikiki template:

```sh
pnpm wikiki-packaging . dist/index.html
```

Templates will usually require specifying what goes inside the output HTML file, beside the Wikiki resources. There is two ways to do this.

1. Rely on `package.json` properties: `title`, `base`, `links`, `metas`, `styles`, `noscript`, `html`, and `body`. Their documentation is in the [§ Reference](#reference). (More verbose.)
2. Write a resource-less HTML file and point to it via the `template` property. (More intuitive.)

   ```json
	 "template": {
		 "type": "external",
		 "src": "./index.html"
	 }
   ```

## Command-line Usage

```sh
wikiki-packaging <input directory or package.json> <output file or - for stdout>
```

If either the input or output starts with `-`, you should use `--` to stop option parsing. The only valid option is `-h, --help`.

## Reference

A detailed specification is available at [`package.schema.json`](package.schema.json).

### Source

Specifies the content or location of some resource.

It may be either inline or external, matching the following examples:

```json
{
	"type": "inline",
	"text": "<h1>Example</h1>"
}
```

```json
{
	"type": "external",
	"src": "./index.html"
}
```

### Resources (`resources`)

This is an array of resources.

A resource is an object containing a `path`, as well as a [`source`](#source).

The two properties `inline` and `external` are shorthand properties for setting the `source`. Exactly one of the three should exist.

### Template (`template`)

This is a [source](#source), dictating the resource-less content of the output HTML. Resources will be injected here.

Defining this will **override** other markup properties.

### Attributes Record

An object where the keys are the HTML attribute names. The values may be string, number, or boolean.

### Node

Any of:

- A string, representing a text node;
- An object with `"type": "comment"` and a string `data` property, representing a comment node;
- An object with a `namespace` (optional), `tagName`, [`attributes`](#attributes-record) (optional), and `childNodes` (array of nodes, optional).

### Markup (`title`, `base`, `links`, `metas`, `styles`, `noscript`, `html`, and `body`)

Note: `template` **overrides** all of these properties.

`title` is a string, which will be placed in the HTML `<title>` element. (Required)

`base` is an [attributes record](#attributes-record), which will be passed to the HTML `<base>` element.

`links` is an array of [attributes records](#attributes-record), which will be used to create an HTML `<link>` elements.

`metas` is an array of [attributes records](#attributes-record), which will be used to create an HTML `<meta>` elements.

`styles` is an array of [attributes records](#attributes-record), [`source`](#source), and the two shorthand `inline` and `external`, which will be used to create an HTML `<style>` elements.

`noscript` is an object containing `links`, `metas`, and `styles`, which will be inserted inside an HTML `<noscript>` element inside the `<head>`.

`html` is an object containing [`attributes`](#attributes-record), which will be passed to the HTML `<html>` element.

`body` is an object containing [`attributes`](#attributes-record) and `childNodes` (array of [nodes](#node)), which will be used to create an HTML `<body>` element.
