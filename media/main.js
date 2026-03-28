// Webview script — receives rendered HTML from the extension host,
// injects it into the DOM, and renders Mermaid diagrams.

import mermaid from 'mermaid';

// Initialize mermaid with theme-aware settings
function initMermaid() {
  const isDark = document.body.classList.contains('vscode-dark') ||
    document.body.classList.contains('vscode-high-contrast');

  const darkThemeVariables = {
    primaryColor: '#1e1e1e',     // Dark node background
    primaryTextColor: '#d4d4d4', // Light gray text for nodes
    primaryBorderColor: '#4d4d4d',// Subtle border
    lineColor: '#6e7681',        // Lines
    secondaryColor: '#2d2d2d',   // Secondary elements
    tertiaryColor: '#252526',    // Tertiary backgrounds
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  };

  const lightThemeVariables = {
    primaryColor: '#ffffff',
    primaryTextColor: '#24292f',
    primaryBorderColor: '#d0d7de',
    lineColor: '#afb8c1',
    secondaryColor: '#f6f8fa',
    tertiaryColor: '#f3f4f6',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
  };

  mermaid.initialize({
    startOnLoad: false,
    theme: isDark ? 'dark' : 'default',
    themeVariables: isDark ? darkThemeVariables : lightThemeVariables,
    securityLevel: 'loose',
    flowchart: { useMaxWidth: false, htmlLabels: true },
    sequence: { useMaxWidth: false },
    gantt: { useMaxWidth: false },
  });
}

initMermaid();

const contentEl = document.getElementById('content');
const fileNameEl = document.getElementById('file-name');

let renderCounter = 0;

async function renderMermaidBlocks() {
  const blocks = document.querySelectorAll('.mermaid-block');

  for (const block of blocks) {
    const definition = block.getAttribute('data-mermaid') || block.textContent || '';
    if (!definition.trim()) continue;

    const id = `mermaid-svg-${renderCounter++}`;

    try {
      const { svg } = await mermaid.render(id, definition.trim());
      block.innerHTML = svg;
      block.classList.add('mermaid-rendered');
      
      // Inject Toolbar Toolbar
      const toolbar = document.createElement('div');
      toolbar.className = 'mermaid-toolbar';
      toolbar.innerHTML = `
        <button class="mermaid-btn mermaid-expand" title="Zoom diagram">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor"><path d="M2 2h4v1.5H3.5V7H2V2zm12 0h-4v1.5h2.5V7H14V2zM2 14h4v-1.5H3.5V9H2v5zm12 0h-4v-1.5h2.5V9H14v5z"/></svg>
        </button>
        <div class="mermaid-toolbar-divider"></div>
        <button class="mermaid-btn mermaid-copy" title="Copy to clipboard">Copy</button>
        <button class="mermaid-btn mermaid-png" title="Download PNG">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" style="margin-right:4px"><path d="M2 2v12h12V2H2zm1.5 1.5h9v9h-9v-9z M5.5 5A1.5 1.5 0 1 0 5.5 8 1.5 1.5 0 0 0 5.5 5z M4 11l2.5-3.5 1.5 1.5L10 6l2 5H4z"/></svg>
          PNG
        </button>
        <button class="mermaid-btn mermaid-svg" title="Download SVG">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" style="margin-right:4px"><path d="M8 0L0 5v6l8 5 8-5V5L8 0zm6.5 10.4L8 14.5l-6.5-4.1V5.6L8 1.5l6.5 4.1v4.8z"/></svg>
          SVG
        </button>
      `;
      block.appendChild(toolbar);

      // Attach event listeners for toolbar
      const svgElement = block.querySelector('svg');
      if (svgElement) {
        toolbar.querySelector('.mermaid-copy').addEventListener('click', () => copyMermaidImage(svgElement));
        toolbar.querySelector('.mermaid-png').addEventListener('click', () => downloadMermaidImage(svgElement, 'png', `diagram-${id}.png`));
        toolbar.querySelector('.mermaid-svg').addEventListener('click', () => downloadMermaidImage(svgElement, 'svg', `diagram-${id}.svg`));
        toolbar.querySelector('.mermaid-expand').addEventListener('click', () => zoomMermaid(svgElement));
      }

    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      block.innerHTML =
        `<div class="mermaid-error">` +
        `<span class="mermaid-error-title">⚠ Mermaid Diagram Error</span>` +
        `<pre class="mermaid-error-detail">${errorMsg}</pre>` +
        `<pre class="mermaid-error-source">${definition}</pre>` +
        `</div>`;
      const stale = document.getElementById(id);
      if (stale) stale.remove();
    }
  }
}

