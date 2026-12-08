/* Satya Room: study together in a Math Tools page with a room code.
   The host starts a room, others join with the code, and everyone sees the tool of the person "in control" change live.
   Server side: cloudflare/rooms.ts (rules in cloudflare/room-logic.ts). How to add rooms to a tool: docs/ADDING-A-MATH-TOOL.md.

   In a tool page:
     <script src="/tools/lib/satya-room.js"></script>
     var room = SatyaRoom.attach({
       tool: "/tools/functions/graphing-calculator",   // must be listed in ROOM_TOOLS in cloudflare/room-logic.ts
       mount: document.querySelector(".gbar"),          // the room bar is placed just before this element
       getState: function () { return {...} },          // everything others need to see the same thing (plain JSON)
       setState: function (state) { ... }               // show a state received from the room
     });
     ...and call room.changed() whenever the student changes something.

   On the /tools/ hub:  SatyaRoom.joinBox(document.getElementById("room-join"))  */
(function () {
  "use strict";
  var REACTIONS = { up: "👍", q: "❓ I have a question", got: "✓ Got it", slow: "🐢 Slower please" };
  var SHORT = { up: "👍", q: "❓", got: "✓ Got it", slow: "🐢 Slower" };
  var CODE_RE = /^[A-HJKMNP-Z2-9]{6}$/;

  if (!document.querySelector('link[href="/tools/lib/satya-room.css"]')) {
    var link = document.createElement("link"); link.rel = "stylesheet"; link.href = "/tools/lib/satya-room.css"; document.head.appendChild(link);
  }

  function h(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function button(cls, text, onClick) { var b = h("button", cls, text); b.type = "button"; if (onClick) b.addEventListener("click", onClick); return b; }
  function tidy(code) { var c = String(code || "").toUpperCase().replace(/[\s-]/g, ""); return CODE_RE.test(c) ? c : null; }
  function call(path, body) {
    var init = { credentials: "same-origin", headers: {} };
    if (body !== undefined) { init.method = "POST"; init.headers["Content-Type"] = "application/json"; init.body = JSON.stringify(body); }
    return fetch(path, init).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (data) { return { ok: r.ok, status: r.status, data: data }; });
    }, function () { return { ok: false, status: 0, data: { error: "No internet connection. Please try again." } }; });
  }
  var who = null;
  function whoAmI() { if (!who) who = call("/api/auth/me").then(function (r) { return r.ok ? r.data.user : null; }); return who; }
  function loginHref(next) { return "/login?next=" + encodeURIComponent(next); }
  function setRoomInUrl(code) {
    try {
      var u = new URL(location.href);
      if (code) u.searchParams.set("room", code); else u.searchParams.delete("room");
      history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    } catch (e) { /* old browser */ }
  }
  function codeForm(onCode, label, value) {
    var form = h("form", "sr-join"); form.setAttribute("aria-label", label || "Join a study room");
    var input = h("input"); input.type = "text"; input.placeholder = "Room code"; input.maxLength = 8; input.autocomplete = "off";
    input.setAttribute("autocapitalize", "characters"); input.spellcheck = false; input.setAttribute("aria-label", "Room code");
    if (value) input.value = value;
    var go = h("button", "sr-btn sr-go", "Join →"); go.type = "submit";
    form.appendChild(input); form.appendChild(go);
    form.addEventListener("submit", function (e) { e.preventDefault(); onCode(input.value, input); });
    return form;
  }

  // ---------- the "Join a study room" box on the /tools/ hub ----------
  function joinBox(container) {
    var note = h("p", "sr-note"); note.setAttribute("role", "status");
    var form = codeForm(function (value, input) {
      var code = tidy(value);
      if (!code) { note.textContent = "A room code has 6 letters and numbers, like K7M2QX."; input.focus(); return; }
      note.textContent = "Checking the code…";
      whoAmI().then(function (user) {
        if (!user) { note.innerHTML = ""; note.appendChild(document.createTextNode("Please ")); var a = h("a", "", "log in"); a.href = loginHref("/tools/?room=" + code); note.appendChild(a); note.appendChild(document.createTextNode(" to join a study room.")); return; }
        return call("/api/rooms/" + code).then(function (r) {
          if (!r.ok) { note.textContent = r.data.error || "Could not join that room."; return; }
          location.href = r.data.room.toolPath + "?room=" + code;
        });
      });
    });
    container.appendChild(form); container.appendChild(note);
    var asked = tidy(new URLSearchParams(location.search).get("room"));
    if (asked) { form.querySelector("input").value = asked; form.requestSubmit ? form.requestSubmit() : form.dispatchEvent(new Event("submit")); }
  }

  // ---------- a room inside a tool ----------
  function attach(opts) {
    var bar = h("section", "sr-bar"); bar.setAttribute("aria-label", "Study room");
    var mount = opts.mount || document.querySelector("main");
    if (mount && mount.parentNode) mount.parentNode.insertBefore(bar, mount); else document.body.insertBefore(bar, document.body.firstChild);
    var pops = h("div", "sr-pops"); pops.setAttribute("aria-live", "polite"); document.body.appendChild(pops);

    var ws = null, live = false, stopped = false, retry = 0, retryTimer = 0, pingTimer = 0;
    var code = "", info = null, myId = 0, lead = false, controller = 0, people = [], shared = null, missed = 0;
    var typed = "", diverged = false, applyingUntil = 0, sendTimer = 0, finalTimer = 0, showPeople = false, note = "";

    function nameOf(id) { for (var i = 0; i < people.length; i++) if (people[i].id === id) return people[i].name; return id === (info && info.hostId) ? info.hostName : "the host"; }
    function inControl() { return live && controller === myId; }
    function say(text) { note = text || ""; render(); }

    function render() {
      bar.innerHTML = "";
      var msg = h("p", "sr-note"); msg.setAttribute("role", "status"); msg.textContent = note;
      if (!live) {
        var row = h("div", "sr-row");
        row.appendChild(h("span", "sr-label", "Study together"));
        row.appendChild(button("sr-btn sr-primary", "Start a room", start));
        row.appendChild(h("span", "sr-or", "or"));
        row.appendChild(codeForm(function (value) {
          typed = value;
          var c = tidy(value);
          if (!c) { say("A room code has 6 letters and numbers, like K7M2QX."); var i = bar.querySelector(".sr-join input"); if (i) i.focus(); return; }
          join(c);
        }, "Join a study room", typed));
        bar.appendChild(row); bar.appendChild(msg); return;
      }
      var top = h("div", "sr-row");
      var tag = h("span", "sr-code"); tag.appendChild(document.createTextNode("Room ")); tag.appendChild(h("b", "", code)); top.appendChild(tag);
      top.appendChild(button("sr-btn sr-small", "Copy invite", copyInvite));
      var status = h("span", "sr-status" + (inControl() ? " sr-on" : ""),
        inControl() ? "You’re in control: everyone sees your changes" : "Following " + nameOf(controller));
      top.appendChild(status);
      top.appendChild(h("span", "sr-gap"));
      var pb = button("sr-btn sr-small", "People (" + people.length + ")", function () { showPeople = !showPeople; render(); });
      pb.setAttribute("aria-expanded", String(showPeople)); top.appendChild(pb);
      if (lead && !inControl()) top.appendChild(button("sr-btn sr-small", "Take control", function () { send({ t: "take" }); }));
      top.appendChild(button("sr-btn sr-small", "Leave", leave));
      if (lead) top.appendChild(button("sr-btn sr-small sr-danger", "End room", endRoom));
      bar.appendChild(top);

      var reacts = h("div", "sr-row sr-reacts"); reacts.setAttribute("aria-label", "Send a reaction");
      Object.keys(REACTIONS).forEach(function (k) { reacts.appendChild(button("sr-chip", SHORT[k], function () { send({ t: "react", r: k }); })); });
      bar.appendChild(reacts);

      if (showPeople) {
        var list = h("ul", "sr-people");
        people.forEach(function (p) {
          var li = h("li"); li.appendChild(h("span", "sr-name", p.name + (p.id === myId ? " (you)" : "")));
          if (p.host) li.appendChild(h("span", "sr-badge", "host"));
          if (p.teacher) li.appendChild(h("span", "sr-badge", "teacher"));
          if (p.id === controller) li.appendChild(h("span", "sr-badge sr-on", "in control"));
          if (lead && p.id !== controller) li.appendChild(button("sr-btn sr-small", p.id === myId ? "Take control" : "Give control", function () { send(p.id === myId ? { t: "take" } : { t: "control", to: p.id }); }));
          list.appendChild(li);
        });
        bar.appendChild(list);
      }
      if (diverged && !inControl()) {
        var d = h("div", "sr-row sr-diverged");
        d.appendChild(h("span", "", "You’re exploring on your own copy" + (missed ? " (" + nameOf(controller) + " has made " + missed + " change" + (missed > 1 ? "s" : "") + " since)" : "") + ". Only the person in control changes everyone’s screen."));
        d.appendChild(button("sr-btn sr-small sr-primary", "Back to the shared view", backToShared));
        bar.appendChild(d);
      }
      bar.appendChild(msg);
    }

    function loginFirst(next) {
      note = ""; render();
      var m = bar.querySelector(".sr-note"); m.textContent = "";
      m.appendChild(document.createTextNode("Study rooms are for Satya Academy students. Please "));
      var a = h("a", "", "log in"); a.href = loginHref(next); m.appendChild(a);
      m.appendChild(document.createTextNode(" first."));
    }

    function start() {
      say("Starting a room…");
      whoAmI().then(function (user) {
        if (!user) return loginFirst(location.pathname);
        return call("/api/rooms", { tool: opts.tool }).then(function (r) {
          if (r.ok) return connect(r.data.room.code);
          if (r.status === 409 && r.data.room) {
            var old = r.data.room;
            if (old.toolPath === opts.tool) { say("You already had room " + old.code + " open, so you’re back in it."); return connect(old.code); }
            if (!confirm("You already have room " + old.code + " open in " + old.toolName + ". End it and start a new room here?")) return say("");
            return call("/api/rooms", { tool: opts.tool, replace: true }).then(function (r2) { if (r2.ok) connect(r2.data.room.code); else say(r2.data.error); });
          }
          say(r.data.error || "Could not start a room.");
        });
      });
    }

    function join(c) {
      say("Joining room " + c + "…");
      whoAmI().then(function (user) {
        if (!user) return loginFirst(location.pathname + "?room=" + c);
        return call("/api/rooms/" + c).then(function (r) {
          if (!r.ok) { setRoomInUrl(""); return say(r.data.error || "Could not join that room."); }
          if (r.data.room.toolPath !== opts.tool) { location.href = r.data.room.toolPath + "?room=" + c; return; }
          connect(c);
        });
      });
    }

    function connect(c) {
      code = c; stopped = false; clearTimeout(retryTimer);
      var proto = location.protocol === "https:" ? "wss:" : "ws:";
      var sock = new WebSocket(proto + "//" + location.host + "/api/rooms/" + c + "/ws");
      ws = sock;
      sock.onmessage = function (e) { if (sock === ws) onMessage(e.data); };
      sock.onclose = function () {
        if (sock !== ws) return;
        clearInterval(pingTimer);
        if (stopped) return;
        live = false; retry = Math.min(retry + 1, 6);
        say("Connection lost. Reconnecting…");
        retryTimer = setTimeout(function () { connect(code); }, Math.min(1000 * Math.pow(2, retry - 1), 15000));
      };
      clearInterval(pingTimer);
      pingTimer = setInterval(function () { if (sock.readyState === 1) sock.send("ping"); }, 30000);
    }

    function stop(message) {
      stopped = true; live = false; clearInterval(pingTimer); clearTimeout(retryTimer); clearTimeout(sendTimer); clearTimeout(finalTimer);
      sendTimer = 0;
      if (ws) { try { ws.close(1000, "leaving"); } catch (e) {} ws = null; }
      people = []; diverged = false; missed = 0; showPeople = false;
      setRoomInUrl(""); say(message || "");
    }
    function leave() {
      var c = code;
      stop(lead && info && info.hostId === myId ? "You left. Room " + c + " stays open for the others, and you can come back with the code." : "You left the room. Your screen stays as it is.");
    }
    function endRoom() { if (confirm("End room " + code + " for everyone?")) send({ t: "end" }); }

    function send(obj) { if (ws && ws.readyState === 1) ws.send(JSON.stringify(obj)); }
    function apply(state) {
      if (!state) return;
      applyingUntil = Date.now() + 200;
      try { opts.setState(state); } catch (e) { if (window.console) console.error("Room: could not show the shared state", e); }
      applyingUntil = Date.now() + 200;
    }
    function current() { try { return opts.getState(); } catch (e) { return null; } }
    function sendState(final) {
      if (!inControl()) return;
      var s = current(); if (!s) return;
      shared = s; send({ t: "state", state: s, final: !!final });
    }
    function backToShared() { diverged = false; missed = 0; apply(shared); render(); }

    function onMessage(raw) {
      var m; try { m = JSON.parse(raw); } catch (e) { return; }
      if (m.t === "welcome") {
        live = true; retry = 0; info = m; myId = m.you.id; lead = !!m.you.lead; controller = m.controller;
        setRoomInUrl(code);
        if (controller === myId) { note = lead && !m.state ? "Room started. Share the code " + code + " with your students." : ""; render(); sendState(true); }
        else { shared = m.state; if (!diverged) apply(m.state); note = ""; render(); }
        return;
      }
      if (m.t === "people") { people = m.people || []; controller = m.controller; render(); return; }
      if (m.t === "state") {
        shared = m.state;
        if (diverged) { missed++; render(); return; }
        apply(m.state); return;
      }
      if (m.t === "control") {
        var was = controller; controller = m.controller; note = "";
        if (controller === myId && was !== myId) { diverged = false; missed = 0; sendState(true); pop(lead ? "You have control." : "You have control: everyone now sees your screen."); }
        else if (was === myId && controller !== myId) pop(nameOf(controller) + " has control now.");
        render(); return;
      }
      if (m.t === "react") { pop((m.from.id === myId ? "You" : m.from.name) + ": " + (REACTIONS[m.r] || "")); return; }
      if (m.t === "notice") { say(m.text); return; }
      if (m.t === "refused") { stop(m.reason === "full" ? "This room is full (30 people)." : "That room has ended. Ask for a new code."); return; }
      if (m.t === "ended") { stop("The room has ended (" + (m.reason || "closed") + "). Your screen stays as it is."); return; }
    }

    function pop(text) {
      var p = h("div", "sr-pop", text); pops.appendChild(p);
      setTimeout(function () { p.classList.add("sr-out"); }, 3200);
      setTimeout(function () { p.remove(); }, 3700);
      while (pops.children.length > 5) pops.firstChild.remove();
    }

    function copyInvite() {
      var link = location.origin + opts.tool + "?room=" + code;
      var text = "Join my study room on Satya Academy: code " + code + "\n" + link;
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { pop("Invite copied. Paste it in your WhatsApp group."); }, function () { say("Room code: " + code + "  Link: " + link); });
      else say("Room code: " + code + "  Link: " + link);
    }

    // The tool calls this whenever the student changes something.
    function changed() {
      if (!live || Date.now() < applyingUntil) return;
      if (inControl()) {
        if (!sendTimer) sendTimer = setTimeout(function () { sendTimer = 0; sendState(false); }, 100);
        clearTimeout(finalTimer); finalTimer = setTimeout(function () { sendState(true); }, 800);
      } else if (!diverged) { diverged = true; missed = 0; render(); }
    }

    window.addEventListener("pagehide", function () { if (ws) { stopped = true; try { ws.close(1000, "page closed"); } catch (e) {} } });
    render();
    var asked = tidy(new URLSearchParams(location.search).get("room"));
    if (asked) join(asked);
    return { changed: changed, get code() { return live ? code : ""; } };
  }

  window.SatyaRoom = { attach: attach, joinBox: joinBox };
})();
