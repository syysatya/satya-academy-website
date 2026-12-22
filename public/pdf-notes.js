// Shows a topic's PDF on the page itself (lesson page): sharp pages, zoom, Download and Open in new tab.
//   PdfNotes.html(url, name, title)  the card      PdfNotes.mount(cardElement)  loads the pages
// Pages are drawn only near the screen, at 2x or more, and cleared again far away, so long notes stay light on phones.
const PdfNotes = (() => {
  const LIB = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.7.76/build/", ZOOMS = [1, 1.25, 1.5, 2, 2.5];
  const MAX_W = 3200; // widest canvas, within what phones allow
  let live = null; // the PDF on show; replaced when another topic opens
  if (!document.getElementById("pn-css")) document.head.insertAdjacentHTML("beforeend", `<style id="pn-css">
    .pn-bar{display:flex;gap:.5rem;align-items:center;flex-wrap:wrap;margin-bottom:.8rem}.pn-bar .sp{flex:1}.pn-bar .btn{width:auto}
    .pn-zoom{display:inline-flex;align-items:center;gap:.3rem}.pn-zoom output{min-width:3.4rem;text-align:center;font-variant-numeric:tabular-nums}
    .pn-pages{overflow-x:auto;border-radius:10px}.pn-in{display:flex;flex-direction:column;gap:.8rem}
    .pn-page{background:#fff;border-radius:6px;overflow:hidden;box-shadow:0 1px 6px rgba(0,0,0,.25)}.pn-page canvas{display:block;width:100%;height:100%}
    @media(max-width:640px){.pdfnotes{padding:.7rem}.pn-bar .sp{flex-basis:100%;height:0}}</style>`);

  const isPdf = (name) => /\.pdf$/i.test(name || "");
  function html(url, name, title) {
    const save = (title || name).replace(/[^\w.\- ]+/g, " ").replace(/\s+/g, " ").trim() + ".pdf";
    return `<section class="card pdfnotes" data-url="${esc(url)}"><div class="pn-bar"><b>📄 Class notes</b> <span class="muted" data-pn="count" aria-live="polite">Loading…</span><span class="sp"></span>
      <span class="pn-zoom"><button class="btn secondary small" type="button" data-pn="out" aria-label="Zoom out">−</button><output data-pn="z">100%</output><button class="btn secondary small" type="button" data-pn="in" aria-label="Zoom in">+</button></span>
      <a class="btn secondary small" href="${esc(url)}" download="${esc(save)}">⬇ Download</a><a class="btn secondary small" href="${esc(url)}" target="_blank" rel="noopener">Open in new tab ↗</a></div>
      <div class="pn-pages"><div class="pn-in"></div></div></section>`;
  }
  async function mount(card) {
    if (live) { live.stop(); live = null; }
    if (!card) return;
    const q = (k) => card.querySelector(`[data-pn="${k}"]`), wrap = card.querySelector(".pn-pages"), inner = card.querySelector(".pn-in"), count = q("count");
    let pdf = null, seen = null, sizes = null, z = 0, width = 0, timer = 0, stopped = false; const busy = new Map();
    const me = live = { stop() { stopped = true; clearTimeout(timer); if (seen) seen.disconnect(); if (sizes) sizes.disconnect(); busy.forEach((t) => t.cancel()); busy.clear(); if (pdf) pdf.destroy(); } };
    const clear = (el) => { const t = busy.get(el); if (t) { t.cancel(); busy.delete(el); } const c = el.querySelector("canvas"); if (c) { c.width = c.height = 0; c.remove(); } };
    const paint = async (el) => {
      if (busy.has(el) || el.querySelector("canvas")) return;
      let off = false; const job = { cancel() { off = true; if (job.task) job.task.cancel(); } }; busy.set(el, job);
      try {
        const page = await pdf.getPage(+el.dataset.p); if (off) return;
        const css = el.clientWidth, w = Math.min(MAX_W, Math.round(css * Math.max(2, window.devicePixelRatio || 1)));
        const vp = page.getViewport({ scale: w / page.getViewport({ scale: 1 }).width }), cv = document.createElement("canvas");
        cv.width = Math.round(vp.width); cv.height = Math.round(vp.height); cv.setAttribute("role", "img"); cv.setAttribute("aria-label", `Page ${el.dataset.p}`);
        job.task = page.render({ canvasContext: cv.getContext("2d", { alpha: false }), viewport: vp }); await job.task.promise;
        if (!off) el.replaceChildren(cv);
      } catch (e) { if (!off && e.name !== "RenderingCancelledException") el.innerHTML = '<p style="color:#444;padding:1rem">This page could not be shown. Use Open in new tab.</p>'; }
      finally { if (busy.get(el) === job) busy.delete(el); }
    };
    const watch = () => { // (re)start drawing after the size changes
      if (seen) seen.disconnect(); [...inner.children].forEach(clear);
      seen = new IntersectionObserver((es) => es.forEach((e) => (e.isIntersecting ? paint(e.target) : clear(e.target))), { rootMargin: "1200px 0px" });
      [...inner.children].forEach((el) => seen.observe(el));
    };
    const zoom = (by) => {
      if (!pdf) return; const next = Math.max(0, Math.min(ZOOMS.length - 1, z + by)); if (next === z) return;
      const top = inner.getBoundingClientRect(), at = (120 - top.top) / top.height; z = next; // keep the same place on screen
      inner.style.width = ZOOMS[z] * 100 + "%"; q("z").textContent = Math.round(ZOOMS[z] * 100) + "%";
      if (at > 0) { const b = inner.getBoundingClientRect(); window.scrollBy(0, b.top + at * b.height - 120); }
      watch();
    };
    q("in").onclick = () => zoom(1); q("out").onclick = () => zoom(-1);
    try {
      const lib = await import(LIB + "pdf.min.mjs"); lib.GlobalWorkerOptions.workerSrc = LIB + "pdf.worker.min.mjs";
      if (stopped) return;
      const task = lib.getDocument({ url: card.dataset.url, isEvalSupported: false });
      task.onProgress = (p) => { if (!stopped && !pdf && p.total) count.textContent = `Loading ${Math.min(99, Math.round(100 * p.loaded / p.total))}%`; };
      const doc = await task.promise; if (stopped) { doc.destroy(); return; } pdf = doc;
      const v = (await pdf.getPage(1)).getViewport({ scale: 1 }); if (stopped) return;
      count.textContent = `${pdf.numPages} page${pdf.numPages === 1 ? "" : "s"}`;
      inner.innerHTML = Array.from({ length: pdf.numPages }, (_, i) => `<div class="pn-page" data-p="${i + 1}" style="aspect-ratio:${v.width}/${v.height}"></div>`).join("");
      width = wrap.clientWidth; watch();
      sizes = new ResizeObserver(() => { if (Math.abs(wrap.clientWidth - width) < 24) return; clearTimeout(timer); timer = setTimeout(() => { width = wrap.clientWidth; watch(); }, 250); }); sizes.observe(wrap);
    } catch (e) { if (!stopped && live === me) count.textContent = "The notes could not be shown here. Use Download or Open in new tab."; }
  }
  return { isPdf, html, mount };
})();
