# App Launcher

This app will show a menu containing every other app.

## Usage

Simply instantiate the App Launcher.

```html
<wikiki-ui src="/ui/app-launcher/init.js"></wikiki-ui>
```

## Registering an app

You should place apps under `/ui`. Each app should define a `.manifest.json` resource describing its displayable name and the entry point.

File `/ui/<app_name>/.manifest.json` should be a JSON object containing:

- `name` (string): The display name
- `main` (string, defaults to `index.html`): The entry point, relative to `/ui/<app_name>`.
