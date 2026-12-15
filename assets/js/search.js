// Client-side search for the installer guide (no server, works on GitHub Pages).
// The index (search.json) holds every chapter; each chapter is split into
// sections at its headings, and a result links to the page with a text
// fragment (#:~:text=) so the browser scrolls to the section heading.
(function () {
  "use strict";

  var script = document.currentScript;
  var indexUrl = script.getAttribute("data-index");
  var input = document.getElementById("search-input");
  var statusEl = document.getElementById("search-status");
  var list = document.getElementById("search-results");
  if (!input || !list) return;

  var MAX_RESULTS = 30;
  var SNIPPET_RADIUS = 70;
  var sections = null;

  // Persian and Arabic forms of the same letter, and Persian/Arabic digits,
  // match each other; a ZWNJ (half space) is optional between any two letters.
  var EQUIV = {
    "ی": "یيى", "ي": "یيى", "ى": "یيى",
    "ک": "کك", "ك": "کك",
    "ا": "اآأإ", "آ": "اآأإ", "أ": "اآأإ", "إ": "اآأإ",
    "ه": "هةۀ", "ة": "هةۀ", "ۀ": "هةۀ",
    "و": "وؤ", "ؤ": "وؤ"
  };
  var DIGITS = ["0۰٠", "1۱١", "2۲٢", "3۳٣", "4۴٤", "5۵٥", "6۶٦", "7۷٧", "8۸٨", "9۹٩"];

  function escapeRe(ch) {
    return ch.replace(/[.*+?^${}()|[\]\\\/-]/g, "\\$&");
  }

  function charClass(ch) {
    if (EQUIV[ch]) return "[" + EQUIV[ch] + "]";
    for (var d = 0; d < DIGITS.length; d++) {
      if (DIGITS[d].indexOf(ch) !== -1) return "[" + DIGITS[d] + "]";
    }
    return escapeRe(ch);
  }

  function termPattern(term) {
    var chars = Array.from(term.replace(/[‌ً-ٰٟ]/g, ""));
    var pattern = chars.map(charClass).join("‌?");
    // A Latin term matches at the start of a word only: "IP" must not match "DIP".
    return /^[A-Za-z0-9]/.test(chars[0] || "") ? "(?<![A-Za-z0-9_])" + pattern : pattern;
  }

  function terms(query) {
    return query.trim().split(/[\s‌]+/).filter(function (t) { return t.length > 0; });
  }

  function cleanText(text) {
    return text
      .replace(/@@SVG@@[\s\S]*?@@\/SVG@@/g, " ")    // labels of inline SVG diagrams
      .replace(/\{%[\s\S]*?%\}/g, " ")              // Liquid tags of raw Markdown
      .replace(/<!--[\s\S]*?-->/g, " ")             // HTML comments (TODO notes)
      .replace(/<[^>]+>/g, " ")                     // tags left in raw Markdown
      .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")        // Markdown images
      .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")      // Markdown links -> text
      .replace(/[*`|>#]+/g, " ")                    // Markdown marks; keep _ of codes like FAILED_INVALID_USER
      .replace(/^-{3,}$/gm, " ")
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, "\"")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Split one page into sections: [{heading, text}].
  function splitPage(page) {
    var out = [];
    var body = page.body || "";
    var parts;
    if (body.indexOf("@@H") !== -1) {
      // Rendered HTML: headings were marked as @@Hn@@ text @@/H@@
      parts = body.split(/@@H[1-3]@@/);
      out.push({ heading: "", text: parts[0] });
      for (var i = 1; i < parts.length; i++) {
        var end = parts[i].indexOf("@@/H@@");
        out.push({ heading: parts[i].slice(0, end), text: parts[i].slice(end + 6) });
      }
    } else {
      // Raw Markdown: headings are lines that start with #, ## or ###
      var current = { heading: "", text: "" };
      body.split("\n").forEach(function (line) {
        var m = /^#{1,3}\s+(.*)$/.exec(line);
        if (m) {
          out.push(current);
          current = { heading: m[1], text: "" };
        } else {
          current.text += line + "\n";
        }
      });
      out.push(current);
    }
    return out
      .map(function (s) {
        return { page: page.title, url: page.url, heading: cleanText(s.heading), text: cleanText(s.text) };
      })
      .filter(function (s) { return s.heading || s.text; });
  }

  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function highlight(text, regexes) {
    var html = escapeHtml(text);
    regexes.forEach(function (re) {
      var g = new RegExp(re.source, "gi");
      // Do not touch the inside of <mark> tags already added for another term.
      html = html.replace(/(<mark>.*?<\/mark>)|([^<]+)/g, function (all, marked, plain) {
        if (marked) return marked;
        return plain.replace(g, function (m) { return "<mark>" + m + "</mark>"; });
      });
    });
    return html;
  }

  function snippet(text, regex) {
    var m = regex.exec(text);
    var at = m ? m.index : 0;
    var start = Math.max(0, at - SNIPPET_RADIUS);
    var end = Math.min(text.length, at + SNIPPET_RADIUS * 2);
    return (start > 0 ? "… " : "") + text.slice(start, end) + (end < text.length ? " …" : "");
  }

  function fragmentUrl(section) {
    if (!section.heading || section.heading === section.page) return section.url;
    var t = encodeURIComponent(section.heading).replace(/-/g, "%2D");
    return section.url + "#:~:text=" + t;
  }

  function run(query) {
    var ts = terms(query);
    list.innerHTML = "";
    if (ts.length === 0) {
      statusEl.textContent = "";
      return;
    }
    var regexes = ts.map(function (t) { return new RegExp(termPattern(t), "i"); });
    var hits = [];
    sections.forEach(function (s, order) {
      var all = s.page + " " + s.heading + " " + s.text;
      for (var i = 0; i < regexes.length; i++) {
        if (!regexes[i].test(all)) return;
      }
      var score = 0;
      regexes.forEach(function (re) {
        if (re.test(s.heading)) score += 10;
        if (re.test(s.page)) score += 3;
        var g = new RegExp(re.source, "gi");
        score += Math.min((s.text.match(g) || []).length, 5);
      });
      hits.push({ s: s, score: score, order: order });
    });
    hits.sort(function (a, b) { return b.score - a.score || a.order - b.order; });

    if (hits.length === 0) {
      statusEl.textContent = "نتیجه‌ای پیدا نشد. کلمه‌ی کوتاه‌تر یا نام دیگری را امتحان کنید.";
      return;
    }
    statusEl.textContent = hits.length > MAX_RESULTS
      ? hits.length + " نتیجه. " + MAX_RESULTS + " نتیجه‌ی اول نمایش داده می‌شود."
      : hits.length + " نتیجه.";

    hits.slice(0, MAX_RESULTS).forEach(function (h) {
      var s = h.s;
      var li = document.createElement("li");
      var where = s.heading && s.heading !== s.page ? s.page + " › " + s.heading : s.page;
      var textRe = regexes.filter(function (re) { return re.test(s.text); })[0] || regexes[0];
      li.innerHTML =
        '<a class="search-hit-title" href="' + escapeHtml(fragmentUrl(s)) + '">' + highlight(where, regexes) + "</a>" +
        '<p class="search-hit-snippet">' + highlight(snippet(s.text, textRe), regexes) + "</p>";
      list.appendChild(li);
    });
  }

  function load() {
    statusEl.textContent = "در حال بارگذاری…";
    return fetch(indexUrl)
      .then(function (r) {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      })
      .then(function (pages) {
        sections = [];
        pages.forEach(function (p) { sections = sections.concat(splitPage(p)); });
        statusEl.textContent = "";
      })
      .catch(function () {
        statusEl.textContent = "فهرست جست‌وجو بارگذاری نشد. صفحه را دوباره باز کنید.";
      });
  }

  var timer = null;
  function onInput() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (sections) run(input.value);
      var url = new URL(window.location.href);
      if (input.value.trim()) url.searchParams.set("q", input.value.trim());
      else url.searchParams.delete("q");
      history.replaceState(null, "", url);
    }, 150);
  }

  input.addEventListener("input", onInput);
  var q = new URL(window.location.href).searchParams.get("q") || "";
  input.value = q;
  input.focus();
  load().then(function () {
    if (sections && q) run(q);
  });
})();