// ---- Mermaid Actions implementation ----

async function getSvgBlob(svgElement) {
  const clone = svgElement.cloneNode(true);
  const bbox = svgElement.getBoundingClientRect();
  clone.setAttribute('width', bbox.width);
  clone.setAttribute('height', bbox.height);
  if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  
  const svgData = new XMLSerializer().serializeToString(clone);
  return new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
}

async function getPngBlob(svgElement) {
  return new Promise(async (resolve, reject) => {
    const svgBlob = await getSvgBlob(svgElement);
    const url = URL.createObjectURL(svgBlob);
    
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const bbox = svgElement.getBoundingClientRect();
      const scale = 2; // high res
      canvas.width = bbox.width * scale;
      canvas.height = Math.max(bbox.height * scale, 1);
      const ctx = canvas.getContext('2d');
      ctx.scale(scale, scale);
      
      const isDark = document.body.classList.contains('vscode-dark');
      ctx.fillStyle = isDark ? '#1e1e1e' : '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      ctx.drawImage(img, 0, 0, bbox.width, bbox.height);
      URL.revokeObjectURL(url);
      
      canvas.toBlob((blob) => resolve(blob), 'image/png');
    };
    img.onerror = reject;
    img.src = url;
  });
}

async function downloadMermaidImage(svgElement, type, filename) {
  try {
    const blob = type === 'png' ? await getPngBlob(svgElement) : await getSvgBlob(svgElement);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch(e) {
    console.error(`Failed to download ${type}:`, e);
  }
}

async function copyMermaidImage(svgElement) {
  try {
    const blob = await getPngBlob(svgElement);
    await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
  } catch(e) {
    console.error('Failed to copy diagram image', e);
  }
}

function zoomMermaid(svgElement) {
  const clone = svgElement.cloneNode(true);
  // remove constrained max-width so it can zoom freely in the overlay
  clone.style.maxWidth = 'none';
  clone.style.height = 'auto';

  // Create overlay if it doesn't exist
  let overlay = document.getElementById('mermaid-zoom-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = 'mermaid-zoom-overlay';
    overlay.className = 'mermaid-fullscreen';
    
    // Clicking outside the content closes the overlay
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        overlay.classList.remove('active');
        setTimeout(() => overlay.innerHTML = '', 200); // clear on close
      }
    });

    document.body.appendChild(overlay);
  }

  overlay.innerHTML = `
    <div class="mermaid-fullscreen-content">
      <button class="mermaid-fullscreen-close" title="Close">×</button>
      <div class="mermaid-zoom-container"></div>
    </div>
  `;
  
  overlay.querySelector('.mermaid-zoom-container').appendChild(clone);
  overlay.querySelector('.mermaid-fullscreen-close').addEventListener('click', () => {
    overlay.classList.remove('active');
  });

  // Small delay for transition
  setTimeout(() => overlay.classList.add('active'), 10);
}

// Listen for messages from the extension host
window.addEventListener('message', async (event) => {
  const message = event.data;

  if (message.type === 'update') {
    if (contentEl) {
      contentEl.innerHTML = message.html;
      await renderMermaidBlocks();
    }
    if (fileNameEl && message.fileName) {
      fileNameEl.textContent = message.fileName;
    }
  }
});

// Re-initialize mermaid when VS Code theme changes
const observer = new MutationObserver(() => {
  initMermaid();
  renderMermaidBlocks();
});

observer.observe(document.body, {
  attributes: true,
  attributeFilter: ['class'],
});

// Handle code block copy button clicks
document.addEventListener('click', async (e) => {
  const target = e.target;
  if (target && target instanceof HTMLElement && target.matches('.copy-button')) {
    const codeEncoded = target.getAttribute('data-code');
    if (!codeEncoded) return;
    
    try {
      const textToCopy = decodeURIComponent(codeEncoded);
      await navigator.clipboard.writeText(textToCopy);
      
      const originalText = target.textContent;
      target.textContent = 'Copied!';
      target.classList.add('copied');
      
      setTimeout(() => {
        target.textContent = originalText;
        target.classList.remove('copied');
      }, 2000);
    } catch (err) {
      console.error('Failed to copy text', err);
    }
  }
});
