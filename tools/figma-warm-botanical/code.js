// Plugin Figma lokal: migrasi palet GSM K2 dari Teal/Cool Slate ke Warm Botanical Green (D-024).
// Perintah "cek" hanya melaporkan; "terapkan" mengubah. Token status gizi (Permenkes 2/2020) tidak disentuh
// karena hex-nya tidak ada di peta di bawah. Ctrl/Cmd+Z membatalkan perubahan bila perlu.

// Hex lama -> hex baru (huruf besar, tanpa #). bg/surface #FFFFFF tetap, jadi tidak dimasukkan.
var MAP = {
  FAFCFC: "F7FAF7", // bg/page
  E6F4F3: "E4F1E8", // bg/subtle
  FFE9DF: "F8F3E8", // bg/warm
  "1F2D3D": "1A2620", // text/primary
  "5B6B7A": "53665C", // text/secondary
  "0E7C7B": "247150", // text/brand
  "0A5F5E": "1D5C42", // action/primary
  D5DDE5: "D4E0D8", // border/default
  "7B8A99": "768A7F", // border/strong
  FFC857: "67B98A", // accent/highlight
  FF8A65: "D9896C", // accent/warm
};

// Label baru di frame "Warna semantik", dicari dari hex lama di awal teks.
var LABELS = {
  FAFCFC: "#F7FAF7 · Latar halaman",
  E6F4F3: "#E4F1E8 · Hero, highlight tenang",
  FFE9DF: "#F8F3E8 · Tips, sapaan (Warm Oat)",
  "1F2D3D": "#1A2620 · Teks utama",
  "5B6B7A": "#53665C · Teks pendukung (6,1:1)",
  "0E7C7B": "#247150 · Link, angka utama (5,9:1)",
  "0A5F5E": "#1D5C42 · Tombol utama (teks putih 7,9:1)",
  D5DDE5: "#D4E0D8 · Divider, kartu",
  "7B8A99": "#768A7F · Border input (3,7:1)",
  FFC857: "#67B98A · Ilustrasi/fill saja, BUKAN teks",
  FF8A65: "#D9896C · Ilustrasi/fill saja, BUKAN teks",
};

