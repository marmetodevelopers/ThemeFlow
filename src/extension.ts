import * as vscode from 'vscode';


// export function activate(context: vscode.ExtensionContext) {

// 	// Command for running the Shopify dev server
// 	let runDev = vscode.commands.registerCommand('shopify-live-server.runDev', () => {
// 		vscode.window.showInformationMessage('Running Shopify Theme Dev Server...');
// 		// Execute the Shopify CLI command to run the development server
// 		const terminal = vscode.window.createTerminal(`Shopify Theme Dev`);
// 		terminal.sendText('shopify theme dev');
// 		terminal.show();
// 	});

// 	// Command for pushing the Shopify theme
// 	let pushTheme = vscode.commands.registerCommand('shopify-live-server.pushTheme', () => {
// 		vscode.window.showInformationMessage('Pushing Shopify Theme...');
// 		// Execute the Shopify CLI command to push the theme
// 		const terminal = vscode.window.createTerminal(`Shopify Theme Push`);
// 		terminal.sendText('shopify theme push');
// 		terminal.show();
// 	});

// 	// Create StatusBarItem for "Run Dev Server"
// 	let devButton = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
// 	devButton.text = "$(play) Shopify Dev";
// 	devButton.command = "shopify-live-server.runDev";
// 	devButton.show();

// 	// Create StatusBarItem for "Push Theme"
// 	let pushButton = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Left, 100);
// 	pushButton.text = "$(cloud-upload) Push Theme";
// 	pushButton.command = "shopify-live-server.pushTheme";
// 	pushButton.show();

// 	// Register the buttons and commands
// 	context.subscriptions.push(runDev);
// 	context.subscriptions.push(pushTheme);
// 	context.subscriptions.push(devButton);
// 	context.subscriptions.push(pushButton);
// } 

export function activate(context: vscode.ExtensionContext) {
	// Command for running the Shopify dev server
	let runDev = vscode.commands.registerCommand('shopify-live-server.runDev', () => {
		vscode.window.showInformationMessage('Running Shopify Theme Dev Server...');
		const terminal = vscode.window.createTerminal(`Shopify Theme Dev`);
		terminal.sendText('shopify theme dev');
		terminal.show();
	});

	// Command for pushing the Shopify theme
	let pushTheme = vscode.commands.registerCommand('shopify-live-server.pushTheme', () => {
		vscode.window.showInformationMessage('Pushing Shopify Theme...');
		const terminal = vscode.window.createTerminal(`Shopify Theme Push`);
		terminal.sendText('shopify theme push');
		terminal.show();
	});

	// Register the commands
	context.subscriptions.push(runDev);
	context.subscriptions.push(pushTheme);
}



// This method is called when your extension is deactivated
export function deactivate() { }
