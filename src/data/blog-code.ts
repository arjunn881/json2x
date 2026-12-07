/**
 * Helpers for blog article bodies. `code()` escapes the source and wraps it in the
 * same copy-button block the hand-written articles use; `BT` is a literal backtick
 * for Go struct tags inside String.raw templates.
 */
export const BT = '`';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function code(lang: string, src: string): string {
  return `<div class="code-block-wrap"><div class="code-block-header"><span class="code-lang">${lang}</span><button class="code-copy-btn" onclick="navigator.clipboard.writeText(this.parentElement.nextElementSibling.innerText);this.innerText='Copied!';setTimeout(()=>this.innerText='Copy',2000)">Copy</button></div><pre><code class="language-${lang}">${esc(src.replace(/^\n+|\s+$/g, ''))}</code></pre></div>`;
}

export function table(head: string[], rows: string[][]): string {
  return `<div class="table-responsive"><table class="docs-table"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows
    .map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`)
    .join('')}</tbody></table></div>`;
}
