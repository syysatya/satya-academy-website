// Lesson text renderer and ChatGPT paste converter for Satya Academy.
// Lesson text is Markdown with maths. Everything is escaped first, so lesson text can never inject HTML.
//   Maths:     $x^2$  \(x^2\)  (inline)   $$...$$  \[...\]  (display, may span lines)
//   Markdown:  # ## ### headings, **bold**, *italic*, `code`, ``` code blocks ```, - / 1. lists (nested by indenting),
//              > quotes, --- rules, | tables |, [links](https://...), ![pictures](/api/images/...)
//   Boxes:     :::key Title  :::example Title  :::tip  :::warning  :::solution  ... each closed by :::
(function () {
  const BOXES = { key: "Key idea", example: "Example", tip: "Tip", warning: "Watch out", note: "Note", definition: "Definition", theorem: "Theorem",
    objectives: "By the end of this lesson, I will be able to", wedo: "We do", yourturn: "Your turn", challenge: "Challenge" }; // last four: interactive sheets (sheet.js)
  const okUrl = (u) => /^(https:\/\/|\/api\/images\/[0-9a-f-]{36}$|\/course-img\/[a-z0-9\/-]+\.(?:svg|webp)$|\/worksheets\/[a-z0-9\/-]+$|\/course-files\/[a-z0-9\/-]+\.(xlsx|csv|pdf|zip|pbix)$)/.test(u);

  function tex(t, display) {
    if (window.katex) {
      try { return katex.renderToString(t, { displayMode: display, throwOnError: false, strict: "ignore", trust: false }); } catch (e) { /* fall through */ }
    }
    return `<span class="tex-pending" data-display="${display ? 1 : 0}">${esc(t)}</span>`;
  }
  // Draws maths left waiting because KaTeX had not loaded yet.
  window.typesetMath = function (el) {
    if (!el) return;
    const run = () => el.querySelectorAll(".tex-pending").forEach((s) => {
      try { s.outerHTML = katex.renderToString(s.textContent, { displayMode: s.dataset.display === "1", throwOnError: false, strict: "ignore" }); } catch (e) { /* keep text */ }
    });
    if (window.katex) run(); else window.addEventListener("load", () => { if (window.katex) run(); }, { once: true });
  };

  // Pull out code and maths so Markdown rules never touch them.
  function protect(src) {
    const keep = [];
    const put = (o) => "\u0000" + (keep.push(o) - 1) + "\u0000";
    let s = String(src || "").replace(/\r\n?/g, "\n");
    s = s.replace(/^```[^\n]*\n([\s\S]*?)\n```[ \t]*$/gm, (m, code) => "\n" + put({ k: "pre", t: code }) + "\n");
    s = s.replace(/`([^`\n]+)`/g, (m, code) => put({ k: "code", t: code }));
    // ChatGPT's copy often doubles the backslash in delimiters: \\( x \\) and \\[ x \\]. Treat them as \( \) and \[ \].
    s = s.replace(/\\\\([()[\]])/g, "\\$1");
    s = s.replace(/\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]/g, (m, a, b) => put({ k: "math", d: true, t: (a ?? b).trim() }));
    s = s.replace(/\\\(([\s\S]+?)\\\)/g, (m, a) => put({ k: "math", d: false, t: a.trim() }));
    s = s.replace(/(^|[^\\$\w])\$(?=\S)([^$\n]*?[^\s\\$])\$(?![\d$])/g, (m, pre, a) => pre + put({ k: "math", d: false, t: a }));
    s = s.replace(/(^|[^\\$\w])\$(\S)\$(?![\d$])/g, (m, pre, a) => pre + put({ k: "math", d: false, t: a }));
    return { s, keep };
  }
  function restore(h, keep) {
    return h.replace(/\u0000(\d+)\u0000/g, (m, i) => {
      const o = keep[Number(i)];
      if (!o) return "";
      if (o.k === "code") return `<code>${esc(o.t)}</code>`;
      if (o.k === "pre") return `<pre><code>${esc(o.t)}</code></pre>`;
      return tex(o.t, o.d);
    });
  }
  function inline(s, keep) {
    let h = esc(s);
    h = h.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, url) => okUrl(url) ? `<img src="${url}" alt="${alt}" loading="lazy" referrerpolicy="no-referrer">` : m);
    h = h.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, url) => okUrl(url) ? `<a href="${url}"${/^\/(worksheets|course-files)\//.test(url) ? ' class="btn"' : ""} target="_blank" rel="noopener noreferrer">${t}</a>` : m);
    h = h.replace(/\*\*(?=\S)(.+?)\*\*/g, "<strong>$1</strong>").replace(/(^|[^\w])__(?=\S)(.+?)__(?!\w)/g, "$1<strong>$2</strong>");
    h = h.replace(/(^|[^*\w])\*(?=[^\s*])(.+?)\*(?!\*)/g, "$1<em>$2</em>").replace(/(^|[^\w])_(?=[^\s_])(.+?)_(?!\w)/g, "$1<em>$2</em>");
    return restore(h, keep);
  }
  // Pictures. ChatGPT pastes web image results as plain links to images.openai.com, each followed by a
  // source link (…?utm_source=chatgpt.com) and, after a group, the carousel's picture count on its own line.
  const isImageUrl = (u) => /^https:\/\/images\.openai\.com\//.test(u) || /^https:\/\/[^\s]+\.(png|jpe?g|gif|webp)(\?[^\s]*)?$/i.test(u);
  function imageLine(l) {
    let m = l.match(/^!\[([^\]]*)\]\((https:\/\/[^)\s]+|\/api\/images\/[0-9a-f-]{36}|\/course-img\/[a-z0-9\/-]+\.(?:svg|webp))\)$/);
    if (m) return { alt: m[1], url: m[2] };
    m = l.match(/^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/);
    return m && isImageUrl(m[2]) ? { alt: m[1], url: m[2] } : null;
  }
  function sourceLine(l) {
    const m = l.match(/^\[([^\]]+)\]\((https:\/\/[^)\s]+)\)$/);
    return m && /[?&]utm_source=chatgpt\.com/.test(m[2]) ? { text: m[1], url: m[2].replace(/([?&])utm_source=chatgpt\.com&?/, "$1").replace(/[?&]$/, "") } : null;
  }
  function gallery(figs, keep) {
    const plain = (t) => t.replace(/\u0000\d+\u0000/g, "");
    return `<div class="gallery g${Math.min(figs.length, 3)}">${figs.map((f) => `<figure><img src="${esc(f.url)}" alt="${esc(plain(f.alt))}" loading="lazy" referrerpolicy="no-referrer">
      <figcaption>${inline(f.alt, keep)}${f.src ? ` <span class="src">· <a href="${esc(f.src.url)}" target="_blank" rel="noopener noreferrer">${esc(f.src.text)}</a></span>` : ""}</figcaption></figure>`).join("")}</div>`;
  }
  // A picture that can't load (for example an expired ChatGPT link) is replaced by its caption.
  document.addEventListener("error", (e) => {
    const img = e.target;
    if (!img || img.tagName !== "IMG" || !img.closest(".md")) return;
    const fig = img.closest("figure");
    if (fig) fig.classList.add("broken");
    else { const sp = document.createElement("span"); sp.className = "imgbroken"; sp.textContent = "Picture unavailable" + (img.alt ? ": " + img.alt : ""); img.replaceWith(sp); }
  }, true);
  // An embedded worksheet reports its height, so the lesson page has one scrollbar.
  window.addEventListener("message", (e) => {
    const h = e.origin === location.origin && e.data && Number(e.data.saSheetHeight);
    if (h > 0) document.querySelectorAll("iframe.sheetframe").forEach((f) => { if (f.contentWindow === e.source) f.style.height = Math.min(h, 40000) + "px"; });
  });
  const isDisplayAlone = (line, keep) => { const m = line.match(/^\u0000(\d+)\u0000$/); return m && keep[Number(m[1])] && (keep[Number(m[1])].k === "pre" || keep[Number(m[1])].d); };

  window.lessonHtml = function (src) {
    const { s, keep } = protect(src);
    const lines = s.split("\n"), out = [], stack = [];
    let para = [], list = null;
    const flushPara = () => { if (para.length) { out.push(`<p>${inline(para.join(" "), keep)}</p>`); para = []; } };
    const renderLevel = (lv) => `<${lv.tag}${lv.start > 1 ? ` start="${lv.start}"` : ""}>${lv.items.map((it) => `<li>${inline(it.text, keep)}${it.sub ? renderLevel(it.sub) : ""}</li>`).join("")}</${lv.tag}>`;
    const flushList = () => { if (list) { out.push(renderLevel(list)); list = null; } };
    const deepest = (lv) => { const last = lv.items[lv.items.length - 1]; return last && last.sub ? deepest(last.sub) : lv; };
    const flush = () => { flushPara(); flushList(); };
    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i], line = raw.trim();
      let m;
      if ((m = line.match(/^:::\s*(\w+)\s*(.*)$/))) {
        flush(); const kind = m[1].toLowerCase(), title = m[2];
        if (kind === "solution" || kind === "hint" || kind === "answer") { out.push(`<details class="solution"><summary>${title ? inline(title, keep) : { solution: "Show solution", hint: "Show hint", answer: "Show answer" }[kind]}</summary>`); stack.push("</details>"); }
        else { const k = BOXES[kind] ? kind : "key"; out.push(`<div class="box ${k}"><p class="boxtitle">${BOXES[k]}${title ? ": " + inline(title, keep) : ""}</p>`); stack.push("</div>"); }
        continue;
      }
      if (line === ":::") { flush(); if (stack.length) out.push(stack.pop()); continue; }
      if (!line) { flushPara(); if (list && !/^\s+\S/.test(lines[i + 1] || "") && !/^\s*([-*+]|\d+[.)])\s/.test(lines[i + 1] || "")) flushList(); continue; }
      if ((m = line.match(/^\[([^\]]+)\]\((\/worksheets\/[a-z0-9\/-]+)\)$/))) { // one of our interactive worksheets, alone on its line: shown inside the lesson
        flush(); out.push(`<iframe class="sheetframe" src="${m[2]}?embed=1" title="${esc(m[1])}"></iframe>`); continue;
      }
      if (imageLine(line)) {
        flush(); const figs = []; let j = i;
        while (j < lines.length) {
          const L = lines[j].trim(), im = L && imageLine(L), sl = L && figs.length && !figs[figs.length - 1].src && sourceLine(L);
          if (!L) { j++; continue; }
          if (im) { figs.push(Object.assign(im, { src: null })); j++; continue; }
          if (sl) { figs[figs.length - 1].src = sl; j++; continue; }
          if (/^\d{1,3}$/.test(L) && Number(L) >= figs.length) { j++; continue; } // ChatGPT carousel count
          break;
        }
        i = j - 1; out.push(gallery(figs, keep)); continue;
      }
      if (isDisplayAlone(line, keep)) { flush(); out.push(`<div class="mathblock">${restore(line, keep)}</div>`); continue; }
      if ((m = line.match(/^(#{1,6})\s+(.*?)\s*#*$/))) { flush(); const n = Math.min(6, m[1].length + 1); out.push(`<h${n}>${inline(m[2], keep)}</h${n}>`); continue; }
      if (/^(\*\s*){3,}$|^(-\s*){3,}$|^(_\s*){3,}$/.test(line)) { flush(); out.push("<hr>"); continue; }
      if (line.startsWith(">")) {
        flush(); const q = [];
        while (i < lines.length && lines[i].trim().startsWith(">")) { q.push(lines[i].trim().replace(/^>\s?/, "")); i++; }
        i--; out.push(`<blockquote>${inline(q.join(" "), keep)}</blockquote>`); continue;
      }
      if (line.startsWith("|") && /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?$/.test((lines[i + 1] || "").trim())) {
        flush();
        const cells = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
        const head = cells(line), align = cells(lines[i + 1]).map((c) => c.startsWith(":") && c.endsWith(":") ? "center" : c.endsWith(":") ? "right" : "");
        i += 2; const rows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) { rows.push(cells(lines[i])); i++; }
        i--;
        const td = (tag, c, j) => `<${tag}${align[j] ? ` style="text-align:${align[j]}"` : ""}>${inline(c, keep)}</${tag}>`;
        out.push(`<div class="tablewrap"><table><thead><tr>${head.map((c, j) => td("th", c, j)).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${head.map((_, j) => td("td", r[j] || "", j)).join("")}</tr>`).join("")}</tbody></table></div>`);
        continue;
      }
      if ((m = raw.match(/^(\s*)([-*+]|(\d+)[.)])\s+(.*)$/))) {
        flushPara();
        const indent = m[1].replace(/\t/g, "    ").length, tag = m[3] ? "ol" : "ul", start = m[3] ? Number(m[3]) : 1;
        if (!list) list = { tag, start, items: [], indent };
        let lv = list;
        // Indented by 2+ spaces more than a level: it belongs inside that level's last item.
        while (lv.items.length && indent >= lv.indent + 2) {
          const last = lv.items[lv.items.length - 1];
          if (!last.sub) last.sub = { tag, start, items: [], indent };
          lv = last.sub;
        }
        lv.items.push({ text: m[4], sub: null });
        continue;
      }
      if (list && /^\s+\S/.test(raw)) { const lv = deepest(list); lv.items[lv.items.length - 1].text += " " + line; continue; }
      flushList(); para.push(line);
    }
    flush(); while (stack.length) out.push(stack.pop());
    return `<div class="md">${out.join("\n")}</div>`;
  };
  // One line of text (answer choices): maths and bold/italic only.
  window.inlineHtml = function (src) { const { s, keep } = protect(src); return `<span class="md">${inline(s.replace(/\n+/g, " "), keep)}</span>`; };

  // ---------- Paste from ChatGPT (or any web page) ----------
  // Copying rendered maths puts KaTeX/MathML in the clipboard. We read the original TeX back out of it.
  function texOf(el) {
    const a = el.querySelector('annotation[encoding="application/x-tex"]');
    return a ? a.textContent.trim() : (el.getAttribute && el.getAttribute("alttext")) || el.textContent.trim();
  }
  function md(node, ctx) {
    if (node.nodeType === 3) return node.textContent.replace(/\s+/g, " ");
    if (node.nodeType !== 1) return "";
    const el = node, tag = el.tagName.toLowerCase(), cls = el.className && el.className.baseVal === undefined ? String(el.className) : "";
    const kids = () => [...el.childNodes].map((n) => md(n, ctx)).join("");
    if (/\bkatex-display\b/.test(cls)) return `\n\n$$${texOf(el)}$$\n\n`;
    if (/\bkatex\b/.test(cls)) return `$${texOf(el)}$`;
    if (tag === "math") return el.getAttribute("display") === "block" ? `\n\n$$${texOf(el)}$$\n\n` : `$${texOf(el)}$`;
    if (/^(script|style|button|svg|noscript)$/.test(tag)) return "";
    if (/^h[1-6]$/.test(tag)) return `\n\n${"#".repeat(Math.min(Number(tag[1]), 4))} ${kids().trim()}\n\n`;
    if (tag === "p" || tag === "div" || tag === "section" || tag === "article") { const t = kids(); return t.trim() ? `\n\n${t.trim()}\n\n` : ""; }
    if (tag === "br") return "\n";
    if (tag === "hr") return "\n\n---\n\n";
    if (tag === "strong" || tag === "b") { const t = kids().trim(); return t ? `**${t}**` : ""; }
    if (tag === "em" || tag === "i") { const t = kids().trim(); return t ? `*${t}*` : ""; }
    if (tag === "code" && !ctx.pre) return "`" + el.textContent + "`";
    if (tag === "pre") return "\n\n```\n" + el.textContent.replace(/\n$/, "") + "\n```\n\n";
    if (tag === "a") { const h = el.getAttribute("href") || "", t = kids().trim(); return /^https:\/\//.test(h) && t ? `[${t}](${h})` : t; }
    if (tag === "img") { const s = el.getAttribute("src") || ""; return okUrl(s) ? `![${el.getAttribute("alt") || ""}](${s})` : ""; }
    if (tag === "blockquote") return "\n\n" + kids().trim().split("\n").map((l) => "> " + l).join("\n") + "\n\n";
    if (tag === "ul" || tag === "ol") {
      const pad = "   ".repeat(ctx.depth || 0); let n = Number(el.getAttribute("start") || 1);
      const items = [...el.children].filter((c) => c.tagName.toLowerCase() === "li").map((li) => {
        const inner = md(li, Object.assign({}, ctx, { depth: (ctx.depth || 0) + 1 })).trim().replace(/\n{2,}/g, "\n");
        const [first, ...rest] = inner.split("\n");
        return `${pad}${tag === "ol" ? n++ + "." : "-"} ${first}${rest.length ? "\n" + rest.map((r) => /^\s*([-*]|\d+\.)\s/.test(r) ? r : pad + "   " + r).join("\n") : ""}`;
      });
      return `\n\n${items.join("\n")}\n\n`;
    }
    if (tag === "li") return kids();
    if (tag === "table") {
      const rows = [...el.querySelectorAll("tr")].map((tr) => [...tr.children].map((c) => md(c, ctx).replace(/\s*\n+\s*/g, " ").replace(/\|/g, "\\|").trim()));
      if (!rows.length) return "";
      const w = Math.max(...rows.map((r) => r.length)), line = (r) => "| " + Array.from({ length: w }, (_, j) => r[j] || "").join(" | ") + " |";
      return `\n\n${line(rows[0])}\n|${" --- |".repeat(w)}\n${rows.slice(1).map(line).join("\n")}\n\n`;
    }
    return kids();
  }
  // Returns Markdown for pasted HTML, or null when the plain text should be used as it is.
  window.pastedMarkdown = function (html, plain) {
    if (!html) return null;
    const rich = /class="[^"]*katex|<math[\s>]/.test(html);
    const structured = /<(h[1-6]|li|table|strong|b|em|blockquote)[\s>]/i.test(html);
    const plainIsMarkdown = /(^|\n)\s*(#{1,6}\s|[-*]\s|\d+\.\s|\|)|\\\(|\\\[|\$/.test(plain || "");
    if (!rich && (!structured || plainIsMarkdown)) return null;
    const doc = new DOMParser().parseFromString(html, "text/html");
    return md(doc.body, { depth: 0 }).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
  };
})();
