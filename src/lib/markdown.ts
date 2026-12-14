// Минимальный рендерер Markdown → HTML для страниц из БД.
// Сначала экранирует весь HTML (защита от XSS), затем размечает:
// заголовки ##, списки - и 1., таблицы |a|b|, **жирный**, *курсив*, [ссылки](url), абзацы.

function escapeHtml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function inline(s: string) {
  return s
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.+?)\*/g, "<em>$1</em>")
    // Только относительные ссылки и http(s) — javascript: и прочее не пропускаем
    .replace(/\[([^\]]+)\]\(((?:\/|https?:\/\/)[^)\s]*)\)/g, '<a href="$2">$1</a>');
}

export function markdownToHtml(md: string, linkPrefix = ""): string {
  const lines = escapeHtml(md).split(/\r?\n/);
  const out: string[] = [];
  let list: "ul" | "ol" | null = null;
  let table: string[][] | null = null;

  const closeList = () => { if (list) { out.push(`</${list}>`); list = null; } };
  const closeTable = () => {
    if (!table) return;
    const [head, ...body] = table;
    out.push(`<div class="table-wrap"><table><thead><tr>${head.map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`);
    table = null;
  };

  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("|")) {
      closeList();
      const cells = line.replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      if (cells.every((c) => /^-+$/.test(c))) continue; // строка-разделитель |---|
      (table ??= []).push(cells);
      continue;
    }
    closeTable();
    const heading = /^(#{1,4})\s+(.*)$/.exec(line);
    const ul = /^[-*]\s+(.*)$/.exec(line);
    const ol = /^\d+\.\s+(.*)$/.exec(line);
    if (heading) {
      closeList();
      const lvl = Math.max(2, heading[1].length);
      // Необязательный якорь в конце заголовка: «## Cookie {#cookie}»
      const anchor = /\s*\{#([a-z0-9-]+)\}$/.exec(heading[2]);
      const text = anchor ? heading[2].slice(0, anchor.index) : heading[2];
      out.push(`<h${lvl}${anchor ? ` id="${anchor[1]}" class="scroll-mt-24"` : ""}>${inline(text)}</h${lvl}>`);
    }
    else if (ul || ol) {
      const kind = ul ? "ul" : "ol";
      if (list !== kind) { closeList(); out.push(`<${kind}>`); list = kind; }
      out.push(`<li>${inline((ul ?? ol)![1])}</li>`);
    } else if (!line) closeList();
    else { closeList(); out.push(`<p>${inline(line)}</p>`); }
  }
  closeList();
  closeTable();
  // Внутренние ссылки вида /delivery или /privacy-policy#cookie → /ru/page/…
  return out.join("\n").replace(/href="\/(?!\w{2}\/)([a-z-]+(?:#[a-z0-9-]+)?)"/g, `href="${linkPrefix}/$1"`);
}
