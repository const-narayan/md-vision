import * as vscode from 'vscode';
import { marked, Tokens } from 'marked';
import markedAlert from 'marked-alert';
import markedKatex from 'marked-katex-extension';
import markedFootnote from 'marked-footnote';
import { gfmHeadingId } from 'marked-gfm-heading-id';
import hljs from 'highlight.js';
import * as path from 'path';
import * as yaml from 'js-yaml';

// Plugins integration
marked.use(markedAlert());
marked.use(markedKatex({ throwOnError: false, output: 'htmlAndMathml' }));
marked.use(markedFootnote());
marked.use(gfmHeadingId());

// Custom renderer for code and images
const customRenderer = {
  // Marked v15 renderer methods take token objects
  code({ text, lang }: Tokens.Code): string {
    // Mermaid blocks: output as div for client-side rendering
    if (lang === 'mermaid') {
      const escapedMermaid = text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
      return `<div class="mermaid-block" data-mermaid="${escapedMermaid}">${escapedMermaid}</div>`;
    }

    // Syntax-highlighted code blocks
    let highlighted: string;
    if (lang && hljs.getLanguage(lang)) {
      highlighted = hljs.highlight(text, { language: lang, ignoreIllegals: true }).value;
    } else {
      highlighted = hljs.highlightAuto(text).value;
    }

    const encodedCode = encodeURIComponent(text);
    const copyBtn = `<button class="copy-button" title="Copy code" data-code="${encodedCode}">Copy</button>`;
    const langLabel = lang ? `<span class="code-lang-label">${lang}</span>` : '';
    
    return `<div class="code-block-wrapper">${langLabel}${copyBtn}<pre><code class="hljs${lang ? ` language-${lang}` : ''}">${highlighted}</code></pre></div>`;
  }
};
marked.use({ renderer: customRenderer });

// Custom inline extensions for ==highlight==, ~sub~, and ^sup^
const highlightExtension = {
  name: 'highlight',
  level: 'inline' as const,
  start(src: string) { return src.match(/==/)?.index; },
  tokenizer(src: string) {
    const match = /^==([^=]+)==/.exec(src);
    if (match) return { type: 'highlight', raw: match[0], text: match[1] };
    return undefined;
  },
  renderer(token: any) { return `<mark>${token.text}</mark>`; }
};

const subExtension = {
  name: 'sub',
  level: 'inline' as const,
  start(src: string) { return src.match(/~/)?.index; },
  tokenizer(src: string) {
    const match = /^~([^~]+)~/.exec(src);
    if (match) return { type: 'sub', raw: match[0], text: match[1] };
    return undefined;
  },
  renderer(token: any) { return `<sub>${token.text}</sub>`; }
};

const supExtension = {
  name: 'sup',
  level: 'inline' as const,
  start(src: string) { return src.match(/\^/)?.index; },
  tokenizer(src: string) {
    const match = /^\^([^\^]+)\^/.exec(src);
    if (match) return { type: 'sup', raw: match[0], text: match[1] };
    return undefined;
  },
  renderer(token: any) { return `<sup>${token.text}</sup>`; }
};

marked.use({ extensions: [highlightExtension, subExtension, supExtension] });

export class MarkdownPreviewPanel {
  public static currentPanel: MarkdownPreviewPanel | undefined;
  private static readonly viewType = 'markdownViewer.preview';

  private readonly _panel: vscode.WebviewPanel;
  private readonly _extensionUri: vscode.Uri;
  private _disposables: vscode.Disposable[] = [];

  public static createOrShow(
    context: vscode.ExtensionContext,
    document: vscode.TextDocument
  ) {
    const column = vscode.ViewColumn.Beside;

    if (MarkdownPreviewPanel.currentPanel) {
      MarkdownPreviewPanel.currentPanel._panel.reveal(column);
      MarkdownPreviewPanel.currentPanel.update(document);
      return;
    }

    const panel = vscode.window.createWebviewPanel(
      MarkdownPreviewPanel.viewType,
      'Markdown Preview',
      column,
      {
        enableScripts: true,
        localResourceRoots: [
          vscode.Uri.joinPath(context.extensionUri, 'media'),
          vscode.Uri.joinPath(context.extensionUri, 'dist'),
        ],
        retainContextWhenHidden: true,
      }
    );

    MarkdownPreviewPanel.currentPanel = new MarkdownPreviewPanel(
      panel,
      context.extensionUri,
      document
    );
  }

