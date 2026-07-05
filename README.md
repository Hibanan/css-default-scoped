# CSS Default Scoped

A SillyTavern extension that makes the default CSS behavior for new characters "Scoped to Creator's Notes only" — eliminating the popup prompt on every character switch.

## Motivation

SillyTavern's character CSS system shows a popup asking whether CSS should apply globally or be scoped to creator's notes. If you almost always want scoped, this extension removes the friction by pre-setting the preference before the popup fires.

## Features

- **Sets the default** to "Scoped (Creator's Notes only)" for every character that hasn't explicitly chosen.
- **Safe for existing characters** — never overrides an explicit preference.
- **No configuration needed** — just install and enable in the Extensions panel.

## Installation

### Via SillyTavern's built-in extension indexer (recommended)

1. Open SillyTavern.
2. Go to **Extensions → Install Extension**.
3. Search for "CSS Default Scoped".
4. Click **Install**.

### Manual

1. Clone or download this repo into `SillyTavern/public/extensions/third-party/css-default-scoped/`.
2. Restart SillyTavern.
3. Enable the extension in the extension panel.


## Technical Details

The extension hooks into `CHAT_CHANGED` using `eventSource.makeFirst()` to run *before* SillyTavern's own `checkForCreatorNotesStyles` handler. It sets the `AllowGlobalStyles-{avatarId}` key in `AccountStorage` to `false` only when no explicit preference exists, so existing choices are never overwritten.

## License

AGPL-3.0