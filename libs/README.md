# Libraries

This directory consists of every package which implement fundamental or other programmatically intractable features. Unlike apps, libraries do not introduce a user experience.

The `core` package should always be embedded for the resulting HTML file to be considered a Wikiki file.

- [Core](core/README.md): Resource management core library,
- [Runner Dispatch](run/README.md): Central interface to run resources of any kind,
- [JavaScript Runner](run-js/README.md): Allows running JavaScript resources via a Common.js-subset module system,
- [HTML Runner](run-html/README.md): Allows parsing HTML resources into a `DocumentFragment` (no sanitization),
- [CSS Runner](run-css/README.md): Allows parsing CSS resources into a `HTMLStyleElement`,
- [JSON Runner](run-json/README.md): Allows parsing JSON resources,
- [Hooks](hooks/README.md): Define resources to be automatically run after certain lifecycle events,
- [Save](save/README.md): Open a prompt to save the current state of Wikiki into an HTML file, via <kbd><kbd>Ctrl</kbd>+<kbd>S</kbd></kbd>, or programmatically,
- [UI](ui/README.md): Minimal, Wikiki-compatible UI library.
