import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { exec } from 'child_process';

let devTerminal: vscode.Terminal | null = null;
let devSyncTerminal: vscode.Terminal | null = null;
let isCLIInstalled = false;

// Check if Shopify CLI is installed
function checkShopifyCLIInstalled(): Promise<boolean> {
	return new Promise((resolve) => {
		exec('shopify version', (error) => {
			resolve(!error);
		});
	});
}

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
			prompt: 'Enter Shopify store URL (e.g., yourstore.myshopify.com) or store name',
			placeHolder: 'yourstore.myshopify.com or yourstore'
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

// Function to create a status bar item with an icon and optional text
function createStatusBarItem(icon: string, command: string, tooltip: string, showText: boolean, color?: string): vscode.StatusBarItem {
	const item = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
	item.text = showText ? `${icon} ${tooltip}` : icon;
	item.command = command;
	item.tooltip = tooltip;
	item.show();
	item.color = color;
	return item;
}

// Function to handle starting/stopping the Dev server
async function toggleDevServer(context: vscode.ExtensionContext, button: vscode.StatusBarItem, isSync = false) {
	if (!isCLIInstalled) {
		const installAction = "Install Shopify CLI";
		vscode.window.showErrorMessage(
			"Shopify CLI is not installed. Please install it to use this feature.",
			installAction
		).then(selection => {
			if (selection === installAction) {
				vscode.env.openExternal(vscode.Uri.parse("https://shopify.dev/docs/api/shopify-cli#installation"));
			}
		});
		return;
	}

	const terminalRef = isSync ? devSyncTerminal : devTerminal;
	const command = isSync ? "shopify theme dev --theme-editor-sync" : "shopify theme dev";
	const iconRunning = isSync ? "$(circle-filled) Dev Sync Running" : "$(circle-filled) Dev Running";
	const iconDefault = isSync ? "$(sync) Dev Sync" : "$(play) Dev";

	if (isSync && devTerminal) {
		devTerminal.dispose();
		devTerminal = null;
	} else if (!isSync && devSyncTerminal) {
		devSyncTerminal.dispose();
		devSyncTerminal = null;
	}

	if (terminalRef) {
		terminalRef.dispose();
		button.text = iconDefault;
		button.color = 'lightgreen';
		if (isSync) { devSyncTerminal = null; } else { devTerminal = null; }
	} else {
		const storeURL = await getStoreURL(context);
		if (storeURL) {
			const newTerminal = vscode.window.createTerminal(`Shopify ${isSync ? "Dev Sync" : "Dev"}`);
			newTerminal.sendText(`${command} -s ${storeURL}`);
			newTerminal.show();
			button.text = iconRunning;
			button.color = "green";
			if (isSync) { devSyncTerminal = newTerminal; } else { devTerminal = newTerminal; }

			vscode.window.onDidCloseTerminal((closedTerminal) => {
				if (closedTerminal === newTerminal) {
					button.text = iconDefault;
					button.color = 'lightgreen';
					if (isSync) { devSyncTerminal = null; } else { devTerminal = null; }
				}
			});
		}
	}
}

// Function to initialize status bar items based on the display mode setting
function initializeStatusBarItems(context: vscode.ExtensionContext) {
	const config = vscode.workspace.getConfiguration('shopify-themeflow');
	const iconDisplayMode = config.get<string>('iconDisplayMode', 'collapsed');
	const showText = iconDisplayMode === 'expanded';

	const devButton = createStatusBarItem("$(play) Dev", "themeflow.runDev", "Start Shopify Dev Server", false, 'lightgreen');
	const syncButton = createStatusBarItem("$(sync) Dev Sync", "themeflow.runDevSync", "Start Dev Server with 2-Way Sync", false, 'lightgreen');

	const pushButton = createStatusBarItem("$(cloud-upload)", "themeflow.pushTheme", "Push Theme", showText, "lightgreen");
	const pullButton = createStatusBarItem("$(cloud-download)", "themeflow.pullTheme", "Pull Theme", showText, "lightgreen");
	const pullJsonButton = createStatusBarItem("$(file-code)", "themeflow.pullThemeJSON", "Pull JSON", showText, "lightgreen");
	const shareButton = createStatusBarItem("$(link-external)", "themeflow.shareTheme", "Share Theme", showText, "lightgreen");

	context.subscriptions.push(devButton, syncButton, pushButton, pullButton, pullJsonButton, shareButton);

	context.subscriptions.push(
		vscode.commands.registerCommand('themeflow.runDev', () => toggleDevServer(context, devButton)),
		vscode.commands.registerCommand('themeflow.runDevSync', () => toggleDevServer(context, syncButton, true)),
		vscode.commands.registerCommand('themeflow.pushTheme', async () => {
			const storeURL = await getStoreURL(context);
			if (storeURL) {
				const terminal = vscode.window.createTerminal(`Shopify Push`);
				terminal.sendText(`shopify theme push -s ${storeURL}`);
				terminal.show();
			}
		}),
		vscode.commands.registerCommand('themeflow.pullTheme', async () => {
			const storeURL = await getStoreURL(context);
			if (storeURL) {
				const terminal = vscode.window.createTerminal(`Shopify Pull`);
				terminal.sendText(`shopify theme pull -s ${storeURL}`);
				terminal.show();
			}
		}),
		vscode.commands.registerCommand('themeflow.pullThemeJSON', async () => {
			const storeURL = await getStoreURL(context);
			if (storeURL) {
				const terminal = vscode.window.createTerminal(`Shopify Pull JSON`);
				terminal.sendText(`shopify theme pull --only templates/*.json -s ${storeURL}`);
				terminal.show();
			}
		}),
		vscode.commands.registerCommand('themeflow.shareTheme', async () => {
			const storeURL = await getStoreURL(context);
			if (storeURL) {
				const terminal = vscode.window.createTerminal(`Shopify Share`);
				terminal.sendText(`shopify theme share -s ${storeURL}`);
				terminal.show();
			}
		})
	);
}

export async function activate(context: vscode.ExtensionContext) {
	console.log('Activating ThemeFlow Extension');

	isCLIInstalled = await checkShopifyCLIInstalled();

	if (!isCLIInstalled) {
		const installAction = "Install Shopify CLI";
		vscode.window.showErrorMessage(
			"Shopify CLI is not installed. Please install it to use this extension.",
			installAction
		).then(selection => {
			if (selection === installAction) {
				vscode.env.openExternal(vscode.Uri.parse("https://shopify.dev/docs/api/shopify-cli#installation"));
			}
		});
		return;
	}

	if (!isShopifyThemeDirectory()) {
		vscode.window.showErrorMessage('This does not appear to be a Shopify theme directory. Please open a valid theme directory.');
		return;
	}

	initializeStatusBarItems(context);
}

export function deactivate() { }
