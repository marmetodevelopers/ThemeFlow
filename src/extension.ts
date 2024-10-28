import * as vscode from 'vscode';
import { exec } from 'child_process';
import * as fs from 'fs';
import * as path from 'path';

// Function to execute Shopify CLI command in terminal
async function executeCommand(command: string) {
	const terminal = vscode.window.createTerminal(`Shopify Command`);
	terminal.sendText(command);
	terminal.show();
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

	const selectedStore = await vscode.window.showQuickPick([
		...storeURLs,
		'Enter new store URL...'
	], { placeHolder: 'Select a Shopify store or enter a new one' });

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

export async function activate(context: vscode.ExtensionContext) {
	console.log('Activating Shopify Live Server Extension');

	if (!isShopifyThemeDirectory()) {
		vscode.window.showErrorMessage('This does not appear to be a Shopify theme directory. Please open a valid theme directory.');
		return;
	}

	// Define and register commands with store URL prompt
	let runDev = vscode.commands.registerCommand('shopify-live-server.runDev', async () => {
		const storeURL = await getStoreURL(context);
		if (storeURL) {
			executeCommand(`shopify theme dev -s ${storeURL}`);
		}
	});

	let runDevSync = vscode.commands.registerCommand('shopify-live-server.runDevSync', async () => {
		const storeURL = await getStoreURL(context);
		if (storeURL) {
			executeCommand(`shopify theme dev --theme-editor-sync -s ${storeURL}`);
		}
	});

	let pushTheme = vscode.commands.registerCommand('shopify-live-server.pushTheme', async () => {
		const storeURL = await getStoreURL(context);
		if (storeURL) {
			executeCommand(`shopify theme push -s ${storeURL}`);
		}
	});

	let pullTheme = vscode.commands.registerCommand('shopify-live-server.pullTheme', async () => {
		const storeURL = await getStoreURL(context);
		if (storeURL) {
			executeCommand(`shopify theme pull -s ${storeURL}`);
		}
	});

	let pullThemeJSON = vscode.commands.registerCommand('shopify-live-server.pullThemeJSON', async () => {
		const storeURL = await getStoreURL(context);
		if (storeURL) {
			executeCommand(`shopify theme pull -d -o *.json -s ${storeURL}`);
		}
	});

	let shareTheme = vscode.commands.registerCommand('shopify-live-server.shareTheme', async () => {
		const storeURL = await getStoreURL(context);
		if (storeURL) {
			executeCommand(`shopify theme share -s ${storeURL}`);
		}
	});

	// Create status bar items with icons for each command
	const devButton = createStatusBarItem("$(play) Dev", "shopify-live-server.runDev", "Start Shopify Dev Server");
	const syncButton = createStatusBarItem("$(sync) Dev Sync", "shopify-live-server.runDevSync", "Start Dev Server with 2-Way Sync");
	const pushButton = createStatusBarItem("$(cloud-upload) Push", "shopify-live-server.pushTheme", "Push Shopify Theme");
	const pullButton = createStatusBarItem("$(cloud-download) Pull", "shopify-live-server.pullTheme", "Pull Shopify Theme");
	const pullJsonButton = createStatusBarItem("$(file-code) Pull JSON", "shopify-live-server.pullThemeJSON", "Pull JSON Files Only");
	const shareButton = createStatusBarItem("$(link-external) Share", "shopify-live-server.shareTheme", "Share Theme Preview");

	// Register commands and status bar items
	context.subscriptions.push(runDev, runDevSync, pushTheme, pullTheme, pullThemeJSON, shareTheme, devButton, syncButton, pushButton, pullButton, pullJsonButton, shareButton);
}

export function deactivate() { }
