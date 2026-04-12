# Wikiki

Runtime environment in a single HTML file.

## Introduction

Wikiki introduces the concept of ‘resources’: HTML script elements which reside in a virtual file system.

By marking these script elements as data containers, Wikiki can store arbitrary textual data in them. These data include configuration, state, and scripts.

Wikiki can run certain resources if their kind (extension) has an associated runner. For example, Wikiki can run JavaScript resources via the runner at `/run/js.ujs`, as long as the resources’ paths end in `.js`.

Wikiki is not limited in how it gets to run resources. Runners may do anything necessary to get the resources to run. (But do consider that the runners and whatever gets to run would eventually end up bundled in one HTML file, which can grow too large.)

Scripts can depend on each other too. The JavaScript runner implements a subset of Common.js, so scripts can `require` other scripts, even those which are not of the same kind. The common interface is JavaScript values.

All resources fit inside a single HTML file. This usually means that you would use Wikiki by opening it from your file system (`file://`), and then save any changes by overwriting the same file. Wikiki has a package to handle saving via <kbd><kbd>Ctrl</kbd>+<kbd>S</kbd></kbd> for this purpose.

But ultimately, how you use Wikiki depends entirely on your use case. On its own, Wikiki is too generic and modular to enforce any particular way of use.

## Demos

A list of demos is available at [`demos/README.md`](demos/README.md).

## Getting Started

While the ‘Demos’ section above contain some example Wikiki files, you will need to understand how Wikiki works in order to take full advantage of it.

Wikiki is split into many packages. Every package implements a small part of Wikiki, and a template package (e.g., demo) will ultimately wrangle them into a usable Wikiki file.

1. [`tools/README.md`](tools/README.md) describes how to create and maintain Wikiki packages, whether library, app, or template.
2. [`libs/README.md`](libs/README.md) describes the core and pre-built libraries which can be used when designing a Wikiki template.
3. [`apps/README.md`](apps/README.md) describes the pre-built apps which serve mostly as examples, since they tend to be rather bare-bones.