// Nama primitives lama -> baru.
var PRIMITIVE_RENAMES = [
  [/^teal\//i, "botanical/"],
  [/^slate\//i, "moss/"],
  [/^coral\//i, "terracotta/"],
  [/^peach\//i, "oat/"],
];

// Teks sub-judul "Warna semantik": (teal/600, coral/400, ...) -> (botanical/600, terracotta/400, ...).
var TEXT_RENAMES = [
  [/teal\//g, "botanical/"],
  [/coral\//g, "terracotta/"],
  [/slate\//g, "moss/"],
];

var apply = figma.command === "terapkan";
var report = {
  variables: [],
  renamed: [],
  collections: [],
  styles: [],
  paints: {},
  labels: [],
  subtitles: [],
  leftovers: [],
  skipped: [],
};

function toHex(c) {
  function h(v) {
    var s = Math.round(v * 255).toString(16).toUpperCase();
    return s.length === 1 ? "0" + s : s;
  }
  return h(c.r) + h(c.g) + h(c.b);
}

function fromHex(hex) {
  return {
    r: parseInt(hex.slice(0, 2), 16) / 255,
    g: parseInt(hex.slice(2, 4), 16) / 255,
    b: parseInt(hex.slice(4, 6), 16) / 255,
  };
}

function isRgb(v) {
  return v && typeof v === "object" && "r" in v && "g" in v && "b" in v;
}

/** Mengembalikan salinan paint dengan warna baru, atau null bila tidak ada yang perlu diganti. */
function migratePaint(paint) {
  if (paint.type === "SOLID") {
    if (paint.boundVariables && paint.boundVariables.color) return null; // ikut variabel
    var next = MAP[toHex(paint.color)];
    if (!next) return null;
    return Object.assign({}, paint, { color: fromHex(next) });
  }
  if (paint.type && paint.type.indexOf("GRADIENT") === 0) {
    var changed = false;
    var stops = paint.gradientStops.map(function (s) {
      var n = MAP[toHex(s.color)];
      if (!n) return s;
      changed = true;
      var c = fromHex(n);
      return Object.assign({}, s, { color: { r: c.r, g: c.g, b: c.b, a: s.color.a } });
    });
    return changed ? Object.assign({}, paint, { gradientStops: stops }) : null;
  }
  return null;
}

function migratePaints(paints) {
  if (!Array.isArray(paints)) return null;
  var changed = false;
  var out = paints.map(function (p) {
    var n = migratePaint(p);
    if (n) changed = true;
    return n || p;
  });
  return changed ? out : null;
}

function count(page) {
  report.paints[page] = (report.paints[page] || 0) + 1;
}

async function loadFonts(node) {
  var fonts = node.getRangeAllFontNames(0, node.characters.length);
  for (var i = 0; i < fonts.length; i++) await figma.loadFontAsync(fonts[i]);
}

async function migrateVariables() {
  var collections = await figma.variables.getLocalVariableCollectionsAsync();
  for (var i = 0; i < collections.length; i++) {
    var col = collections[i];
    if (/primitive/i.test(col.name) && !col.hiddenFromPublishing) {
      report.collections.push(col.name + ": disembunyikan dari publishing");
      if (apply) col.hiddenFromPublishing = true;
    }
  }
  var vars = await figma.variables.getLocalVariablesAsync("COLOR");
  for (var j = 0; j < vars.length; j++) {
    var v = vars[j];
    var modes = Object.keys(v.valuesByMode);
    for (var k = 0; k < modes.length; k++) {
      var value = v.valuesByMode[modes[k]];
      if (!isRgb(value)) continue; // alias ke variabel lain: ikut berubah otomatis
      var next = MAP[toHex(value)];
      if (!next) continue;
      report.variables.push(v.name + ": #" + toHex(value) + " -> #" + next);
      if (apply) {
        var c = fromHex(next);
        v.setValueForMode(modes[k], { r: c.r, g: c.g, b: c.b, a: "a" in value ? value.a : 1 });
      }
    }
    for (var r = 0; r < PRIMITIVE_RENAMES.length; r++) {
      if (PRIMITIVE_RENAMES[r][0].test(v.name)) {
        var name = v.name.replace(PRIMITIVE_RENAMES[r][0], PRIMITIVE_RENAMES[r][1]);
        report.renamed.push(v.name + " -> " + name);
        if (apply) v.name = name;
        break;
      }
    }
  }
}

async function migrateStyles() {
  var styles = await figma.getLocalPaintStylesAsync();
  for (var i = 0; i < styles.length; i++) {
    var next = migratePaints(styles[i].paints);
    if (!next) continue;
    report.styles.push(styles[i].name);
    if (apply) styles[i].paints = next;
  }
}

async function migrateText(node, pageName) {
  var text = node.characters;
  var m = /^\s*#([0-9A-Fa-f]{6})\b/.exec(text);
  var newText = null;
  if (m && LABELS[m[1].toUpperCase()]) {
    // Label border/brand atau hover memakai hex yang sama dengan text/brand: ganti hex saja.
    newText = /border|hover/i.test(text)
      ? text.replace(m[0], m[0].replace(m[1], MAP[m[1].toUpperCase()]))
      : LABELS[m[1].toUpperCase()];
    if (newText !== text) report.labels.push(pageName + " / " + node.name + ": \"" + text + "\" -> \"" + newText + "\"");
  } else if (/teal\/|coral\//.test(text)) {
    newText = text;
    for (var i = 0; i < TEXT_RENAMES.length; i++) newText = newText.replace(TEXT_RENAMES[i][0], TEXT_RENAMES[i][1]);
    report.subtitles.push(pageName + " / " + node.name + ": \"" + text + "\" -> \"" + newText + "\"");
  }
  if (apply && newText && newText !== text) {
    if (node.hasMissingFont) {
      report.skipped.push(pageName + " / " + node.name + ": font tidak tersedia, teks tidak diubah");
      return;
    }
    await loadFonts(node);
    node.characters = newText;
  }
}

async function migrateTextFills(node, pageName) {
  if (node.fills !== figma.mixed) return false;
  var segments = node.getStyledTextSegments(["fills"]);
  var changed = false;
  for (var i = 0; i < segments.length; i++) {
    var next = migratePaints(segments[i].fills);
    if (!next) continue;
    changed = true;
    if (apply) {
      if (node.hasMissingFont) {
        report.skipped.push(pageName + " / " + node.name + ": font tidak tersedia, warna teks campuran dilewati");
        return changed;
      }
      await loadFonts(node);
      node.setRangeFills(segments[i].start, segments[i].end, next);
    }
  }
  return changed;
}

async function migrateNode(node, pageName) {
  var touched = false;
  if ("fills" in node) {
    if (node.type === "TEXT" && node.fills === figma.mixed) {
      touched = (await migrateTextFills(node, pageName)) || touched;
    } else {
      var fills = migratePaints(node.fills);
      if (fills) {
        touched = true;
        if (apply) {
          if (node.type === "TEXT") await loadFonts(node);
          node.fills = fills;
        }
      }
    }
  }
  if ("strokes" in node) {
    var strokes = migratePaints(node.strokes);
    if (strokes) {
      touched = true;
      if (apply) node.strokes = strokes;
    }
  }
  if (touched) count(pageName);
  if (node.type === "TEXT") await migrateText(node, pageName);
}

function hasOldHex(node) {
  function inPaints(paints) {
    if (!Array.isArray(paints)) return false;
    return paints.some(function (p) {
      if (p.type === "SOLID") return !(p.boundVariables && p.boundVariables.color) && !!MAP[toHex(p.color)];
      if (p.gradientStops) return p.gradientStops.some(function (s) { return !!MAP[toHex(s.color)]; });
      return false;
    });
  }
  return ("fills" in node && inPaints(node.fills)) || ("strokes" in node && inPaints(node.strokes));
}

async function run() {
  await figma.loadAllPagesAsync();
  await migrateVariables();
  await migrateStyles();
  var pages = figma.root.children;
  var instanceNodes = [];
  for (var i = 0; i < pages.length; i++) {
    var page = pages[i];
    var nodes = page.findAll(function () { return true; });
    for (var j = 0; j < nodes.length; j++) {
      var node = nodes[j];
      // Instance diproses belakangan: setelah komponen induk diubah, sisa hex lama di instance = override.
      if (node.type === "INSTANCE" || isInsideInstance(node)) {
        instanceNodes.push({ node: node, page: page.name });
        continue;
      }
      await migrateNode(node, page.name);
    }
  }
  for (var n = 0; n < instanceNodes.length; n++) {
    var item = instanceNodes[n];
    if (!apply || hasOldHex(item.node)) await migrateNode(item.node, item.page);
  }
  // Pindai ulang: node yang masih memakai hex lama (dalam mode cek = semua yang akan diubah).
  for (var p = 0; p < pages.length; p++) {
    var all = pages[p].findAll(hasOldHex);
    for (var q = 0; q < all.length; q++) {
      if (report.leftovers.length < 200) report.leftovers.push(pages[p].name + " / " + all[q].name + " (" + all[q].type + ")");
    }
  }
  show();
}

function isInsideInstance(node) {
  var p = node.parent;
  while (p && p.type !== "PAGE") {
    if (p.type === "INSTANCE") return true;
    p = p.parent;
  }
  return false;
}

function section(title, items) {
  return "\n## " + title + " (" + items.length + ")\n" + (items.length ? items.join("\n") : "-") + "\n";
}

function show() {
  var paintLines = Object.keys(report.paints).map(function (k) { return k + ": " + report.paints[k] + " node"; });
  var text =
    (apply ? "# HASIL: palet Warm Botanical Green diterapkan" : "# CEK: belum ada yang diubah") +
    "\n" +
    section("Variabel warna", report.variables) +
    section("Primitives diganti nama", report.renamed) +
    section("Koleksi", report.collections) +
    section("Paint style", report.styles) +
    section("Warna langsung (hex) per halaman", paintLines) +
    section("Label hex di GSM", report.labels) +
    section("Sub-judul", report.subtitles) +
    section("Dilewati", report.skipped) +
    section(apply ? "MASIH memakai hex lama (cek manual)" : "Node yang memakai hex lama", report.leftovers);
  var html =
    '<style>body{font:12px/1.5 Inter,sans-serif;margin:0;padding:12px}pre{white-space:pre-wrap;margin:0 0 8px}' +
    "button{padding:8px 12px}</style>" +
    "<pre id=r></pre><button id=c>Salin laporan</button>" +
    "<script>var t=" +
    JSON.stringify(text).replace(/</g, "\\u003c") +
    ";document.getElementById('r').textContent=t;document.getElementById('c').onclick=function(){" +
    "var a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();" +
    "document.execCommand('copy');a.remove();this.textContent='Tersalin';};</script>";
  figma.showUI(html, { width: 520, height: 600, title: apply ? "Hasil migrasi" : "Cek migrasi" });
  figma.notify(apply ? "Selesai. Lihat laporan." : "Cek selesai, belum ada yang diubah.");
}

run().catch(function (e) {
  figma.closePlugin("Gagal: " + (e && e.message ? e.message : String(e)));
});
