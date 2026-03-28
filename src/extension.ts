import * as vscode from 'vscode';
import { MarkdownPreviewPanel } from './MarkdownPreviewPanel';

export function activate(context: vscode.ExtensionContext) {
  // Register the preview command
  const previewCommand = vscode.commands.registerCommand(
    'markdown-viewer.preview',
    () => {
      const editor = vscode.window.activeTextEditor;
      if (editor && editor.document.languageId === 'markdown') {
        MarkdownPreviewPanel.createOrShow(context, editor.document);
      } else {
        vscode.window.showInformationMessage(
          'Open a Markdown file first to preview it.'
        );
      }
    }
  );

  context.subscriptions.push(previewCommand);

  // Live update: when the active Markdown file changes content
  const onDocChange = vscode.workspace.onDidChangeTextDocument((e) => {
    if (
      e.document.languageId === 'markdown' &&
      MarkdownPreviewPanel.currentPanel
    ) {
      MarkdownPreviewPanel.currentPanel.update(e.document);
    }
  });

  // When the user switches to a different Markdown file
  const onEditorChange = vscode.window.onDidChangeActiveTextEditor(
    (editor) => {
      if (
        editor &&
        editor.document.languageId === 'markdown' &&
        MarkdownPreviewPanel.currentPanel
      ) {
        MarkdownPreviewPanel.currentPanel.update(editor.document);
      }
    }
  );

  context.subscriptions.push(onDocChange, onEditorChange);
}

export function deactivate() {}
