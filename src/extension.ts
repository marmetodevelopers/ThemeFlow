import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';

// Variables to track running state and terminal for Dev and Dev Sync servers
let devTerminal: vscode.Terminal | null = null;
let devSyncTerminal: vscode.Terminal | null = null;

// Function to check if the current workspace is a Shopify theme directory
function isShopifyThemeDirectory(): boolean {
	const requiredFolders = ['assets', 'config', 'layout', 'locales', 'sections', 'snippets', 'templates'];
	const workspaceFolders = vscode.workspace.workspaceFolders;
	if (workspaceFolders) {
		const workspacePath = workspaceFolders[0].uri.fsPath;
		return requiredFolders.every(folder => fs.existsSync(path.join(workspacePath, folder)));
	}
	return false;
}

// Function to prompt for store URL or select from recent history
async function getStoreURL(context: vscode.ExtensionContext): Promise<string | undefined> {
	const storeURLs: string[] = context.globalState.get('recentStoreURLs', []);
	const selectedStore = await vscode.window.showQuickPick(
		[...storeURLs, 'Enter new store URL...'],
		{ placeHolder: 'Select a Shopify store or enter a new one' }
	);

	if (selectedStore === 'Enter new store URL...') {
		const inputStore = await vscode.window.showInputBox({
			prompt: 'Enter Shopify store URL (e.g., mystore.myshopify.com)',
			placeHolder: 'mystore.myshopify.com'
		});
		if (inputStore) {
			if (!storeURLs.includes(inputStore)) {
				storeURLs.unshift(inputStore);
				context.globalState.update('recentStoreURLs', storeURLs.slice(0, 5));
			}
			return inputStore;
		}
	} else {
		return selectedStore;
	}
}

// Function to create a status bar item with an icon
function createStatusBarItem(icon: string, command: string, tooltip: string): vscode.StatusBarItem {
	const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
	item.text = icon;
	item.command = command;
	item.tooltip = tooltip;
	item.show();
	return item;
}

// Function to handle starting/stopping the Dev server
async function toggleDevServer(context: vscode.ExtensionContext, button: vscode.StatusBarItem, isSync = false) {
	const terminalRef = isSync ? devSyncTerminal : devTerminal;
	const command = isSync ? "shopify theme dev --theme-editor-sync" : "shopify theme dev";
	const iconRunning = isSync ? "$(circle-filled) Dev Sync Running" : "$(circle-filled) Dev Running";
	const iconDefault = isSync ? "$(sync) Dev Sync" : "$(play) Dev";

	// Ensure mutual exclusivity
	if (isSync && devTerminal) {
		devTerminal.dispose();
		devTerminal = null;
	} else if (!isSync && devSyncTerminal) {
		devSyncTerminal.dispose();
		devSyncTerminal = null;
	}

	if (terminalRef) {
		// If terminal is already running, dispose of it to stop
		terminalRef.dispose();
		button.text = iconDefault;
		button.color = undefined;
		if (isSync) { devSyncTerminal = null; } else { devTerminal = null; }
	} else {
		// Prompt for store URL and run the command
		const storeURL = await getStoreURL(context);
		if (storeURL) {
			const newTerminal = vscode.window.createTerminal(`Shopify ${isSync ? "Dev Sync" : "Dev"}`);
			newTerminal.sendText(`${command} -s ${storeURL}`);
			newTerminal.show();
			button.text = iconRunning;
			button.color = "green";
			if (isSync) { devSyncTerminal = newTerminal; } else { devTerminal = newTerminal; }

			// Listen for terminal close events to reset button state when closed
			vscode.window.onDidCloseTerminal((closedTerminal) => {
				if (closedTerminal === newTerminal) {
					button.text = iconDefault;
					button.color = undefined;
					if (isSync) { devSyncTerminal = null; } else { devTerminal = null; }
				}
			});
		}
	}
}

export async function activate(context: vscode.ExtensionContext) {
	console.log('Activating ThemeFlow Extension');

	if (!isShopifyThemeDirectory()) {
		vscode.window.showErrorMessage('This does not appear to be a Shopify theme directory. Please open a valid theme directory.');
		return;
	}

	// Status bar items for Dev, Dev Sync, and other commands
	const devButton = createStatusBarItem("$(play) Dev", "shopify-live-server.runDev", "Start Shopify Dev Server");
	const syncButton = createStatusBarItem("$(sync) Dev Sync", "shopify-live-server.runDevSync", "Start Dev Server with 2-Way Sync");
	const pushButton = createStatusBarItem("$(cloud-upload) Push", "shopify-live-server.pushTheme", "Push Shopify Theme");
	const pullButton = createStatusBarItem("$(cloud-download) Pull", "shopify-live-server.pullTheme", "Pull Shopify Theme");
	const pullJsonButton = createStatusBarItem("$(file-code) Pull JSON", "shopify-live-server.pullThemeJSON", "Pull JSON Files Only");
	const shareButton = createStatusBarItem("$(link-external) Share", "shopify-live-server.shareTheme", "Share Theme Preview");

	// Register Dev and Dev Sync commands with mutual exclusivity and toggle functionality
	let runDev = vscode.commands.registerCommand('shopify-live-server.runDev', () => toggleDevServer(context, devButton));
	let runDevSync = vscode.commands.registerCommand('shopify-live-server.runDevSync', () => toggleDevServer(context, syncButton, true));

	// Register other Shopify theme commands
	let pushTheme = vscode.commands.registerCommand('shopify-live-server.pushTheme', async () => {
		const storeURL = await getStoreURL(context);
		if (storeURL) {
			const terminal = vscode.window.createTerminal(`Shopify Push`);
			terminal.sendText(`shopify theme push -s ${storeURL}`);
			terminal.show();
		}
	});

	let pullTheme = vscode.commands.registerCommand('shopify-live-server.pullTheme', async () => {
		const storeURL = await getStoreURL(context);
		if (storeURL) {
			const terminal = vscode.window.createTerminal(`Shopify Pull`);
			terminal.sendText(`shopify theme pull -s ${storeURL}`);
			terminal.show();
		}
	});

	let pullThemeJSON = vscode.commands.registerCommand('shopify-live-server.pullThemeJSON', async () => {
		const storeURL = await getStoreURL(context);
		if (storeURL) {
			const terminal = vscode.window.createTerminal(`Shopify Pull JSON`);
			terminal.sendText(`shopify theme pull --only templates/*.json -s ${storeURL}`);
			terminal.show();
		}
	});

	let shareTheme = vscode.commands.registerCommand('shopify-live-server.shareTheme', async () => {
		const storeURL = await getStoreURL(context);
		if (storeURL) {
			const terminal = vscode.window.createTerminal(`Shopify Share`);
			terminal.sendText(`shopify theme share -s ${storeURL}`);
			terminal.show();
		}
	});

	// Register commands and status bar items
	context.subscriptions.push(runDev, runDevSync, pushTheme, pullTheme, pullThemeJSON, shareTheme, devButton, syncButton, pushButton, pullButton, pullJsonButton, shareButton);
}

export function deactivate() { }
