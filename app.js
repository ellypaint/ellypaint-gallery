(function () {
  "use strict";
  var artworks = window.ARTWORKS || [];
  var PAGE = 48;
  var state = { medium: "全部", tag: "全部", student: "", q: "", sort: "new", shown: PAGE };
  var MEDIUM_COLORS = {
    "全部": "#f2e3b3", "油畫": "#f4beaa", "素描": "#bcd8d0", "色鉛筆": "#fae0a0",
    "水彩": "#b9d6f2", "粉彩": "#f6c9d8", "速寫": "#cdc3eb"
  };
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function countBy(key) {
    var m = {};
    artworks.forEach(function (a) { var k = a[key]; if (k) m[k] = (m[k] || 0) + 1; });
    return m;
  }
  /* stats */
  var students = {};
  artworks.forEach(function (a) { if (a.student) students[a.student] = 1; });
  var mediums = countBy("medium");
  document.getElementById("stats").innerHTML =
    "<span>" + artworks.length + " 件作品</span>" +
    "<span>" + Object.keys(students).length + " 位學員</span>" +
    "<span>" + Object.keys(mediums).length + " 種媒材</span>";
  /* medium washi tabs */
  var mediumOrder = ["全部", "油畫", "素描", "色鉛筆", "水彩", "粉彩", "速寫"];
  document.getElementById("mediumChips").innerHTML = mediumOrder.map(function (m) {
    var n = m === "全部" ? artworks.length : (mediums[m] || 0);
    return '<button type="button" data-medium="' + esc(m) + '" style="background:' +
      (MEDIUM_COLORS[m] || "#eee") + '">' + esc(m) + " " + n + "</button>";
  }).join("");
  /* tag chips */
  var tagCount = {};
  artworks.forEach(function (a) { (a.tags || []).forEach(function (t) { tagCount[t] = (tagCount[t] || 0) + 1; }); });
  var tags = ["全部"].concat(Object.keys(tagCount).sort(function (x, y) { return tagCount[y] - tagCount[x]; }));
  document.getElementById("tagChips").innerHTML = tags.map(function (t) {
    return '<button type="button" data-tag="' + esc(t) + '">' + esc(t) +
      (t === "全部" ? "" : " " + tagCount[t]) + "</button>";
  }).join("");
  /* student select */
  var sel = document.getElementById("studentSel");
  Object.keys(students).sort(function (x, y) { return x.localeCompare(y, "zh-Hant"); })
    .forEach(function (s) {
      var o = document.createElement("option"); o.value = s; o.textContent = s; sel.appendChild(o);
    });

  function filtered() {
    var q = state.q.trim().toLowerCase();
    var list = artworks.filter(function (a) {
      if (state.medium !== "全部" && a.medium !== state.medium) return false;
      if (state.tag !== "全部" && (a.tags || []).indexOf(state.tag) < 0) return false;
      if (state.student && a.student !== state.student) return false;
      if (q && (a.title + " " + a.student).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    list.sort(function (x, y) {
      if (state.sort === "old") return (x.date || "").localeCompare(y.date || "");
      if (state.sort === "title") return x.title.localeCompare(y.title, "zh-Hant");
      if (state.sort === "student") return (x.student || "老師").localeCompare(y.student || "老師", "zh-Hant") ||
        (y.date || "").localeCompare(x.date || "");
      return (y.date || "").localeCompare(x.date || "");
    });
    return list;
  }

  var current = [];
  function render() {
    current = filtered();
    document.querySelectorAll("#mediumChips button").forEach(function (b) {
      b.classList.toggle("active", b.dataset.medium === state.medium);
    });
    document.querySelectorAll("#tagChips button").forEach(function (b) {
      b.classList.toggle("active", b.dataset.tag === state.tag);
    });
    var page = current.slice(0, state.shown);
    document.getElementById("grid").innerHTML = page.map(function (a, i) {
      return '<figure class="polaroid" data-i="' + i + '" tabindex="0" role="button" aria-label="放大看《' + esc(a.title) + '》">' +
        '<img src="' + esc(a.image) + '" alt="《' + esc(a.title) + "》" + esc(a.student) + '" loading="lazy">' +
        "<figcaption>" + esc(a.title) +
        '<span class="meta">' + esc(a.student || "Elly 老師") + " · " + esc(a.medium) +
        (a.tags && a.tags.length ? " · " + esc(a.tags.join("、")) : "") + "</span></figcaption></figure>";
    }).join("");
    document.getElementById("count").textContent = "共 " + current.length + " 件";
    document.getElementById("empty").hidden = current.length > 0;
    document.getElementById("moreBtn").hidden = state.shown >= current.length;
  }
  function reset() { state.shown = PAGE; render(); }

  document.getElementById("mediumChips").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    state.medium = b.dataset.medium; reset();
  });
  document.getElementById("tagChips").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    state.tag = b.dataset.tag; reset();
  });
  sel.addEventListener("change", function () { state.student = sel.value; reset(); });
  document.getElementById("search").addEventListener("input", function (e) { state.q = e.target.value; reset(); });
  document.getElementById("sortSel").addEventListener("change", function (e) { state.sort = e.target.value; reset(); });
  document.getElementById("moreBtn").addEventListener("click", function () { state.shown += PAGE; render(); });

  /* lightbox */
  var lb = document.getElementById("lightbox"), lbIdx = 0, lbList = [];
  function openLb(list, i) {
    lbList = list; lbIdx = i; showLb(); lb.hidden = false;
    document.body.style.overflow = "hidden";
  }
  function showLb() {
    var a = lbList[lbIdx]; if (!a) return;
    var img = document.getElementById("lbImg");
    img.src = a.image; img.alt = "《" + a.title + "》";
    document.getElementById("lbCap").innerHTML = esc(a.title) +
      '<span class="meta">' + esc(a.student || "Elly 老師") + " · " + esc(a.medium) +
      (a.tags && a.tags.length ? " · " + esc(a.tags.join("、")) : "") +
      (a.date ? " · " + esc(a.date) : "") + "</span>";
  }
  function closeLb() { lb.hidden = true; document.body.style.overflow = ""; }
  function step(d) { lbIdx = (lbIdx + d + lbList.length) % lbList.length; showLb(); }
  document.getElementById("grid").addEventListener("click", function (e) {
    var f = e.target.closest(".polaroid"); if (!f) return;
    openLb(current, Number(f.dataset.i));
  });
  document.getElementById("grid").addEventListener("keydown", function (e) {
    var f = e.target.closest(".polaroid");
    if (f && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); openLb(current, Number(f.dataset.i)); }
  });
  lb.querySelector(".lb-close").addEventListener("click", closeLb);
  lb.querySelector(".lb-prev").addEventListener("click", function () { step(-1); });
  lb.querySelector(".lb-next").addEventListener("click", function () { step(1); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
  var touchX = null;
  lb.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  lb.addEventListener("touchend", function (e) {
    if (touchX == null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) step(dx < 0 ? 1 : -1);
    touchX = null;
  }, { passive: true });

  document.getElementById("randomBtn").addEventListener("click", function () {
    if (!artworks.length) return;
    openLb(artworks, Math.floor(Math.random() * artworks.length));
  });

  render();
})();
