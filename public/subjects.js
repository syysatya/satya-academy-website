// Subjects page: country + level -> what we cover. All text comes from /data/subjects.json (edit that file to add or rename courses).
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var q = new URLSearchParams(location.search), D, country, level;
  var by = function (list, id) { return list.find(function (x) { return x.id === id; }); };
  // College and test prep lists are the same for every country; school levels depend on it.
  var courses = function (s) { var c = s.courses[level]; return Array.isArray(c) ? c : c[country]; };

  function trialLink(s, c, l) {
    var school = !!c.grades[level];
    return "/?" + new URLSearchParams({ subject: s.name, grade: school ? c.grades[level] : l.name, curriculum: school ? c.curriculum : c.name }) + "#contact";
  }
  function draw() {
    var c = by(D.countries, country), l = by(D.levels, level), school = !!c.grades[level];
    [["country", D.countries, country], ["level", D.levels, level]].forEach(function (r) {
      $(r[0]).innerHTML = r[1].map(function (x) { return '<button type="button" data-id="' + x.id + '" aria-pressed="' + (x.id === r[2]) + '">' + esc(x.name) + "</button>"; }).join("");
    });
    $("where").innerHTML = "<strong>" + esc(school ? c.name + ": " + c.grades[level] : level === "college" ? "College and engineering subjects" : "SAT, ACT and AP exams") + "</strong>";
    $("grid").innerHTML = D.subjects.map(function (s) {
      return '<section class="card" id="' + s.id + '"><h2><span aria-hidden="true">' + esc(s.icon) + "</span><span>" + esc(s.name) + "</span>" + (s.status === "new" ? '<span class="chip">New</span>' : "") + '</h2><p class="muted" style="margin-top:.5rem">' + esc(s.blurb) + "</p><ul>" +
        courses(s).map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + '</ul><a class="btn" href="' + esc(trialLink(s, c, l)) + '" aria-label="Book a free trial: ' + esc(s.name) + '">Book a free trial</a></section>';
    }).join("");
    $("note").innerHTML = school ? esc(c.note) + ' Official source: <a href="' + esc(c.source[1]) + '" target="_blank" rel="noopener noreferrer">' + esc(c.source[0]) + "</a>." : "";
  }
  function pick(e) {
    var b = e.target.closest("button[data-id]"); if (!b) return;
    var group = e.currentTarget.id;
    if (group === "country") country = b.dataset.id; else level = b.dataset.id;
    history.replaceState(null, "", "?" + new URLSearchParams({ country: country, level: level }));
    draw();
    $(group).querySelector('[aria-pressed="true"]').focus();
  }
  $("country").addEventListener("click", pick);
  $("level").addEventListener("click", pick);
  fetch("/data/subjects.json").then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (d) {
    D = d;
    country = by(d.countries, q.get("country")) ? q.get("country") : "us";
    level = by(d.levels, q.get("level")) ? q.get("level") : "912";
    draw();
    var at = location.hash && $(location.hash.slice(1)); if (at) at.scrollIntoView();
  }).catch(function () { $("grid").innerHTML = '<p class="error">Could not load the subjects. Please refresh the page.</p>'; });
})();
