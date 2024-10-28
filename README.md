# Shopify Live Server

A VS Code extension to streamline Shopify theme development by integrating Shopify CLI commands directly within the editor. This extension provides quick commands for common Shopify theme tasks with visual indicators for running states, making theme development faster and easier.

## Features

### 1. Shopify Theme Directory Validation

- **Automatic Validation**: The extension checks if the opened workspace is a Shopify theme directory. It requires specific folders like `assets`, `config`, `layout`, `locales`, `sections`, `snippets`, and `templates` to be present.
- **Error Notification**: If the directory does not match the expected structure, the extension will show an error message and will not activate.

### 2. Store URL Prompt and Recent Store URL History

- **Store URL Prompt**: The extension prompts for a Shopify store URL when a command (like Dev or Push) is run for the first time in each session.
- **Recent URL History**: Recent URLs are stored and presented as selectable options in future prompts, allowing for quick switching between different Shopify stores. The last five URLs are retained.

### 3. Shopify CLI Commands in Status Bar

Each command is represented as a button in the bottom status bar, providing quick access to common Shopify theme development tasks:

- **Run Dev Server** (`shopify theme dev`): Starts the development server for the specified Shopify store.
- **Run Dev Server with Sync** (`shopify theme dev --theme-editor-sync`): Starts the server with two-way editor sync.
- **Push Theme** (`shopify theme push`): Pushes the current theme to the specified store.
- **Pull Theme** (`shopify theme pull`): Pulls the theme from the specified store.
- **Pull JSON Files Only** (`shopify theme pull -d -o *.json`): Pulls only JSON files.
- **Share Theme** (`shopify theme share`): Generates a shareable preview URL for the theme.

### 4. Running State Indicator for Dev Server

- **Single Instance Enforcement**: If the Dev server is already running, clicking the Dev button again will show a message saying, "Shopify Dev Server is already running."
- **Running State Indicator**: While the Dev server is active, the status bar button for Dev shows a green circle icon (`$(circle-filled) Dev Running`) and changes back to the default icon (`$(play) Dev`) once the server stops.
- **Automatic Reset**: When the Dev server terminal is closed, the button's state resets to indicate the server is no longer running.

## Usage

1. **Open a Shopify Theme Directory**: Ensure the directory has the expected Shopify theme structure.
2. **Click Status Bar Buttons**: Use the buttons in the status bar to run commands. The first time you run a command, you’ll be prompted to enter a store URL. Recent URLs are available in the prompt for quick selection.
3. **Run Dev Server**: The Dev button will display a green indicator while the server is active. Close the terminal to stop the server and reset the indicator.

## Installation

1. Clone or download the extension code.
2. Install dependencies and build:
   ```bash
   npm install
   npm run compile
   ```