  private constructor(
    panel: vscode.WebviewPanel,
    extensionUri: vscode.Uri,
    document: vscode.TextDocument
  ) {
    this._panel = panel;
    this._extensionUri = extensionUri;

    this._panel.webview.html = this._getHtmlForWebview();
    this.update(document);

    this._panel.onDidDispose(() => this.dispose(), null, this._disposables);
  }

  public update(document: vscode.TextDocument) {
    const markdownText = document.getText();
    const fileName = document.fileName.split('/').pop() || document.fileName;
    const documentUri = document.uri;
    const webview = this._panel.webview;

    let textToParse = markdownText;
    let frontmatterHtml = '';

    // Extract YAML frontmatter
    const yamlMatch = /^---\n([\s\S]*?)\n---/.exec(textToParse);
    if (yamlMatch) {
      try {
        yaml.load(yamlMatch[1]); // validate
        const formatted = hljs.highlight(yamlMatch[1], { language: 'yaml', ignoreIllegals: true }).value;
        const encodedCode = encodeURIComponent(yamlMatch[1]);
        const copyBtn = `<button class="copy-button" title="Copy metadata" data-code="${encodedCode}">Copy</button>`;
        frontmatterHtml = `<details class="frontmatter-details">
          <summary>YAML Frontmatter</summary>
          <div class="code-block-wrapper">
            <span class="code-lang-label">yaml</span>
            ${copyBtn}
            <pre><code class="hljs language-yaml">${formatted}</code></pre>
          </div>
        </details>`;
        textToParse = textToParse.substring(yamlMatch[0].length);
      } catch (e) {
        // invalid yaml, skip
      }
    }

    // Parse markdown
    let parsedHtml = marked.parse(textToParse) as string;

    // Resolve local image paths
    parsedHtml = parsedHtml.replace(/<img([^>]*)src="([^"]+)"([^>]*)>/g, (match, before, src, after) => {
      let finalSrc = src;
      if (src && !src.startsWith('http') && !src.startsWith('data:') && !src.startsWith('#')) {
        const folderUri = vscode.Uri.joinPath(documentUri, '..');
        const fileUri = vscode.Uri.joinPath(folderUri, src);
        finalSrc = webview.asWebviewUri(fileUri).toString();
      }
      return `<img${before}src="${finalSrc}"${after}>`;
    });

    const html = frontmatterHtml + parsedHtml;

    this._panel.webview.postMessage({
      type: 'update',
      html,
      fileName,
    });
  }

  private _getHtmlForWebview(): string {
    const webview = this._panel.webview;

    const styleUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, 'media', 'main.css')
    );
    const scriptUri = webview.asWebviewUri(
      vscode.Uri.joinPath(this._extensionUri, 'dist', 'webview.js')
    );

    const nonce = getNonce();

    return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="Content-Security-Policy" content="
      default-src 'none';
      style-src ${webview.cspSource} 'unsafe-inline' https://cdn.jsdelivr.net;
      script-src 'nonce-${nonce}';
      img-src ${webview.cspSource} https: data:;
      font-src ${webview.cspSource} https://cdn.jsdelivr.net;
    ">
    <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.9/dist/katex.min.css">
    <link href="${styleUri}" rel="stylesheet">
    <title>Markdown Preview</title>
</head>
<body>
    <div id="toolbar">
      <span id="file-name"></span>
    </div>
    <div id="preview-container">
      <div id="content"></div>
    </div>
    <script nonce="${nonce}" src="${scriptUri}"></script>
</body>
</html>`;
  }

  public dispose() {
    MarkdownPreviewPanel.currentPanel = undefined;
    this._panel.dispose();
    while (this._disposables.length) {
      const d = this._disposables.pop();
      if (d) {
        d.dispose();
      }
    }
  }
}

function getNonce() {
  let text = '';
  const possible =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  for (let i = 0; i < 32; i++) {
    text += possible.charAt(Math.floor(Math.random() * possible.length));
  }
  return text;
}
