// Interactive sheets (Cuemath-style learn sheets) for the class board.
// A sheet is a Markdown file (*.md) written in the lesson format (see markdown.js) plus a few sheet rules:
//   First lines (optional):  title: 1.1 Change in Tandem     course: AP Precalculus     unit: Unit 1
//   :::objectives ... :::    "By the end of this lesson, I will be able to" box
//   :::wedo 1a ... :::       teacher-led block (blue), with writing space under it
//   :::yourturn 2a ... :::   student block (green), with writing space under it
//   :::challenge ... :::     stretch problem (orange), with writing space under it
//   [space 300]              extra writing space (in pixels, 40-1200) wherever it is written
//   ![graph right](data:image/png;base64,...)  a picture kept inside the file ("right" = beside the text)
//   +++                      start a new page
//   :::solution / :::answer  answers stay in the file for the teacher; they are never drawn on the sheet
// window.renderSheet(text, onStep) -> Promise<{ meta, pages: [{ blob, width, height }] }>, one picture per A4 page (1000 x 1414 board units, drawn at 1.4x).
(function () {
  const W = 1000, H = 1414, PAD = 56, HEAD = 64, FOOT = 40, SPACE = { wedo: 220, yourturn: 260, challenge: 260 };
  const CSS = `
.sh-page{width:${W}px;height:${H}px;box-sizing:border-box;background:#fff;color:#14213d;font:17px/1.55 Inter,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;position:relative;overflow:hidden}
.sh-head{height:${HEAD}px;display:flex;align-items:center;justify-content:space-between;padding:0 ${PAD}px;background:#0b2a55;color:#fff}
.sh-head b{font-size:18px}.sh-head span{font-size:14px;opacity:.85}
.sh-body{padding:22px ${PAD}px 0}
.sh-foot{position:absolute;left:0;right:0;bottom:0;height:${FOOT}px;display:flex;align-items:center;justify-content:space-between;padding:0 ${PAD}px;font-size:12px;color:#6b7a90;border-top:1px solid #e3e8f0}
.sh-body h1{font-size:30px;margin:6px 0 14px;color:#0b2a55}.sh-body h2{font-size:23px;margin:16px 0 8px;color:#0b2a55}.sh-body h3{font-size:19px;margin:12px 0 6px}
.sh-body p{margin:0 0 10px}.sh-body ul,.sh-body ol{margin:0 0 10px;padding-left:26px}
.sh-body table{border-collapse:collapse;margin:6px 0 12px}.sh-body td,.sh-body th{border:1px solid #9aa8bd;padding:6px 14px;color:#14213d}.sh-body th{font-weight:700;background:#e9eef6;color:#0b2a55}.sh-body th .katex{font-weight:700}
.sh-body img{max-width:100%}
.sh-body .box{margin:0 0 18px;padding:14px 18px;border-radius:14px;border:1px solid #d7deea;background:#f6f8fc}
.sh-body .box>:last-child{margin-bottom:0}
.sh-body .boxtitle{display:inline-block;margin:0 0 8px;padding:2px 12px;border-radius:999px;font-weight:700;font-size:13px;letter-spacing:.04em;text-transform:uppercase;background:#e3e8f0;color:#0b2a55}
.sh-body .box.objectives{background:#e7f4ff;border-color:#9fd3ff}.sh-body .box.objectives .boxtitle{background:none;padding:0;text-transform:none;letter-spacing:0;font-size:20px}
.sh-body .box.wedo{background:#e6f4ff;border-color:#9fd3ff}.sh-body .box.wedo .boxtitle{background:#bfe3ff;color:#0b3d6e}
.sh-body .box.yourturn{background:#e8f8ef;border-color:#9ee0b9}.sh-body .box.yourturn .boxtitle{background:#bdeccf;color:#0f5a32}
.sh-body .box.challenge{background:#fff3e6;border-color:#ffc99a}.sh-body .box.challenge .boxtitle{background:#ffdcb8;color:#8a3d00}
.sh-body .write{border:1.5px dashed #b9c6d8;border-radius:10px;margin-top:10px;background:#fff}
.sh-body .gap{height:1px}
.sh-body img.pic{display:block;max-width:100%;max-height:420px;margin:6px auto}.sh-body img.pic.right{float:right;width:38%;margin:0 0 8px 18px}
.sh-body .box::after{content:"";display:block;clear:both}
.sh-body .picside{display:flex;gap:18px;align-items:flex-start;margin-bottom:8px}.sh-body .picside .picleft{flex:1;min-width:0}.sh-body .picside img.pic{flex:0 0 36%;width:36%;max-height:300px;object-fit:contain;margin:0}.sh-body p.picrow{margin:0}
.sh-body details{display:none}
.sh-title{display:flex;align-items:center;gap:20px;margin:0 0 18px;padding:0 0 18px;border-bottom:2px solid #0b2a55}
.sh-title .lg{width:88px;height:88px;box-sizing:border-box;padding:15px 13px;border-radius:16px;background:#0b2a55;flex:none}.sh-title .lg img{display:block;width:62px;height:57px}
.sh-title .tt{flex:1;min-width:0}.sh-body .sh-title h1{margin:0;font-size:27px;line-height:1.25}.sh-title .sub{font-size:15px;color:#4a5a73;margin:2px 0 14px}
.sh-title .who{display:flex;gap:18px;font-weight:600;font-size:15px}.sh-title .who span{display:flex;gap:8px;flex:1;align-items:flex-end}.sh-title .who span:first-child{flex:2.4}.sh-title .who i{flex:1;border-bottom:1.5px solid #14213d;height:22px}
.sh-body h2.sh-key{margin:4px 0 14px;font-size:25px}
.sh-body .ansrow{display:grid;grid-template-columns:1fr 1fr;gap:0 28px;border-bottom:1px solid #e3e8f0}
.sh-body .ans{display:flex;gap:12px;padding:9px 0;min-width:0}.sh-body .ans>b{color:#0b2a55;flex:none;min-width:38px}.sh-body .ans>div{flex:1;min-width:0}.sh-body .ans p{margin:0 0 4px}`;
  const HW_NOTE = "AI-generated, expert-reviewed. If you still find any errors, please let us know."; // foot of every homework page
  const ESC = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  let style;

  function load(src, ok) { return ok() ? Promise.resolve() : new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("Could not load " + src)); document.head.appendChild(s); }); }
  async function libs() {
    if (typeof window.esc !== "function") window.esc = ESC; // markdown.js uses the site-wide esc() from app.js
    await load("/markdown.js", () => window.lessonHtml);
    await load("https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.js", () => window.katex);
    if (!document.querySelector('link[href*="katex.min.css"]')) { const l = document.createElement("link"); l.rel = "stylesheet"; l.href = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css"; l.crossOrigin = "anonymous"; document.head.appendChild(l); }
    await load("https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js", () => window.html2canvas);
  }

  // Homework sheets are the ones titled "... · Homework" (or "· Homework 2"). They get a title block with the logo and
  // Name / Grade / Date lines, "Question 5" labels instead of "Your turn: 5", and (opts.answers) an answer key at the end.
  const HW = /\s*[·•|:–—-]\s*(homework(?:\s+(?:sheet\s+)?\d+)?)\s*$/i, isHomework = (t) => HW.test(t);
  function titleBlock(meta) {
    const m = meta.title.match(HW), d = document.createElement("div"); d.className = "sh-title";
    d.innerHTML = `<div class="lg"><img src="/logo.webp" alt=""></div><div class="tt"><h1>${ESC(m ? meta.title.replace(HW, "") : meta.title)}</h1><div class="sub">${ESC(["Satya Academy", m ? m[1] : "Homework"].join(" · "))}</div>
      <div class="who"><span>Name <i></i></span><span>Grade <i></i></span><span>Date <i></i></span></div></div>`;
    return d;
  }
  // The label already shows the question number, so "436." at the start of a line inside block 436 is dropped.
  function dropNumbers(md) {
    let n = "";
    return md.split("\n").map((l) => { const o = l.match(/^\s*:::\s*(?:yourturn|wedo|challenge)\s+(\d+)/i); if (o) { n = o[1]; return l; }
      if (/^\s*:::/.test(l)) { n = ""; return l; }
      const s = l.match(/^\s*(\*\*)?(\d+)[.)](\*\*)?\s+(?=\S)/); return n && s && s[2] === n && !!s[1] === !!s[3] ? l.slice(s[0].length) : l; }).join("\n");
  }
  // :::answer blocks, each with the label of the question before it.
  function answersOf(md) {
    const out = []; let label = "", cur = null;
    for (const l of md.split("\n")) { const m = l.match(/^\s*:::\s*(\w+)\s*(.*)$/);
      if (cur) { if (l.trim() === ":::") { if (cur.text.join("").trim()) out.push({ label: cur.label, md: cur.text.join("\n") }); cur = null; } else cur.text.push(l); }
      else if (m && /^answer$/i.test(m[1])) cur = { label, text: [] };
      else if (m && /^(yourturn|wedo|challenge)$/i.test(m[1])) label = m[2].trim(); }
    if (cur && cur.text.join("").trim()) out.push({ label: cur.label, md: cur.text.join("\n") });
    return out;
  }
  function answerRows(answers) {
    const cells = answers.map((a) => { const c = document.createElement("div"), b = document.createElement("b"), d = document.createElement("div"); c.className = "ans"; b.textContent = a.label ? a.label + (/\d$/.test(a.label) ? "." : "") : "•";
      const n = a.label.match(/^\d+$/); blocksOf(n ? a.md.replace(new RegExp("^\\s*(\\*\\*)?" + n[0] + "[.)]\\1\\s+"), "").replace(/^\s*\*\*\s+/, "") : a.md).forEach((x) => d.appendChild(x)); c.append(b, d); return c; });
    const h = document.createElement("h2"); h.className = "sh-key"; h.textContent = "Answer key"; const rows = [h];
    for (let i = 0; i < cells.length; i += 2) { const r = document.createElement("div"); r.className = "ansrow"; r.append(...cells.slice(i, i + 2)); rows.push(r); }
    return rows;
  }

  // Header lines (title:, course:, unit:) then pages split on +++ lines.
  function parse(text) {
    const lines = String(text || "").replace(/\r\n?/g, "\n").split("\n"), meta = {};
    while (lines.length && /^\s*(title|course|unit)\s*:/i.test(lines[0])) {
      const l = lines.shift(), re = /(title|course|unit)\s*:\s*(.*?)(?=\s+(?:title|course|unit)\s*:|$)/gi; let m; // one per line, or all on one line
      while ((m = re.exec(l))) { const k = m[1].toLowerCase(), v = m[2].trim(); if (k === "title") meta.homework = isHomework(v); meta[k] = v.slice(0, 80); }
    }
    const pages = [[]];
    for (const l of lines) { if (l.trim() === "+++") pages.push([]); else pages[pages.length - 1].push(l); }
    if (!meta.title) { const h = lines.find((l) => /^#\s+/.test(l)); meta.title = h ? h.replace(/^#\s+/, "").slice(0, 80) : "Sheet"; }
    return { meta, pages: pages.map((p) => p.join("\n")).filter((p) => p.trim()) };
  }

  function blocksOf(md) {
    // Pictures embedded in the file: ![alt](data:image/...;base64,...). Alt "right" puts the picture beside the text.
    const pics = [];
    md = md.replace(/!\[([^\]\n]{0,80})\]\((data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+)\)/g, (m, alt, src) => `§§PIC${pics.push({ alt, src }) - 1}§§`);
    const box = document.createElement("div");
    box.innerHTML = window.lessonHtml(md.replace(/^\s*\[space\s+(\d{2,4})\]\s*$/gim, (m, n) => `\n§§SPACE${Math.max(40, Math.min(1200, +n))}§§\n`));
    box.querySelectorAll("p").forEach((p) => { const m = p.textContent.trim().match(/^§§SPACE(\d+)§§$/); if (m) { const d = document.createElement("div"); d.className = "write"; d.style.height = m[1] + "px"; p.replaceWith(d); } });
    box.querySelectorAll("details").forEach((d) => d.remove());
    if (pics.length) { const walk = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), hits = []; while (walk.nextNode()) if (/§§PIC\d+§§/.test(walk.currentNode.nodeValue)) hits.push(walk.currentNode);
      hits.forEach((t) => { const frag = document.createDocumentFragment(); t.nodeValue.split(/(§§PIC\d+§§)/).forEach((part) => { const m = part.match(/^§§PIC(\d+)§§$/);
        if (!m) { if (part) frag.appendChild(document.createTextNode(part)); return; }
        const pic = pics[+m[1]], img = document.createElement("img"); img.src = pic.src; img.alt = pic.alt.replace(/\bright\b/i, "").trim(); img.className = /\bright\b/i.test(pic.alt) ? "pic right" : "pic"; frag.appendChild(img); });
        const par = t.parentNode; par.replaceChild(frag, t); if (par.tagName === "P" && par.textContent.trim() === "") par.classList.add("picrow"); });
      // A "right" picture sits beside the question it belongs to: the text after it (up to the next writing space or next
      // question/part), or if the picture comes after its writing space, the question text just before that space.
      const isWrite = (n) => n.classList.contains("write"), isStart = (n) => /^\s*(\d{1,3}|[a-h])[.)]/i.test(n.textContent);
      box.querySelectorAll("img.pic.right").forEach((img) => {
        if (!img.closest("p.picrow") && img.parentElement && img.parentElement.tagName === "P") { // picture written on the same line as text: give it its own row first
          const pr = document.createElement("p"); pr.className = "picrow"; img.parentElement.before(pr); pr.appendChild(img); }
        const holder = img.closest("p.picrow") || img; if (holder.parentElement && holder.parentElement.classList.contains("picside")) return;
        let group = [], n = holder.nextElementSibling;
        while (n && !isWrite(n) && !(group.length && isStart(n)) && !n.classList.contains("picside")) { group.push(n); n = n.nextElementSibling; }
        if (!group.length) { n = holder.previousElementSibling; while (n && isWrite(n)) n = n.previousElementSibling;
          while (n && !isWrite(n) && !n.classList.contains("boxtitle") && !n.classList.contains("picside")) { group.unshift(n); if (isStart(n)) break; n = n.previousElementSibling; } }
        const row = document.createElement("div"), left = document.createElement("div"); row.className = "picside"; left.className = "picleft";
        if (!group.length) { holder.replaceWith(row); row.append(left, img); img.classList.remove("right"); return; }
        group[0].before(row); group.forEach((k) => left.appendChild(k)); img.classList.remove("right"); row.append(left, img); if (holder !== img) holder.remove();
      }); }
    box.querySelectorAll(".box.wedo,.box.yourturn,.box.challenge").forEach((b) => { if (b.querySelector(".write")) return; const k = ["wedo", "yourturn", "challenge"].find((c) => b.classList.contains(c)); const d = document.createElement("div"); d.className = "write"; d.style.height = SPACE[k] + "px"; b.appendChild(d); });
    if (window.typesetMath) window.typesetMath(box);
    const root = box.children.length === 1 && box.firstElementChild.classList.contains("md") ? box.firstElementChild : box; // lessonHtml wraps everything in <div class="md">
    return [...root.children];
  }

  // Graph pictures: white paper becomes see-through, so a graph blends into the coloured block.
  const clearCache = new Map();
  async function clearWhite(text) {
    const urls = [...new Set(text.match(/data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+/g) || [])];
    for (const u of urls) {
      if (!clearCache.has(u)) {
        try {
          const img = new Image(); img.src = u; await img.decode();
          const cv = document.createElement("canvas"); cv.width = img.naturalWidth; cv.height = img.naturalHeight;
          const cx = cv.getContext("2d"); cx.drawImage(img, 0, 0); const d = cx.getImageData(0, 0, cv.width, cv.height), px = d.data;
          for (let i = 0; i < px.length; i += 4) { const m = Math.min(px[i], px[i + 1], px[i + 2]); if (m > 200) { const a = Math.max(0, Math.min(1, (248 - m) / 48)); px[i + 3] = Math.round(px[i + 3] * a); } }
          cx.putImageData(d, 0, 0); let out = cv.toDataURL("image/webp", 0.96); if (!/^data:image\/webp/.test(out)) out = cv.toDataURL("image/png");
          clearCache.set(u, out);
        } catch (e) { clearCache.set(u, u); }
      }
      text = text.split(u).join(clearCache.get(u));
    }
    return text;
  }

  function pageEl(meta, n, total) {
    const el = document.createElement("div"); el.className = "sh-page";
    el.innerHTML = `<div class="sh-head"><b>${ESC(meta.title)}</b><span>${ESC([meta.course, meta.unit].filter(Boolean).join(" · ") || "Satya Academy")}</span></div><div class="sh-body"></div>
      <div class="sh-foot"><span>Satya Academy · satyaacademy.org</span>${meta.homework ? `<span>${HW_NOTE}</span>` : ""}<span>Page ${n}</span></div>`;
    return el;
  }

  window.renderSheet = async function (text, onStep, opts = {}) { // opts.jpeg: JPEG pictures (for PDFs); opts.answers: homework sheets end with an answer key
    await libs();
    if (!style) { style = document.createElement("style"); style.textContent = CSS; document.head.appendChild(style); }
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    text = await clearWhite(text);
    const { meta, pages } = parse(text);
    if (!pages.length) throw new Error("This sheet is empty.");
    const stage = document.createElement("div"); stage.style.cssText = "position:fixed;left:-20000px;top:0;width:" + W + "px";
    document.body.appendChild(stage);
    try {
      // Lay out each +++ page; blocks that do not fit move on to a new page.
      const groups = [], tall = [], room = H - HEAD - FOOT - 22 - 60; // 60: safety so a box never runs into the footer
      const key = meta.homework && opts.answers ? answersOf(pages.join("\n")) : [];
      for (const md of key.length ? [...pages, null] : pages) { // null: the answer key, on its own page
        const probe = pageEl(meta, 1, 1); probe.style.height = "auto"; stage.appendChild(probe);
        const body = probe.querySelector(".sh-body"), blocks = md === null ? answerRows(key) : blocksOf(meta.homework ? dropNumbers(md) : md);
        if (meta.homework && md !== null) {
          blocks.forEach((b) => { const t = b.querySelector(".boxtitle"), f = t && b.classList.contains("yourturn") && t.firstChild; if (f && f.nodeType === 3) f.nodeValue = f.nodeValue.replace(/^\s*your turn\s*:?\s*/i, "Question "); });
          if (md === pages[0]) { blocks.unshift(titleBlock(meta)); await blocks[0].querySelector("img").decode().catch(() => {}); }
        }
        blocks.forEach((b) => body.appendChild(b));
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        let cur = [], used = 0;
        for (const b of blocks) {
          const cs = getComputedStyle(b), h = b.getBoundingClientRect().height + parseFloat(cs.marginTop) + parseFloat(cs.marginBottom);
          if (h > room + 40) { const t = b.querySelector(".boxtitle"); tall.push(t ? t.textContent.trim() : "A block"); } // taller than a page: it would be cut off
          if (cur.length && used + h > room) { groups.push(cur); cur = []; used = 0; }
          cur.push(b); used += h;
        }
        if (cur.length) groups.push(cur);
        probe.remove();
      }
      const out = [];
      for (let i = 0; i < groups.length; i++) {
        if (onStep) onStep(i + 1, groups.length);
        const el = pageEl(meta, i + 1, groups.length), body = el.querySelector(".sh-body"); groups[i].forEach((x) => body.appendChild(x)); stage.appendChild(el);
        // Final check on the real page: blocks that run into the footer move to the next page.
        const limit = H - FOOT - 8, spill = [];
        while (body.children.length > 1 && body.lastElementChild.getBoundingClientRect().bottom - el.getBoundingClientRect().top > limit) { const x = body.lastElementChild; x.remove(); spill.unshift(x); }
        if (spill.length) { if (groups[i + 1]) groups[i + 1].unshift(...spill); else groups.push(spill); }
        const cv = await window.html2canvas(el, { scale: 2, backgroundColor: "#ffffff", useCORS: true, logging: false, width: W, height: H, windowWidth: W });
        el.remove();
        const blob = await new Promise((res) => opts.jpeg ? cv.toBlob(res, "image/jpeg", 0.9) : cv.toBlob((b) => (b && b.type === "image/webp" ? res(b) : cv.toBlob(res, "image/jpeg", 0.9)), "image/webp", 0.9)); // 2x pages: sharp graphs and maths
        out.push({ blob, width: cv.width, height: cv.height });
      }
      return { meta, pages: out, tall, answers: key.length };
    } finally { stage.remove(); }
  };
  window.sheetMeta = (text) => parse(text).meta;
})();
