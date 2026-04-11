const uiFont =
	"system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif";

const monospaceFont =
	"'JetBrains Mono', 'Fira Code', 'Ubuntu Mono', 'Noto Mono', 'Liberation Mono', 'FreeMono', 'Courier New', Courier, monospace";

exports.boot = () => {
	console.log(
		"%cHello, World!\n%cThis message is coming from %c%s%c.",
		`font-family: ${uiFont}; font-size: 32px; color: #3b99c8;`,
		`font-family: ${uiFont}; font-size: 16px;`,
		`font-family: ${monospaceFont}; font-size: 16px; color: #37b344;`,
		JSON.stringify(__filename),
		`font-family: ${uiFont}; font-size: 16px;`,
	);

	console.trace();

	const elem = document.createElement("div");
	elem.style.fontFamily = uiFont;
	elem.append("Hello, World! Have a look at the JavaScript console.");
	document.body.append(elem);
};
