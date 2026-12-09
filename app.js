/* Halal Check app. Curated list (data.js) + live Open Food Facts lookup + camera barcode scan. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var norm = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, " ").trim(); };
  var isCode = function (s) { return /^\d{8,14}$/.test(s.replace(/\s/g, "")); };
  var OFF = "https://world.openfoodfacts.org";
  var FIELDS = "code,product_name,brands,labels_tags,image_front_small_url,ingredients_text_en,ingredients_text";
  var kind = "all";
  var rank = { cert: 0, claim: 1, some: 2, unk: 3, no: 4 };
  var STATES = { AL:"Alabama",AK:"Alaska",AZ:"Arizona",AR:"Arkansas",CA:"California",CO:"Colorado",CT:"Connecticut",DE:"Delaware",DC:"District of Columbia",FL:"Florida",GA:"Georgia",HI:"Hawaii",ID:"Idaho",IL:"Illinois",IN:"Indiana",IA:"Iowa",KS:"Kansas",KY:"Kentucky",LA:"Louisiana",ME:"Maine",MD:"Maryland",MA:"Massachusetts",MI:"Michigan",MN:"Minnesota",MS:"Mississippi",MO:"Missouri",MT:"Montana",NE:"Nebraska",NV:"Nevada",NH:"New Hampshire",NJ:"New Jersey",NM:"New Mexico",NY:"New York",NC:"North Carolina",ND:"North Dakota",OH:"Ohio",OK:"Oklahoma",OR:"Oregon",PA:"Pennsylvania",RI:"Rhode Island",SC:"South Carolina",SD:"South Dakota",TN:"Tennessee",TX:"Texas",UT:"Utah",VT:"Vermont",VA:"Virginia",WA:"Washington",WV:"West Virginia",WI:"Wisconsin",WY:"Wyoming" };
  var SK = "halalcheck.state", state = "MO";
  try { var sv = localStorage.getItem(SK); if (sv !== null) state = sv; } catch (e) {}
  var REPO = "https://github.com/brixxx91/halal-check/issues/new";
  function stOf(x) { return x.r && x.r[state] ? x.r[state].st : x.st; }

  /* ---------- curated list ---------- */
  function curated(raw) {
    var q = norm(raw);
    var r = D.filter(function (x) { return kind === "all" || x.k === kind; });
    if (q && !isCode(raw)) r = r.filter(function (x) {
      return norm(x.n + " " + x.a).indexOf(q) > -1 || norm(x.n).replace(/ /g, "").indexOf(q.replace(/ /g, "")) > -1;
    });
    r.sort(function (a, b) { return rank[stOf(a)] - rank[stOf(b)] || a.n.localeCompare(b.n); });
    return r;
  }
  function srcLine(key) {
    return key === "none" ? "No reliable source found yet" :
      'Source: <a href="' + esc(S[key][1]) + '" target="_blank" rel="noopener">' + esc(S[key][0]) + "</a>";
  }
  function card(x) {
    var reg = x.r && x.r[state], st = reg ? reg.st : x.st;
    var fix = REPO + "?title=" + encodeURIComponent("Correction: " + x.n) + "&body=" + encodeURIComponent("What should change, and the source (link):\n\nState/location:\n");
    var body = reg ?
      '<p><strong>In ' + esc(STATES[state]) + ":</strong> " + esc(reg.d) + '</p><div class="src">' + srcLine(reg.s) + "</div>" +
      '<p class="else"><strong>Elsewhere in the US:</strong> <span class="badge b-' + x.st + '">' + L[x.st] + "</span> " + esc(x.d) + '</p><div class="src">' + srcLine(x.s) + "</div>" :
      "<p>" + esc(x.d) + '</p><div class="src">' + srcLine(x.s) + "</div>";
    return '<article class="card"><div class="top"><div><div class="name">' + esc(x.n) + '</div><div class="kind">' + K[x.k] +
      (reg ? " · " + esc(STATES[state]) : "") + '</div></div><span class="badge b-' + st + '">' + L[st] + "</span></div>" + body +
      '<div class="src">Checked Dec 2026 · <a href="' + esc(fix) + '" target="_blank" rel="noopener">Report a correction</a></div></article>';
  }
  function renderList() {
    var raw = $("q").value.trim(), q = norm(raw), r = curated(raw);
    if (isCode(raw)) { $("rh").hidden = true; $("res").innerHTML = ""; }
    else {
      $("rh").hidden = false;
      $("rh").textContent = q ? (r.length ? "In our checked list" : "Not in our checked list") : "Checked so far";
      $("res").innerHTML = r.length ? r.map(card).join("") :
        '<div class="empty"><strong>Unknown.</strong> No checked answer for "' + esc(raw) + '". Tap Search to look it up in Open Food Facts, or use the links below.</div>';
    }
    links(raw);
  }

  /* ---------- ingredient checks ---------- */
  var FLAGS = [
    [/\b(pork|bacon|ham|lard|pig|swine|porcine|prosciutto|pepperoni|chorizo)\b/i, "a pork-derived ingredient"],
    [/\bgelatine?\b/i, "gelatin (often from pork or non-halal beef)"],
    [/\b(wine|beer|rum|bourbon|whiske?y|brandy|liqueur|sherry|mirin|vodka|alcohol)\b/i, "alcohol or an alcoholic ingredient"],
    [/\b(rennet|pepsin)\b/i, "an animal enzyme whose source isn't stated"]
  ];
  function flagsFor(text) {
    var out = [];
    FLAGS.forEach(function (f) { var m = text.match(f[0]); if (m) out.push(f[1] + ' ("' + m[0] + '")'); });
    return out;
  }
  function verdict(p) {
    var tags = (p.labels_tags || []).filter(function (t) { return t.indexOf("halal") > -1; });
    var ing = p.ingredients_text_en || p.ingredients_text || "";
    var flags = flagsFor(ing);
    var brand = norm(p.brands || "");
    var known = D.filter(function (x) { return x.k === "prod" && x.st === "cert" && brand && brand.indexOf(norm(x.n)) > -1; })[0];
    var st, label, text;
    if (tags.length && !flags.length) { st = "cert"; label = "Halal label recorded"; text = "Open Food Facts records a halal label on this package. Confirm the certifier's mark on the package."; }
    else if (tags.length) { st = "some"; label = "Check ingredients"; text = "A halal label is recorded, but the ingredient list mentions items worth checking."; }
    else if (known) { st = "cert"; label = "Certified brand"; text = known.n + " is a certified brand in our checked list. Confirm the mark on this package."; }
    else if (flags.length) { st = "no"; label = "No halal label"; text = "No halal label is recorded, and the ingredients include items that are usually not halal."; }
    else { st = "unk"; label = "Unknown"; text = ing ? "No halal label is recorded and nothing obvious was found in the ingredients. That doesn't make it certified." : "No halal label or ingredient list is recorded for this product yet."; }
    return { st: st, label: label, text: text, tags: tags, flags: flags, ing: ing };
  }
  function showProduct(p) {
    var v = verdict(p);
    var img = p.image_front_small_url && /^https:\/\//.test(p.image_front_small_url) ? '<img src="' + esc(p.image_front_small_url) + '" alt="">' : "";
    var url = OFF + "/product/" + encodeURIComponent(p.code);
    $("product").innerHTML = '<div class="card' + (img ? " prod" : "") + '">' + img + "<div>" +
      '<div class="top"><div><div class="name">' + esc(p.product_name || "Unnamed product") + '</div><div class="kind">' + esc(p.brands || "Brand not recorded") + " · " + esc(p.code) + "</div></div>" +
      '<span class="badge b-' + v.st + '">' + v.label + "</span></div><p>" + esc(v.text) + "</p>" +
      (v.tags.length ? '<p class="src">Labels recorded: ' + esc(v.tags.map(function (t) { return t.replace(/^\w\w:/, ""); }).join(", ")) + "</p>" : "") +
      (v.flags.length ? '<ul class="flags">' + v.flags.map(function (f) { return "<li>Contains " + esc(f) + "</li>"; }).join("") + "</ul>" : "") +
      '<div class="src">Source: <a href="' + url + '" target="_blank" rel="noopener">Open Food Facts product page</a> (see label photos, or add missing info)</div>' +
      "</div></div>";
    $("product").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- Open Food Facts ---------- */
  var ctl = null;
  function get(url) {
    if (ctl) ctl.abort();
    ctl = typeof AbortController === "function" ? new AbortController() : null;
    return fetch(url, ctl ? { signal: ctl.signal } : {}).then(function (r) {
      if (r.status === 429) throw new Error("Open Food Facts is busy. Wait a minute and try again.");
      if (!r.ok) throw new Error("Open Food Facts didn't answer (" + r.status + ").");
      return r.json();
    });
  }
  function fail(el, e) {
    if (e && e.name === "AbortError") return;
    el.innerHTML = '<div class="empty">' + esc(navigator.onLine === false ? "You're offline. The checked list above still works." : (e && e.message) || "Lookup failed.") + "</div>";
  }
  function lookupCode(code) {
    code = code.replace(/\s/g, "");
    $("off").innerHTML = "";
    $("product").innerHTML = '<p class="spin">Looking up ' + esc(code) + "…</p>";
    get(OFF + "/api/v2/product/" + encodeURIComponent(code) + ".json?fields=" + FIELDS).then(function (j) {
      if (j.status === 1 && j.product) { j.product.code = j.product.code || code; showProduct(j.product); }
      else $("product").innerHTML = '<div class="empty"><strong>Not found.</strong> Barcode ' + esc(code) +
        ' isn\'t in Open Food Facts yet. Check the package for a certifier\'s mark. You can add it at <a href="' + OFF + '/cgi/product.pl?type=add&code=' + encodeURIComponent(code) + '" target="_blank" rel="noopener">Open Food Facts</a>.</div>';
    }).catch(function (e) { fail($("product"), e); });
  }
  var found = [];
  function searchOFF(raw) {
    $("product").innerHTML = "";
    $("off").innerHTML = '<p class="spin">Searching Open Food Facts…</p>';
    var u = OFF + "/cgi/search.pl?action=process&json=1&search_simple=1&page_size=24&fields=" + FIELDS +
      "&tagtype_0=countries&tag_contains_0=contains&tag_0=united-states&search_terms=" + encodeURIComponent(raw);
    get(u).then(function (j) {
      found = (j.products || []).filter(function (p) { return p.code; });
      found.sort(function (a, b) { return rank[verdict(a).st] - rank[verdict(b).st]; });
      $("off").innerHTML = "<h2>Products in Open Food Facts</h2>" + (found.length ?
        '<div class="offlist">' + found.map(function (p, i) {
          var v = verdict(p);
          return '<button type="button" data-i="' + i + '"><span class="badge b-' + v.st + '">' + v.label + "</span> " + esc(p.product_name || "Unnamed") +
            "<small>" + esc(p.brands || "") + "</small></button>";
        }).join("") + "</div>" :
        '<div class="empty">No US products matched "' + esc(raw) + '". Try the brand name, or scan the barcode.</div>');
    }).catch(function (e) { fail($("off"), e); });
  }
  $("off").addEventListener("click", function (e) {
    var b = e.target.closest("button[data-i]"); if (!b) return;
    var p = found[+b.dataset.i]; if (p) showProduct(p);
  });

  /* ---------- outside links ---------- */
  function links(raw) {
    var t = encodeURIComponent(raw || ""), code = raw.replace(/\s/g, ""), a = [];
    if (isCode(raw)) a.push(["Open Food Facts: this barcode", "Product page with label photos", OFF + "/product/" + encodeURIComponent(code)]);
    a.push(["Open Food Facts: halal-labelled products", raw && !isCode(raw) ? "Search for " + raw : "Browse products tagged halal",
      raw && !isCode(raw) ? OFF + "/cgi/search.pl?search_terms=" + t + "&search_simple=1&tagtype_0=labels&tag_contains_0=contains&tag_0=halal" : OFF + "/label/halal"]);
    a.push(["Zabihah", "Restaurant halal listings and reviews", "https://www.zabihah.com/"]);
    a.push(["Halal near me (Google Maps)", raw ? "Search maps for halal " + raw : "Search maps for halal food", "https://www.google.com/maps/search/" + encodeURIComponent("halal " + (raw || "food"))]);
    a.push(["HMS USA certified listing", "Restaurants and stores certified by HMS", "https://www.hmsusa.org/certified-listing"]);
    a.push(["Web search", raw ? '"' + raw + '" halal certified' : "Search the web for a halal certification", "https://www.google.com/search?q=" + encodeURIComponent((raw || "") + " halal certified")]);
    $("links").innerHTML = a.map(function (x) { return '<a href="' + esc(x[2]) + '" target="_blank" rel="noopener"><div>' + esc(x[0]) + "<span>" + esc(x[1]) + "</span></div></a>"; }).join("");
  }

  /* ---------- recent searches ---------- */
  var RK = "halalcheck.recent";
  function getR() { try { return JSON.parse(localStorage.getItem(RK)) || []; } catch (e) { return []; } }
  function saveR(v) { if (!v) return; try { localStorage.setItem(RK, JSON.stringify([v].concat(getR().filter(function (x) { return x !== v; })).slice(0, 6))); } catch (e) {} showR(); }
  function showR() { var r = getR(); $("recent").innerHTML = r.length ? "Recent:" + r.map(function (x) { return '<button type="button" data-r="' + esc(x) + '">' + esc(x) + "</button>"; }).join("") : ""; }

  function run(raw) {
    raw = raw.trim(); if (!raw) return;
    saveR(raw); renderList();
    if (isCode(raw)) lookupCode(raw); else searchOFF(raw);
  }

  /* ---------- camera scanning ---------- */
  var stream = null, timer = null, zx = null;
  function stopScan() {
    if (timer) clearInterval(timer); timer = null;
    if (zx) { try { zx.stop(); } catch (e) {} zx = null; }
    if (stream) stream.getTracks().forEach(function (t) { t.stop(); }); stream = null;
    $("scanner").hidden = true;
  }
  function gotCode(code) {
    if (!/^\d{8,14}$/.test(code)) return;
    if (navigator.vibrate) navigator.vibrate(60);
    stopScan(); $("q").value = code; run(code);
  }
  function loadZX() {
    return new Promise(function (ok, no) {
      if (window.ZXingBrowser) return ok();
      var s = document.createElement("script"); s.src = "zxing-browser.min.js"; s.onload = ok; s.onerror = function () { no(new Error("Scanner failed to load.")); };
      document.head.appendChild(s);
    });
  }
  function startScan() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { $("scanmsg").textContent = "This browser can't use the camera here. Type the barcode digits instead."; $("scanner").hidden = false; return; }
    $("scanner").hidden = false; $("scanmsg").textContent = "Starting camera…";
    navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } }, audio: false }).then(function (s) {
      stream = s; var v = $("vid"); v.srcObject = s; v.setAttribute("playsinline", ""); return v.play();
    }).then(function () {
      $("scanmsg").textContent = "Point the camera at the barcode.";
      var native = "BarcodeDetector" in window ? window.BarcodeDetector.getSupportedFormats().catch(function () { return []; }) : Promise.resolve([]);
      return native.then(function (fm) {
        if (fm.indexOf("ean_13") > -1) {
          var det = new window.BarcodeDetector({ formats: ["ean_13", "ean_8", "upc_a", "upc_e"].filter(function (f) { return fm.indexOf(f) > -1; }) });
          timer = setInterval(function () {
            if (!stream) return;
            det.detect($("vid")).then(function (r) { if (r && r[0]) gotCode(r[0].rawValue); }).catch(function () {});
          }, 250);
        } else {
          return loadZX().then(function () {
            var reader = new window.ZXingBrowser.BrowserMultiFormatReader();
            return reader.decodeFromStream(stream, $("vid"), function (res) { if (res) gotCode(res.getText()); });
          }).then(function (c) { zx = c; if (!stream && c) c.stop(); });
        }
      });
    }).catch(function (e) {
      stopScan(); $("scanner").hidden = false;
      $("scanmsg").textContent = e && e.name === "NotAllowedError" ? "Camera permission was declined. Allow it in your browser settings, or type the barcode digits." : "Couldn't start the camera. Type the barcode digits instead.";
    });
  }

  /* ---------- events ---------- */
  $("q").addEventListener("input", function () { $("product").innerHTML = ""; $("off").innerHTML = ""; renderList(); });
  $("f").addEventListener("submit", function (e) { e.preventDefault(); $("q").blur(); run($("q").value); });
  $("chips").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return; kind = b.dataset.k;
    Array.prototype.forEach.call($("chips").children, function (c) { c.setAttribute("aria-pressed", c === b); }); renderList();
  });
  $("recent").addEventListener("click", function (e) { var b = e.target.closest("button[data-r]"); if (!b) return; $("q").value = b.dataset.r; run(b.dataset.r); });
  $("scan").addEventListener("click", startScan);
  $("stop").addEventListener("click", stopScan);
  document.addEventListener("visibilitychange", function () { if (document.hidden) stopScan(); });

  var sel = $("state");
  sel.innerHTML = '<option value="">Anywhere in the US</option>' + Object.keys(STATES).map(function (k) { return '<option value="' + k + '">' + STATES[k] + "</option>"; }).join("");
  sel.value = state;
  sel.addEventListener("change", function () { state = sel.value; try { localStorage.setItem(SK, state); } catch (e) {} renderList(); });
  showR(); renderList();
  if ("serviceWorker" in navigator) window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); });
})();
