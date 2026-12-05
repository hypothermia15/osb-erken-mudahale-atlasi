import {
  buildModelVisualPreview,
  buildPathwayFlowSvg,
  buildDecisionTreeSvg,
  renderVisualCardsStudio,
} from "./visuals.js?v=3.1";

const STORAGE_KEY = "osb_erken_mudahale_atlasi_v3";

const SPECTRUM_VISUALS = {
  behavioral: {
    img: "assets/img/spectrum-behavioral.jpg",
    alt: "Yapılandırılmış masa üstü ahşap bloklar ve görsel destek kartları illüstrasyonu",
    tagline: "Masa başı yapı, görev analizi, görsel çizelge (TEACCH) ve PECS/ADİ",
  },
  ndbi: {
    img: "assets/img/spectrum-ndbi.jpg",
    alt: "Ebeveyn ve küçük çocuğun evde baloncuk oyunuyla ortak dikkat paylaştığı illüstrasyon",
    tagline: "Doğal oyun, ortak dikkat ve günlük rutinler içinde öğrenme",
  },
  developmental: {
    img: "assets/img/spectrum-developmental.jpg",
    alt: "Ebeveynin çocukla göz hizasında resimli kitap okuduğu sıcak etkileşim illüstrasyonu",
    tagline: "Duyarlı ebeveyn-çocuk etkileşimi, paylaşılan duygu ve ebeveyn koçluğu",
  },
};

const STUDIO_STATE = {
  firstId: "dis",
  thenId: "oyun",
  firstCustom: "",
  thenCustom: "",
  pecsStrip: ["su"],
};
const LEGACY_STORAGE_KEY = "osb_erken_mudahale_atlasi_v2";

const TR_MAP = {
  "İ": "i", "I": "i", "ı": "i", "Ğ": "g", "ğ": "g",
  "Ü": "u", "ü": "u", "Ş": "s", "ş": "s", "Ö": "o", "ö": "o", "Ç": "c", "ç": "c",
};

const GOAL_LABELS = {
  joint: "Ortak dikkat & oyun",
  language: "İşlevsel iletişim / dil",
  behavior: "Geçiş & davranış düzenleme",
  peer: "Akran & kreş/okul uyumu",
  adaptive: "Öz-bakım & bilişsel beceri",
  parent: "Ebeveyn etkileşimi & bağ",
};

const ACCESS_LABELS = {
  low: "Kısıtlı erişim / ilçe / düşük bütçe",
  medium: "Orta (haftada 2–4 saat + ev)",
  high: "Yüksek (yoğun ekip / kaynaştırma)",
};

const VERBAL_LABELS = {
  preverbal: "Söz öncesi / minimal sözel",
  words: "Tek kelimeler – 2 kelimelik",
  sentences: "Cümle kurabiliyor",
};

const FLAG_LABELS = {
  sensory: "Duyusal hassasiyet",
  tantrums: "Geçiş / öfke krizleri",
  burnout: "Ebeveyn tükenmişliği",
  sleep: "Dirençli uyku sorunu",
  adhd: "DEHB / aşırı hareketlilik",
};

const RADAR_SHORT_LABELS = {
  jointAttention: "Ortak Dikkat",
  language: "Dil / İletişim",
  socialPlay: "Sosyal / Oyun",
  adaptive: "Uyumsal",
  cognition: "Bilişsel",
  parentSync: "Ebeveyn",
  rctRigor: "RKÇ Gücü",
};

const RADAR_SERIES_COLORS = [
  "var(--spec-ndbi)",
  "var(--spec-behavioral)",
  "var(--spec-developmental)",
];

function norm(s) {
  let out = "";
  for (const ch of String(s || "")) out += TR_MAP[ch] ?? ch;
  return out.toLowerCase().trim();
}

function esc(s) {
  return String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function safeUrl(u) {
  const s = (u || "").trim();
  return /^https?:\/\//i.test(s) ? s : "";
}

function $(id) {
  return document.getElementById(id);
}

function toast(msg) {
  const r = $("toast-region");
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = msg;
  r.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transition = "opacity 0.2s";
    setTimeout(() => el.remove(), 220);
  }, 2400);
}

async function copyText(text, successMsg) {
  try {
    await navigator.clipboard.writeText(text);
    toast(successMsg);
  } catch {
    toast("Pano kopyalama bu ortamda engelli; metni elle seçebilirsiniz.");
  }
}

function detectInitialTheme() {
  for (const k of [STORAGE_KEY, LEGACY_STORAGE_KEY]) {
    try {
      const raw = localStorage.getItem(k);
      if (raw) {
        const p = JSON.parse(raw);
        if (p.theme === "dark" || p.theme === "sepia" || p.theme === "light") return p.theme;
      }
    } catch {}
  }
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return { theme: detectInitialTheme(), fontScale: 1, caseAnswers: {}, d90Done: {}, medEvalDone: {} };
    const p = JSON.parse(raw);
    return {
      theme: p.theme || detectInitialTheme(),
      fontScale: Number(p.fontScale) || 1,
      caseAnswers: p.caseAnswers || {},
      d90Done: p.d90Done || {},
      medEvalDone: p.medEvalDone || {},
    };
  } catch {
    return { theme: detectInitialTheme(), fontScale: 1, caseAnswers: {}, d90Done: {}, medEvalDone: {} };
  }
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE));
  } catch {}
}

let DATA = null;
let SPECTRUMS = new Map();
let MODELS = new Map();
let REFS = new Map();
let STATE = loadState();

let MAP_FILTERS = { spectrum: "all", ageBand: "all", evidence: "all", q: "" };
let HM_SORT = { key: null, dir: "desc" };
let RF_FILTERS = { sev: "all", q: "" };
let TOOLS_FILTERS = { role: "all", q: "" };
let CASES_CAT = "all";
let PATHWAY_SUBTAB = "pathway";
let BIB_QUERY = "";
let ACTIVE_CASE_ID = null;
let MODAL_MODEL_ID = null;
let CMDK_OPEN = false;
let CMDK_INDEX = 0;
let CMDK_HITS = [];

let WIZARD = {
  age: "18-36",
  verbal: "preverbal",
  goals: new Set(["joint", "language"]),
  access: "medium",
  flags: new Set(),
};

const THEME_ORDER = ["light", "sepia", "dark"];
const THEME_META = {
  light: { ico: "☀", lbl: "Açık", color: "#f7f5f0" },
  sepia: { ico: "◐", lbl: "Sepya", color: "#f3ead8" },
  dark: { ico: "☾", lbl: "Koyu", color: "#0b1117" },
};
const FONT_SCALES = [1, 1.1, 1.2];

function applyTheme(t) {
  STATE.theme = THEME_ORDER.includes(t) ? t : "light";
  const m = THEME_META[STATE.theme];
  document.documentElement.setAttribute("data-theme", STATE.theme);
  $("theme-icon").textContent = m.ico;
  $("theme-label").textContent = m.lbl;
  const mt = $("meta-theme-color");
  if (mt) mt.setAttribute("content", m.color);
  saveState();
}

function applyFontScale(scale) {
  const val = FONT_SCALES.includes(Number(scale)) ? Number(scale) : 1;
  STATE.fontScale = val;
  document.documentElement.style.setProperty("--font-scale", String(val));
  const btn = $("font-toggle");
  if (btn) {
    btn.classList.toggle("scaled", val > 1);
    btn.title = `Yazı boyutu: %${Math.round(val * 100)}`;
  }
  saveState();
}

function syncBodyModalLock() {
  document.body.classList.toggle("modal-open", Boolean(MODAL_MODEL_ID || CMDK_OPEN));
}

function centerHorizontalItem(el) {
  if (!el || typeof el.scrollIntoView !== "function") return;
  try {
    el.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  } catch {}
}

function switchTab(tab, updateHash = true) {
  const valid = ["map", "wizard", "compare", "cases", "redflags", "pathway"];
  if (!valid.includes(tab)) tab = "map";
  let activeBtn = null;
  document.querySelectorAll(".nav-btn").forEach((b) => {
    const isAct = b.dataset.tab === tab;
    b.classList.toggle("active", isAct);
    if (isAct) activeBtn = b;
  });
  centerHorizontalItem(activeBtn);
  valid.forEach((v) => $(`view-${v}`).classList.toggle("hidden", v !== tab));
  if (tab === "wizard") renderWizardResults();
  if (tab === "compare") renderCompareView();
  if (tab === "cases") renderCasesView();
  if (tab === "redflags") renderRedFlagsAndPharm();
  if (tab === "pathway") renderPathwayHub();
  if (updateHash) {
    try {
      history.replaceState(null, "", `#${tab}`);
    } catch {}
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function evidenceBadgeClass(tag) {
  if (tag === "strong" || tag === "strong-caveat") return "badge-ev-strong";
  if (tag === "moderate" || tag === "moderate-strong") return "badge-ev-moderate";
  return "badge-ev-emerging";
}

function evidenceShortLabel(tag) {
  if (tag === "strong") return "Güçlü Kanıt";
  if (tag === "strong-caveat") return "Güçlü (RKÇ kısıtlı)";
  if (tag === "moderate-strong") return "Orta–Güçlü Kanıt";
  if (tag === "moderate") return "Orta Kanıt";
  return "Gelişmekte";
}

function evidenceMatchesFilter(tag, filter) {
  if (filter === "all") return true;
  if (filter === "strong") return tag === "strong" || tag === "strong-caveat";
  if (filter === "moderate") return tag === "moderate" || tag === "moderate-strong";
  return tag === "emerging";
}

function hmGlyph(val) {
  if (val >= 3) return `<span class="hm-cell-pill hm-lvl-3" title="Güçlü kanıt / ana hedef">●●●</span>`;
  if (val === 2) return `<span class="hm-cell-pill hm-lvl-2" title="Orta düzey kanıt">●●○</span>`;
  return `<span class="hm-cell-pill hm-lvl-1" title="Sınırlı / gelişmekte / ikincil">●○○</span>`;
}

/* ==================== PURE SVG 7-AXIS EVIDENCE RADAR CHART ==================== */

function buildRadarSvg(modelsList, options = {}) {
  const keys = DATA.outcomesMeta.map((o) => o.key);
  const n = keys.length;
  const cx = 155;
  const cy = 142;
  const maxR = options.radius || 84;
  const labelR = maxR + 24;

  const pt = (idx, scale) => {
    const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
    return [cx + Math.cos(angle) * maxR * scale, cy + Math.sin(angle) * maxR * scale];
  };

  const gridPolys = [1 / 3, 2 / 3, 1]
    .map((lv) => {
      const pts = keys.map((_, i) => pt(i, lv).map((v) => v.toFixed(1)).join(",")).join(" ");
      return `<polygon class="radar-grid-poly" points="${pts}" />`;
    })
    .join("");

  const axes = keys
    .map((k, i) => {
      const [x2, y2] = pt(i, 1);
      const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      const lx = cx + Math.cos(angle) * labelR;
      const ly = cy + Math.sin(angle) * labelR;
      const anchor = Math.abs(Math.cos(angle)) < 0.2 ? "middle" : Math.cos(angle) > 0 ? "start" : "end";
      const dy = Math.sin(angle) > 0.65 ? "0.9em" : Math.sin(angle) < -0.65 ? "-0.2em" : "0.35em";
      return `
        <line class="radar-axis-line" x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" />
        <text class="radar-axis-label" x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" dy="${dy}">${esc(RADAR_SHORT_LABELS[k] || k)}</text>
      `;
    })
    .join("");

  const series = modelsList
    .map((m, idx) => {
      const color =
        modelsList.length === 1
          ? `var(--spec-${m.spectrum})`
          : RADAR_SERIES_COLORS[idx % RADAR_SERIES_COLORS.length];
      const coords = keys.map((k, i) => pt(i, (m.outcomesMatrix[k] || 1) / 3));
      const pts = coords.map((c) => `${c[0].toFixed(1)},${c[1].toFixed(1)}`).join(" ");
      const dots = coords
        .map((c, i) => {
          const val = m.outcomesMatrix[keys[i]] || 1;
          const lbl = RADAR_SHORT_LABELS[keys[i]] || keys[i];
          return `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="3.6" fill="${color}" stroke="var(--surface)" stroke-width="1.3"><title>${esc(m.name)} · ${esc(lbl)}: ${val}/3</title></circle>`;
        })
        .join("");
      return `
        <polygon points="${pts}" fill="${color}" fill-opacity="${modelsList.length === 1 ? "0.24" : "0.14"}" stroke="${color}" stroke-width="2.2" stroke-linejoin="round" />
        ${dots}
      `;
    })
    .join("");

  return `
    <svg class="radar-svg" viewBox="0 0 310 284" role="img" aria-label="7 boyutlu kanıt radar grafiği">
      ${gridPolys}
      ${axes}
      ${series}
    </svg>
  `;
}

/* ==================== TAB 1: AGE AXIS, SORTABLE HEATMAP & 13 MODELS ==================== */

function initMapUI() {
  $("spectrum-key-card").innerHTML = DATA.spectrums
    .map(
      (s) => `
      <div class="spec-key-row">
        <span class="spec-swatch" style="background:${s.color}"></span>
        <div>
          <strong>${esc(s.label)}</strong>
          <p>${esc(s.desc)}</p>
        </div>
      </div>`
    )
    .join("");

  const pills = $("spectrum-pills");
  pills.innerHTML = "";
  const addPill = (id, label, count, color) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "topic-pill" + (MAP_FILTERS.spectrum === id ? " active" : "");
    b.dataset.spec = id;
    b.innerHTML = color
      ? `<span class="dot" style="background:${color}"></span><span>${esc(label)}</span><span class="badge-mono">${count}</span>`
      : `<span>${esc(label)}</span><span class="badge-mono">${count}</span>`;
    b.addEventListener("click", () => {
      MAP_FILTERS.spectrum = id;
      pills.querySelectorAll(".topic-pill").forEach((p) =>
        p.classList.toggle("active", p.dataset.spec === id)
      );
      renderSpectrumShowcase();
      renderMapAndCards();
    });
    pills.appendChild(b);
  };
  addPill("all", "Tümü", DATA.models.length, null);
  for (const s of DATA.spectrums) {
    const cnt = DATA.models.filter((m) => m.spectrum === s.id).length;
    addPill(s.id, s.short, cnt, s.color);
  }

  const ageSel = $("filter-age-band");
  for (const ab of DATA.ageBands) {
    const opt = document.createElement("option");
    opt.value = ab.id;
    opt.textContent = ab.label;
    ageSel.appendChild(opt);
  }
  renderSpectrumShowcase();
}

function renderSpectrumShowcase() {
  const wrap = $("spectrum-showcase");
  if (!wrap) return;
  wrap.innerHTML = DATA.spectrums
    .map((s) => {
      const vis = SPECTRUM_VISUALS[s.id];
      const cnt = DATA.models.filter((m) => m.spectrum === s.id).length;
      const active = MAP_FILTERS.spectrum === s.id;
      return `
        <button type="button" class="spec-card ${active ? "active" : ""}" data-showcase-spec="${esc(s.id)}" style="--sc:${s.color}">
          <div class="spec-card-media">
            <img src="${esc(vis.img)}" alt="${esc(vis.alt)}" loading="lazy" width="960" height="540" />
            <span class="spec-card-count">${cnt} model</span>
          </div>
          <div class="spec-card-body">
            <span class="badge badge-${esc(s.id)}">${esc(s.short)}</span>
            <h3>${esc(s.label)}</h3>
            <p>${esc(vis.tagline)}</p>
          </div>
        </button>`;
    })
    .join("");
}

function getFilteredModels() {
  const q = norm(MAP_FILTERS.q);
  return DATA.models.filter((m) => {
    if (MAP_FILTERS.spectrum !== "all" && m.spectrum !== MAP_FILTERS.spectrum) return false;
    if (MAP_FILTERS.ageBand !== "all" && !m.ageBands.includes(MAP_FILTERS.ageBand)) return false;
    if (!evidenceMatchesFilter(m.evidenceTag, MAP_FILTERS.evidence)) return false;
    if (q) {
      const hay = norm(
        `${m.name} ${m.fullName} ${m.origin} ${m.summary} ${m.corePrinciples.join(" ")} ${m.targetOutcomes.join(" ")} ${m.assessments.join(" ")} ${m.turkeyContext} ${m.bestFor}`
      );
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

function getSortedHeatmapModels(list) {
  if (!HM_SORT.key) return list;
  const k = HM_SORT.key;
  const dir = HM_SORT.dir === "asc" ? 1 : -1;
  const sumScore = (m) =>
    DATA.outcomesMeta.reduce((acc, o) => acc + (m.outcomesMatrix[o.key] || 0), 0);
  return [...list].sort((a, b) => {
    const diff = (a.outcomesMatrix[k] || 0) - (b.outcomesMatrix[k] || 0);
    if (diff !== 0) return diff * dir;
    return (sumScore(b) - sumScore(a));
  });
}

function renderMapAndCards() {
  const list = getFilteredModels();
  $("timeline-count-badge").textContent = `${list.length} / ${DATA.models.length} model`;

  const tl = $("timeline-rows");
  if (list.length === 0) {
    tl.innerHTML = `<p class="muted" style="padding:18px 6px">Seçilen filtrelere uyan model bulunamadı.</p>`;
    $("heatmap-table-wrap").innerHTML = `<p class="muted" style="padding:12px">Gösterilecek model yok.</p>`;
    $("models-grid").innerHTML = "";
    return;
  }

  tl.innerHTML = list
    .map((m) => {
      const spec = SPECTRUMS.get(m.spectrum);
      const left = Math.max(0, Math.min(95, (m.ageMinMonths / 96) * 100));
      const right = Math.max(left + 8, Math.min(100, (m.ageMaxMonths / 96) * 100));
      const width = right - left;
      const barText = width < 30 ? m.ageShort : m.ageLabel;
      return `
        <div class="tl-row" data-open-model="${esc(m.id)}" role="button" tabindex="0" title="${esc(m.name)}: ${esc(m.ageLabel)}">
          <div class="tl-name-wrap">
            <span class="tl-name">${esc(m.name)}</span>
            <span class="tl-meta">${esc(spec.short)} · ${esc(evidenceShortLabel(m.evidenceTag))}</span>
          </div>
          <div class="tl-track">
            <div class="tl-bar" style="left:${left}%;width:${width}%;background:${spec.color}">
              <span class="tl-bar-full">${esc(barText)}</span><span class="tl-bar-short">${esc(m.ageShort || barText)}</span>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  // Sortable 7-domain evidence heatmap
  const hmList = getSortedHeatmapModels(list);
  $("btn-hm-reset-sort").classList.toggle("hidden", !HM_SORT.key);

  $("heatmap-table-wrap").innerHTML = `
    <table class="hm-table">
      <thead>
        <tr>
          <th>Model</th>
          ${DATA.outcomesMeta
            .map((o) => {
              const isSorted = HM_SORT.key === o.key;
              const arrow = isSorted ? (HM_SORT.dir === "desc" ? "▼" : "▲") : "↕";
              return `<th class="hm-sortable ${isSorted ? "sorted" : ""}" data-hm-sort="${esc(o.key)}" title="${esc(o.label)} sütununa göre sırala">${esc(o.label)}<span class="hm-sort-arrow">${arrow}</span></th>`;
            })
            .join("")}
        </tr>
      </thead>
      <tbody>
        ${hmList
          .map((m) => {
            const spec = SPECTRUMS.get(m.spectrum);
            return `
              <tr data-open-model="${esc(m.id)}">
                <td>
                  <strong>${esc(m.name)}</strong>
                  <span class="badge badge-${esc(m.spectrum)}" style="margin-left:6px;font-size:10px;padding:1px 7px">${esc(spec.short)}</span>
                </td>
                ${DATA.outcomesMeta.map((o) => `<td>${hmGlyph(m.outcomesMatrix[o.key] || 1)}</td>`).join("")}
              </tr>`;
          })
          .join("")}
      </tbody>
    </table>
  `;

  $("models-grid").innerHTML = list
    .map((m) => {
      const spec = SPECTRUMS.get(m.spectrum);
      return `
        <article class="model-card">
          <div>
            <div class="model-card-top">
              <span class="badge badge-${esc(m.spectrum)}">${esc(spec.short)}</span>
              <span class="badge ${evidenceBadgeClass(m.evidenceTag)}">${esc(evidenceShortLabel(m.evidenceTag))}</span>
            </div>
            <h3>${esc(m.name)}</h3>
            <p class="model-card-full">${esc(m.fullName)}</p>
            <p class="model-card-summary">${esc(m.summary)}</p>
          </div>
          <div>
            <div class="model-quick-meta">
              <span><strong>Yaş:</strong> ${esc(m.ageLabel)}</span>
              <span><strong>Yoğunluk:</strong> ${esc(m.intensity)}</span>
              <span><strong>Öne çıktığı profil:</strong> ${esc(m.bestFor)}</span>
            </div>
            <div class="model-card-actions">
              <button class="btn btn-primary btn-sm" data-open-model="${esc(m.id)}">Ayrıntı &amp; Aile Anlatımı</button>
              <button class="btn btn-secondary btn-sm" data-quick-compare="${esc(m.id)}">Karşılaştır</button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");
}

/* ==================== TAB 2: CLINICAL MATCHING WIZARD + SMART BEP ==================== */

function scoreModelForWizard(m) {
  let score = 0;
  const reasons = [];

  if (m.ageBands.includes(WIZARD.age)) {
    score += 34;
    reasons.push("Yaş penceresine tam uyumlu");
  } else {
    score -= 20;
  }

  if (m.wizard.verbal.includes(WIZARD.verbal)) {
    score += 18;
    if (WIZARD.verbal === "preverbal" && ["pecs", "jasper", "esdm", "hanen"].includes(m.id)) {
      score += 8;
      reasons.push("Söz öncesi/minimal sözel dönemde yüksek etki");
    }
  }

  const selGoals = [...WIZARD.goals];
  if (selGoals.length > 0) {
    const hits = selGoals.filter((g) => m.wizard.goals.includes(g));
    const ratio = hits.length / selGoals.length;
    score += Math.round(ratio * 28);
    if (hits.length > 0) {
      reasons.push("Hedef: " + hits.map((h) => GOAL_LABELS[h]).join(", "));
    }
  }

  if (m.wizard.access.includes(WIZARD.access)) {
    score += 14;
    if (WIZARD.access === "low") {
      score += 5;
      reasons.push("Düşük maliyet / kısıtlı erişimde uygulanabilir");
    }
  } else if (WIZARD.access === "low" && !m.wizard.access.includes("low")) {
    score -= 12;
  }

  for (const fl of WIZARD.flags) {
    if (m.wizard.flags.includes(fl)) {
      score += 10;
      reasons.push(FLAG_LABELS[fl] + " için güçlü uyum");
    }
  }

  if ((m.outcomesMatrix?.rctRigor || 0) >= 3) {
    score += 5;
    reasons.push("Yüksek RKÇ / kılavuz kanıtı");
  }

  const pct = Math.max(15, Math.min(99, Math.round(score)));
  return { model: m, score: pct, reasons: reasons.slice(0, 4) };
}

function generateSmartGoals() {
  const goals = [];
  if (WIZARD.goals.has("joint")) {
    goals.push("Ortak dikkat: Çocuk sevdiği 3 oyun rutininde ebeveynin işaretini izler ve 12 hafta içinde oturum başına en az 5 kez nesne-yüz arası bakış paylaşımı kurar.");
  }
  if (WIZARD.goals.has("language")) {
    if (WIZARD.verbal === "preverbal") {
      goals.push("İşlevsel iletişim (ADİ/PECS): Çocuk 12 hafta içinde en az 8–10 sevdiği nesneyi/aktiviteyi görsel kart, işaret veya tek kelimeyle öfke krizi olmadan talep eder.");
    } else if (WIZARD.verbal === "words") {
      goals.push("İfade edici dil: Çocuk doğal oyun ve yemek/giyinme rutinlerinde kendiliğinden 2 kelimelik işlevsel kalıpları ('su ver', 'top at') günde ≥10 kez kullanır.");
    } else {
      goals.push("Pragmatik iletişim: Çocuk akran veya yetişkinle sevdiği konu dışında en az 3 karşılıklı sohbet turu sürdürür ve basit duyguları/ipuçlarını adlandırır.");
    }
  }
  if (WIZARD.goals.has("behavior") || WIZARD.flags.has("tantrums")) {
    goals.push("Geçiş ve düzenleme: Ev ve kurumda 'Önce–Sonra' görsel çizelgesi + 2 dakikalık geçiş uyarısıyla etkinlik geçişlerindeki direnç/kriz sıklığı 12 haftada ≥%40 azalır.");
  }
  if (WIZARD.goals.has("peer")) {
    goals.push("Akran katılımı: Yapılandırılmış 10 dakikalık küçük grup oyununda yetişkinin minimal desteğiyle 3 sıra alma döngüsünü tamamlar.");
  }
  if (WIZARD.goals.has("adaptive")) {
    goals.push("Öz-bakım / günlük rutin: Giyinme, el yıkama veya yemek rutininden seçilen 2 beceriyi görsel basamak kartlarıyla fiziksel yardım olmadan %80 tutarlılıkla uygular.");
  }
  if (WIZARD.goals.has("parent") || WIZARD.flags.has("burnout")) {
    goals.push("Ebeveyn etkileşimi: Ebeveyn haftada ≥5 gün, günde 15–20 dk ekransız çocuk liderlikli oyun rutininde bekleme (OWL) ve duyarlı yanıt stratejilerini uygular.");
  }
  if (goals.length < 3) {
    goals.push("Genelleme ve veri takibi: Rehabilitasyon merkezinde çalışılan her beceri için haftalık ilerleme grafiği tutulur ve en az 1 ev ortamı etkinliğine taşınır.");
  }
  return goals.slice(0, 4);
}

function generateBattery() {
  const byAge = {
    "0-18": ["csbs", "ados2", "vineland"],
    "18-36": ["mchat", "ritat", "ados2", "vineland", "boscc"],
    "36-60": ["scq", "ados2", "cars2", "vineland", "boscc"],
    "60-96": ["scq", "ados2", "srs2", "vineland"],
  };
  const ids = byAge[WIZARD.age] || ["ados2", "vineland"];
  return ids.map((id) => DATA.assessmentTools.find((t) => t.id === id)).filter(Boolean);
}

function getWizardShareUrl() {
  const params = new URLSearchParams({
    age: WIZARD.age,
    verbal: WIZARD.verbal,
    goals: [...WIZARD.goals].join(","),
    access: WIZARD.access,
    flags: [...WIZARD.flags].join(","),
  });
  return `${window.location.origin}${window.location.pathname}#wizard?${params.toString()}`;
}

function renderWizardResults() {
  const ranked = DATA.models.map(scoreModelForWizard).sort((a, b) => b.score - a.score);
  const top3 = ranked.slice(0, 3);
  const ageLabel = DATA.ageBands.find((a) => a.id === WIZARD.age)?.label || WIZARD.age;
  const goalsText = [...WIZARD.goals].map((g) => GOAL_LABELS[g]).join(", ") || "Genel gelişim";
  const flagsText = [...WIZARD.flags].map((f) => FLAG_LABELS[f]).join(", ") || "Yok";
  const smartGoals = generateSmartGoals();
  const battery = generateBattery();

  const comorbidAlerts = [];
  if (WIZARD.flags.has("sleep")) {
    comorbidAlerts.push("<strong>Uyku sorunu:</strong> İlk basamak davranışsal uyku hijyeni + tıbbi/demir taraması; dirençli olgularda BAP 2018 / ESCAP 2021 uyarınca melatonin değerlendirilir.");
  }
  if (WIZARD.flags.has("adhd")) {
    comorbidAlerts.push("<strong>DEHB eş tanısı:</strong> Sınıf/ev yapılandırması + işlevsellik belirgin etkileniyorsa BAP 2018 ilkeleriyle ('düşük başla, yavaş çık') metilfenidat/atomoksetin/guanfasin değerlendirilebilir.");
  }
  if (WIZARD.flags.has("tantrums")) {
    comorbidAlerts.push("<strong>Geçiş / öfke krizleri:</strong> Önce ağrı/kabızlık gibi tıbbi nedenler dışlanır, işlevsel davranış analizi (FBA) ve görsel iletişim/geçiş destekleri kurulur; ağır kendine zarar verme (SIB) dışında ilk basamak ilaç değildir (NICE CG170).");
  }
  if (WIZARD.flags.has("burnout")) {
    comorbidAlerts.push("<strong>Ebeveyn tükenmişliği:</strong> Yüksek yoğunluklu katı ev ödevleri yerine düşük baskılı koçluk (PACT/ETEÇOM/Hanen) ve SHM psikososyal desteği önceliklendirilmelidir.");
  }

  const extraSteps = [];
  if (WIZARD.verbal === "preverbal") {
    extraSteps.push("• Minimal sözel çocukta gecikmeden görsel destek / PECS veya ADİ (AAC) değerlendirmesi başlatın (konuşmayı engellemez).");
  }
  if (WIZARD.age === "0-18" || WIZARD.age === "18-36") {
    extraSteps.push("• Kesin tanı etiketini beklemeden evde günde 20–30 dk ekransız ortak oyun ve etkileşim rutinlerini bugün başlatın.");
  }
  if (WIZARD.flags.has("sleep")) {
    extraSteps.push("• Uyku günlüğü + davranışsal uyku hijyeni başlatın; dirençli uykusuzlukta melatonin seçeneğini değerlendirin (BAP 2018).");
  }
  if (WIZARD.flags.has("adhd")) {
    extraSteps.push("• Eşlik eden DEHB belirtilerini okul/ev ölçekleriyle belgeleyin; davranışsal destek yetersizse düşük doz başlangıçlı farmakoterapiyi tartışın.");
  }
  extraSteps.push("• Türkiye akışı: Odyoloji/tıbbi tarama → ÇÖZGER → RAM eğitsel değerlendirme & Özel Eğitim → SHM Danışmanlığı + 3 aylık ÇRS izlemi.");
  extraSteps.push("• Kanıt dışı vaatler (kök hücre, HBOT, şelasyon, GFCF diyet vb.) konusunda aile önceden koruyucu biçimde bilgilendirilmelidir.");

  const clinicalNote =
`OSB Erken Müdahale Klinik Eşleştirme & 12 Haftalık BEP Özeti
------------------------------------------------------------------
Profil: ${ageLabel} | İletişim: ${VERBAL_LABELS[WIZARD.verbal]} | Erişim: ${ACCESS_LABELS[WIZARD.access]}
Öncelikli Hedefler: ${goalsText}
Ek Hassasiyetler / Eş Tanılar: ${flagsText}

Önerilen 1. Basamak Model Kombinasyonu:
1) ${top3[0].model.name} (Uyum %${top3[0].score}) — ${top3[0].model.bestFor}
2) ${top3[1].model.name} (Uyum %${top3[1].score}) — ${top3[1].model.bestFor}
3) ${top3[2].model.name} (Uyum %${top3[2].score}) — ${top3[2].model.bestFor}

12 Haftalık Ölçülebilir BEP / Ev Hedefleri:
${smartGoals.map((g, i) => `${i + 1}. ${g}`).join("\n")}

Önerilen Değerlendirme ve Değişim İzlem Bataryası:
${battery.map((t) => `• ${t.name} (${t.roleLabel}, ${t.age})`).join("\n")}

Klinik Uygulama ve İzlem Notları:
${extraSteps.join("\n")}`;

  $("wizard-results").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap">
      <h3 style="font-size:1.25rem">Bu Profil İçin En Uygun 3 Model</h3>
      <button class="btn btn-secondary btn-sm" id="btn-wiz-compare-top3">İlk 3 Modeli Radar + Matriste Karşılaştır →</button>
    </div>

    ${top3
      .map((entry, idx) => {
        const m = entry.model;
        const spec = SPECTRUMS.get(m.spectrum);
        return `
          <article class="wiz-rec-card ${idx === 0 ? "top-pick" : ""}">
            <div class="wiz-rec-top">
              <div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:6px">
                  <span class="badge badge-mono">#${idx + 1} Öneri</span>
                  <span class="badge badge-${esc(m.spectrum)}">${esc(spec.short)}</span>
                  <span class="badge ${evidenceBadgeClass(m.evidenceTag)}">${esc(evidenceShortLabel(m.evidenceTag))}</span>
                </div>
                <h4 style="margin:0;font-family:var(--font-serif);font-size:1.18rem">${esc(m.name)}</h4>
                <div class="muted" style="font-size:12px">${esc(m.ageLabel)} · ${esc(m.intensity)}</div>
              </div>
              <span class="wiz-score-pill">Uyum %${entry.score}</span>
            </div>
            <div class="wiz-reasons">
              ${entry.reasons.map((r) => `<span class="chip">✓ ${esc(r)}</span>`).join("")}
            </div>
            <p style="margin:6px 0 8px;font-size:13.5px;color:var(--ink-secondary)"><strong>Kombinasyon notu:</strong> ${esc(m.combineWith)}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn btn-primary btn-sm" data-open-model="${esc(m.id)}">Klinik Detay &amp; Radar</button>
              <button class="btn btn-secondary btn-sm" data-open-parent="${esc(m.id)}">Aileye 30 sn Anlatım</button>
            </div>
          </article>
        `;
      })
      .join("")}

    ${
      comorbidAlerts.length > 0
        ? `
          <div class="wiz-comorbid-alert">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px">
              <strong>Eş Tanı &amp; Klinik Hassasiyet Notu (NICE CG170 · BAP 2018)</strong>
              <button type="button" class="btn btn-secondary btn-xs" id="btn-wiz-to-pharm">Hedef Belirti İlaç Rehberi →</button>
            </div>
            <ul class="clean-list" style="margin:0">${comorbidAlerts.map((a) => `<li>${a}</li>`).join("")}</ul>
          </div>`
        : ""
    }

    <div class="wiz-bep-grid">
      <div class="wiz-sub-card">
        <span class="block-label">Otomatik 12 Haftalık SMART Hedefler</span>
        <h4>BEP &amp; Ev Rutini Öneri Hedefleri</h4>
        <ul class="clean-list" style="font-size:13px">${smartGoals.map((g) => `<li>${esc(g)}</li>`).join("")}</ul>
      </div>
      <div class="wiz-sub-card">
        <span class="block-label">Yaşa Uygun Ölçek Bataryası</span>
        <h4>Önerilen Değerlendirme &amp; İzlem Araçları</h4>
        <ul class="clean-list" style="font-size:13px">
          ${battery.map((t) => `<li><strong>${esc(t.name)}</strong> (${esc(t.roleLabel)}, ${esc(t.age)}): ${esc(t.clinicalUse)}</li>`).join("")}
        </ul>
      </div>
    </div>

    <div class="wiz-note-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div>
          <span class="block-label" style="margin-bottom:2px">Hazır Poliklinik Öneri &amp; 12 Haftalık Eylem Planı</span>
          <span class="muted">Aileyle paylaşmak veya eğitim notuna eklemek için kopyalayın / yazdırın</span>
        </div>
        <button class="btn btn-primary btn-sm" id="btn-copy-wiz-note">Planı Kopyala</button>
      </div>
      <pre class="wiz-note-pre">${esc(clinicalNote)}</pre>
    </div>
  `;

  $("btn-wiz-compare-top3").addEventListener("click", () => {
    $("cmp-1").value = top3[0].model.id;
    $("cmp-2").value = top3[1].model.id;
    $("cmp-3").value = top3[2].model.id;
    switchTab("compare");
  });
  $("btn-copy-wiz-note").addEventListener("click", () =>
    copyText(clinicalNote, "12 haftalık klinik eşleştirme ve BEP planı panoya kopyalandı.")
  );
  const pharmJump = $("btn-wiz-to-pharm");
  if (pharmJump) {
    pharmJump.addEventListener("click", () => {
      switchTab("redflags");
      setTimeout(() => $("pharm-guide-section")?.scrollIntoView({ behavior: "smooth" }), 80);
    });
  }
  $("wizard-results").querySelectorAll("[data-open-model]").forEach((b) =>
    b.addEventListener("click", () => openModelModal(b.dataset.openModel, "clinician"))
  );
  $("wizard-results").querySelectorAll("[data-open-parent]").forEach((b) =>
    b.addEventListener("click", () => openModelModal(b.dataset.openParent, "parent"))
  );
}

/* ==================== MODEL MODAL (RADAR + CLINICIAN + 30s PARENT + HOME EXAMPLE) ==================== */

function openModelModal(modelId, initialTab = "clinician") {
  const m = MODELS.get(modelId);
  if (!m) return;
  MODAL_MODEL_ID = modelId;
  const spec = SPECTRUMS.get(m.spectrum);

  $("modal-model-badges").innerHTML = `
    <span class="badge badge-${esc(m.spectrum)}">${esc(spec.label)}</span>
    <span class="badge ${evidenceBadgeClass(m.evidenceTag)}">${esc(m.evidenceLevel)}</span>
  `;
  $("modal-model-title").textContent = m.name;
  $("modal-model-full").textContent = `${m.fullName} — ${m.origin}`;

  const refsHtml = (m.refIds || [])
    .map((rid) => {
      const r = REFS.get(rid);
      if (!r) return "";
      const url = safeUrl(r.url);
      return `<li>${esc(r.citation)} ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="source-link">[${esc(r.idTag)} ↗]</a>` : `<code>${esc(r.idTag)}</code>`}</li>`;
    })
    .join("");

  $("modal-panel-clinician").innerHTML = `
    <div class="modal-block">
      <span class="block-label">Özet ve Uygulama Çerçevesi</span>
      <p style="margin:0 0 8px;font-size:14px">${esc(m.summary)}</p>
      <div class="chip-row">
        <span class="chip"><strong>Yaş:</strong> ${esc(m.ageLabel)}</span>
        <span class="chip"><strong>Ortam:</strong> ${esc(m.setting)}</span>
        <span class="chip"><strong>Yoğunluk:</strong> ${esc(m.intensity)}</span>
      </div>
    </div>

    <div class="modal-block pearl-grid">
      <div class="pearl-box">
        <strong>Hangi Çocukta Özellikle Parlar?</strong>
        ${esc(m.bestFor)}
      </div>
      <div class="pearl-box">
        <strong>Önerilen Kombinasyon</strong>
        ${esc(m.combineWith)}
      </div>
    </div>

    <div class="modal-block">
      <span class="block-label">7 Boyutta Kanıt Radar Profili (Project AIM / Kılavuz Özeti)</span>
      <div class="modal-radar-split">
        <div class="radar-svg-wrap">${buildRadarSvg([m], { radius: 80 })}</div>
        <div class="modal-domain-list">
          ${DATA.outcomesMeta
            .map(
              (o) => `
              <div class="modal-domain-row">
                <span>${esc(o.label)}</span>
                ${hmGlyph(m.outcomesMatrix[o.key] || 1)}
              </div>`
            )
            .join("")}
        </div>
      </div>
    </div>

    <div class="modal-block">
      <span class="block-label">Çekirdek İlkeler ve Teknikler</span>
      <ul class="clean-list">${m.corePrinciples.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
    </div>

    <div class="modal-block">
      <span class="block-label">Güncel Bilimsel Kanıt Özeti</span>
      <div class="callout-box">${esc(m.evidenceNote)}</div>
    </div>

    <div class="modal-block">
      <span class="block-label">Metodolojik ve Klinik Sınırlılıklar</span>
      <p style="margin:0;font-size:13.5px;color:var(--ink-secondary)">${esc(m.limitations)}</p>
    </div>

    <div class="modal-block">
      <span class="block-label">Araştırmalarda Kullanılan Ölçme Araçları</span>
      <div class="chip-row">${m.assessments.map((a) => `<span class="chip">${esc(a)}</span>`).join("")}</div>
    </div>

    <div class="modal-block">
      <span class="block-label">Türkiye'de Uygulanabilirlik</span>
      <p style="margin:0;font-size:13.5px;color:var(--ink-secondary)">${esc(m.turkeyContext)}</p>
    </div>

    <div class="modal-block">
      <span class="block-label">Doğrulanmış Kaynaklar</span>
      <ul class="clean-list" style="font-size:12.5px">${refsHtml}</ul>
    </div>
  `;

  const pitchFullText = `${m.name} — Aile Bilgilendirme Özeti\n\n1. Bu yöntem ne yapar?\n${m.parentPitch.what}\n\n2. Evde ebeveynin rolü nedir?\n${m.parentPitch.homeRole}\n\n3. Ne zaman, nasıl bir ilerleme beklemeliyiz?\n${m.parentPitch.expectation}\n\n4. Bugün evde deneyebileceğiniz 1 somut örnek:\n${m.parentPitch.homeExample}`;

  $("modal-panel-parent").innerHTML = `
    <p class="muted" style="margin-bottom:14px">Poliklinikte aileye jargonsuz, sade ve gerçekçi beklentiyle 30 saniyede aktarabileceğiniz konuşma çerçevesi:</p>
    <div class="parent-card-block">
      <h4>1. Bu yöntem ne yapar?</h4>
      <p>${esc(m.parentPitch.what)}</p>
    </div>
    <div class="parent-card-block">
      <h4>2. Evde ebeveynin rolü nedir?</h4>
      <p>${esc(m.parentPitch.homeRole)}</p>
    </div>
    <div class="parent-card-block">
      <h4>3. Ne zaman, nasıl bir ilerleme beklemeliyiz?</h4>
      <p>${esc(m.parentPitch.expectation)}</p>
    </div>
    <div class="parent-example-block">
      <h4>4. Bugün Evde Deneyebileceğiniz 1 Somut Örnek</h4>
      <p>${esc(m.parentPitch.homeExample)}</p>
    </div>
    ${buildModelVisualPreview(m.id)}
    <button type="button" class="btn btn-primary btn-sm" id="btn-copy-pitch">Aile Açıklamasını + Ev Örneğini Kopyala</button>
  `;

  $("modal-panel-parent").querySelectorAll("[data-jump-visuals]").forEach((btn) =>
    btn.addEventListener("click", () => {
      closeModelModal();
      switchTab("pathway");
      setPathwaySubtab("visuals");
    })
  );

  $("btn-copy-pitch").addEventListener("click", () =>
    copyText(pitchFullText, "Aile bilgilendirme metni ve ev örneği panoya kopyalandı.")
  );

  setModalTab(initialTab);
  $("model-modal").classList.remove("hidden");
  syncBodyModalLock();
}

function setModalTab(tab) {
  document.querySelectorAll(".modal-tab").forEach((b) =>
    b.classList.toggle("active", b.dataset.mtab === tab)
  );
  $("modal-panel-clinician").classList.toggle("hidden", tab !== "clinician");
  $("modal-panel-parent").classList.toggle("hidden", tab !== "parent");
}

function closeModelModal() {
  $("model-modal").classList.add("hidden");
  MODAL_MODEL_ID = null;
  syncBodyModalLock();
}

/* ==================== TAB 3: COMPARE MATRIX + MULTI-MODEL SVG RADAR ==================== */

function initComparePickers() {
  for (const id of ["cmp-1", "cmp-2", "cmp-3"]) {
    const sel = $(id);
    for (const m of DATA.models) {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = `${m.name} (${SPECTRUMS.get(m.spectrum).short})`;
      sel.appendChild(opt);
    }
  }
  $("cmp-1").value = "esdm";
  $("cmp-2").value = "lovaas";
  $("cmp-3").value = "etecom";
}

function renderCompareView() {
  const ids = [$("cmp-1").value, $("cmp-2").value, $("cmp-3").value].filter(Boolean);
  const unique = [...new Set(ids)].map((id) => MODELS.get(id)).filter(Boolean);
  const radarCard = $("compare-radar-card");
  const wrap = $("compare-table-wrap");

  if (unique.length < 2) {
    radarCard.classList.add("hidden");
    wrap.innerHTML = `<p class="muted" style="padding:24px">Karşılaştırma için en az 2 farklı model seçin.</p>`;
    return;
  }

  radarCard.classList.remove("hidden");

  // Compute clinical synthesis
  const overlapMin = Math.max(...unique.map((m) => m.ageMinMonths));
  const overlapMax = Math.min(...unique.map((m) => m.ageMaxMonths));
  const overlapText =
    overlapMin < overlapMax
      ? `${overlapMin} – ${overlapMax} ay (${(overlapMin / 12).toFixed(1).replace(".0", "")}–${(overlapMax / 12).toFixed(1).replace(".0", "")} yaş) aralığında örtüşüyor`
      : "Farklı yaş pencerelerine odaklanıyor — gelişimsel dönemler arası ardışık geçişe uygun";

  const strengthCards = unique
    .map((m, idx) => {
      const topDomains = DATA.outcomesMeta
        .filter((o) => (m.outcomesMatrix[o.key] || 0) >= 3)
        .map((o) => o.label);
      const color = RADAR_SERIES_COLORS[idx % RADAR_SERIES_COLORS.length];
      return `
        <div class="synth-box" style="border-left:3px solid ${color}">
          <strong>${esc(m.name)}</strong>
          <div><strong>Zirve kanıt alanları:</strong> ${esc(topDomains.join(", ") || "Dengeli / orta profil")}</div>
          <div style="margin-top:4px"><strong>Birlikte kullanım:</strong> ${esc(m.combineWith)}</div>
        </div>
      `;
    })
    .join("");

  radarCard.innerHTML = `
    <div class="radar-svg-wrap">
      ${buildRadarSvg(unique, { radius: 86 })}
      <div class="radar-legend">
        ${unique
          .map(
            (m, idx) => `
            <span class="radar-leg-item">
              <span class="radar-leg-swatch" style="background:${RADAR_SERIES_COLORS[idx % RADAR_SERIES_COLORS.length]}"></span>
              ${esc(m.name)}
            </span>`
          )
          .join("")}
      </div>
    </div>
    <div class="compare-synth-col">
      <div>
        <span class="block-label">Otomatik Klinik Farklılık Özeti</span>
        <h3 style="font-size:1.2rem">${unique.map((m) => esc(m.name)).join(" vs ")}</h3>
        <p class="muted" style="margin-top:4px"><strong>Yaş örtüşmesi:</strong> ${esc(overlapText)}</p>
      </div>
      <div class="synth-pill-grid">${strengthCards}</div>
    </div>
  `;

  const rows = [
    { label: "Spektrum", fn: (m) => `<span class="badge badge-${esc(m.spectrum)}">${esc(SPECTRUMS.get(m.spectrum).label)}</span>` },
    { label: "Hedef Yaş", fn: (m) => esc(m.ageLabel) },
    { label: "Kuramsal Köken", fn: (m) => esc(m.origin) },
    { label: "Yoğunluk", fn: (m) => esc(m.intensity) },
    { label: "Uygulayıcı & Ebeveyn Rolü", fn: (m) => esc(m.delivery.join(" · ")) },
    { label: "Ortam", fn: (m) => esc(m.setting) },
    { label: "Hangi Çocukta Parlar?", fn: (m) => esc(m.bestFor) },
    { label: "Önerilen Kombinasyon", fn: (m) => esc(m.combineWith) },
    { label: "Kanıt Düzeyi", fn: (m) => `<span class="badge ${evidenceBadgeClass(m.evidenceTag)}" style="margin-bottom:6px">${esc(evidenceShortLabel(m.evidenceTag))}</span><br>${esc(m.evidenceNote)}` },
    { label: "Hedef Çıktılar", fn: (m) => esc(m.targetOutcomes.join(" · ")) },
    { label: "Sınırlılıklar", fn: (m) => esc(m.limitations) },
    { label: "Türkiye Bağlamı", fn: (m) => esc(m.turkeyContext) },
  ];

  wrap.innerHTML = `
    <table class="compare-table">
      <thead>
        <tr>
          <th>Klinik Boyut</th>
          ${unique.map((m) => `<th>${esc(m.name)}</th>`).join("")}
        </tr>
      </thead>
      <tbody>
        ${rows
          .map(
            (r) => `
            <tr>
              <th>${esc(r.label)}</th>
              ${unique.map((m) => `<td>${r.fn(m)}</td>`).join("")}
            </tr>`
          )
          .join("")}
      </tbody>
    </table>
  `;
}

/* ==================== TAB 4: CLINICAL CASES (12 CASES + CATEGORY FILTER) ==================== */

function updateCasePill() {
  let correct = 0;
  for (const c of DATA.cases) {
    const chosen = STATE.caseAnswers[c.id];
    const opt = c.options.find((o) => o.id === chosen);
    if (opt?.correct) correct++;
  }
  const total = DATA.cases.length;
  $("nav-cases-pill").textContent = `${correct}/${total}`;
  $("cases-score-text").textContent = `${correct} / ${total}`;
  const fill = $("cases-progress-fill");
  if (fill) fill.style.width = `${Math.round((correct / total) * 100)}%`;
}

function renderCasesView() {
  updateCasePill();
  const visibleCases =
    CASES_CAT === "all"
      ? DATA.cases
      : DATA.cases.filter((c) => c.category === CASES_CAT);

  if (!ACTIVE_CASE_ID || !visibleCases.some((c) => c.id === ACTIVE_CASE_ID)) {
    ACTIVE_CASE_ID = visibleCases[0]?.id || DATA.cases[0].id;
  }

  $("cases-sidebar").innerHTML = visibleCases
    .map((c) => {
      const chosen = STATE.caseAnswers[c.id];
      const opt = c.options.find((o) => o.id === chosen);
      let status = "Bekliyor";
      if (opt) status = opt.correct ? "✓ Doğru" : "✕ Tekrar incele";
      return `
        <button class="case-nav-item ${c.id === ACTIVE_CASE_ID ? "active" : ""}" data-case-id="${esc(c.id)}">
          <div class="case-nav-top">
            <span>${esc(c.age)}</span>
            <span>${status}</span>
          </div>
          <div class="case-nav-title">${esc(c.title)}</div>
        </button>
      `;
    })
    .join("");

  const c = DATA.cases.find((x) => x.id === ACTIVE_CASE_ID);
  const chosen = STATE.caseAnswers[c.id];
  const answered = Boolean(chosen);
  const chosenOpt = c.options.find((o) => o.id === chosen);

  $("case-stage").innerHTML = `
    <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
      <span class="badge badge-ndbi">Yaş: ${esc(c.age)}</span>
      <span class="badge badge-mono">${esc(c.id.toUpperCase())}</span>
    </div>
    <h3 style="margin-top:10px;font-size:1.35rem">${esc(c.title)}</h3>
    <div class="case-vignette">${esc(c.vignette)}</div>
    <p class="case-question">${esc(c.question)}</p>
    <div class="case-options">
      ${c.options
        .map((o) => {
          let cls = "case-opt-btn";
          if (answered) {
            if (o.correct) cls += " opt-correct";
            else if (o.id === chosen) cls += " opt-wrong";
          }
          return `<button class="${cls}" data-opt-id="${esc(o.id)}" ${answered ? "disabled" : ""}><strong>${o.id.toUpperCase()})</strong> ${esc(o.text)}</button>`;
        })
        .join("")}
    </div>
    ${
      answered
        ? `
          <div class="case-feedback">
            <strong style="color:${chosenOpt.correct ? "var(--success)" : "var(--danger)"}">
              ${chosenOpt.correct ? "✓ Doğru klinik eşleştirme!" : "✕ Bu seçenek ilk tercih değil — kanıtlı gerekçeyi inceleyin:"}
            </strong>
            <p style="margin:0;font-size:13.8px">${esc(c.rationale)}</p>
            <div>
              <div class="rf-script-head">
                <span class="block-label" style="margin:4px 0 0">Poliklinikte Aileye Kurulabilecek Örnek Cümle</span>
                <button type="button" class="btn btn-secondary btn-xs" id="btn-copy-case-script">Cümleyi Kopyala</button>
              </div>
              <div class="parent-script-box">“${esc(c.parentScript)}”</div>
            </div>
            <div style="display:flex;gap:8px;justify-content:flex-end">
              <button class="btn btn-primary btn-sm" id="btn-next-case">Sonraki Vaka →</button>
            </div>
          </div>`
        : ""
    }
  `;

  $("case-stage").querySelectorAll("[data-opt-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      STATE.caseAnswers[c.id] = btn.dataset.optId;
      saveState();
      renderCasesView();
    });
  });

  const copyScriptBtn = $("btn-copy-case-script");
  if (copyScriptBtn) {
    copyScriptBtn.addEventListener("click", () =>
      copyText(c.parentScript, "Örnek aile iletişim cümlesi panoya kopyalandı.")
    );
  }

  const nextBtn = $("btn-next-case");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      const idx = visibleCases.findIndex((x) => x.id === ACTIVE_CASE_ID);
      ACTIVE_CASE_ID = visibleCases[(idx + 1) % visibleCases.length].id;
      renderCasesView();
      if (window.innerWidth <= 860) {
        centerHorizontalItem($("cases-sidebar")?.querySelector(".case-nav-item.active"));
        $("case-stage")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }
}

/* ==================== TAB 5: RED FLAGS (17) + TARGET-SYMPTOM PHARMACOTHERAPY ==================== */

function renderRedFlagsAndPharm() {
  const treeSlot = $("decision-tree-slot");
  if (treeSlot && !treeSlot.dataset.bound) {
    treeSlot.innerHTML = buildDecisionTreeSvg();
    treeSlot.dataset.bound = "1";
    treeSlot.addEventListener("click", (e) => {
      const node = e.target.closest("[data-tree-go]");
      if (!node) return;
      const dest = node.dataset.treeGo;
      if (dest === "wizard") switchTab("wizard");
      else if (dest === "harmful") {
        RF_FILTERS.sev = "harmful";
        $("rf-severity-pills").querySelectorAll(".topic-pill").forEach((p) =>
          p.classList.toggle("active", p.dataset.sev === "harmful")
        );
        renderRedFlagsAndPharm();
        $("redflags-grid")?.scrollIntoView({ behavior: "smooth" });
      } else if (dest === "pharm") {
        $("pharm-guide-section")?.scrollIntoView({ behavior: "smooth" });
      }
    });
  }

  const q = norm(RF_FILTERS.q);
  const list = DATA.redFlags.filter((r) => {
    if (RF_FILTERS.sev !== "all" && r.severity !== RF_FILTERS.sev) return false;
    if (q) {
      const hay = norm(`${r.name} ${r.aliases} ${r.whyNot} ${r.risk} ${r.parentScript} ${r.guideline}`);
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const grid = $("redflags-grid");
  if (list.length === 0) {
    grid.innerHTML = `<p class="muted">Eşleşen uygulama bulunamadı.</p>`;
  } else {
    grid.innerHTML = list
      .map((r) => {
        const ref = REFS.get(r.refId);
        const url = ref ? safeUrl(ref.url) : "";
        return `
          <article class="rf-card sev-${esc(r.severity)}">
            <div>
              <span class="badge badge-${esc(r.severity)}">${esc(r.severityLabel)}</span>
              <h3>${esc(r.name)}</h3>
              <div class="rf-aliases">${esc(r.aliases)}</div>
              <p class="rf-detail" style="margin-top:8px"><strong>Neden önerilmez?</strong> ${esc(r.whyNot)}</p>
              <p class="rf-detail" style="margin-top:5px"><strong>Risk / Maliyet:</strong> ${esc(r.risk)}</p>
            </div>
            <div>
              <div class="rf-script">
                <div class="rf-script-head">
                  <strong>Aileye poliklinik yanıtı:</strong>
                  <button type="button" class="btn btn-ghost btn-xs" data-copy-rf="${esc(r.id)}">Kopyala</button>
                </div>
                “${esc(r.parentScript)}”
              </div>
              <div class="rf-foot" style="margin-top:10px">
                <span>${esc(r.guideline)}</span>
                ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="source-link">Kılavuzu Aç ↗</a>` : ""}
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  // Pharmacotherapy guide (6 cards)
  $("pharm-grid").innerHTML = DATA.pharmacotherapyGuide
    .map((p) => {
      const ref = REFS.get(p.refId);
      const url = ref ? safeUrl(ref.url) : "";
      return `
        <article class="pharm-card sev-${esc(p.severity)}">
          <div>
            <span class="badge badge-${esc(p.severity)}">${esc(p.badge)}</span>
            <h3>${esc(p.domain)}</h3>
            <div class="pharm-agents" style="margin-top:8px">${esc(p.agents)}</div>
            <p class="rf-detail" style="margin-top:9px"><strong>Klinik ilke:</strong> ${esc(p.clinicalRule)}</p>
            <p class="rf-detail" style="margin-top:6px"><strong>Güvenlik / İzlem:</strong> ${esc(p.monitoring)}</p>
          </div>
          <div class="rf-foot" style="margin-top:10px">
            <span>${esc(ref?.idTag || "")}</span>
            ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="source-link">Kaynak ↗</a>` : ""}
          </div>
        </article>
      `;
    })
    .join("");
}

/* ==================== TAB 6: TÜRKİYE PATHWAY, MED EVAL, TOOLS, PROGNOSIS & 32 REFS ==================== */

function setPathwaySubtab(sub) {
  PATHWAY_SUBTAB = sub;
  let activeSub = null;
  document.querySelectorAll("#pathway-subtabs .subtab-btn").forEach((b) => {
    const isAct = b.dataset.sub === sub;
    b.classList.toggle("active", isAct);
    if (isAct) activeSub = b;
  });
  centerHorizontalItem(activeSub);
  ["pathway", "visuals", "medeval", "tools", "bib"].forEach((s) =>
    $(`subpanel-${s}`).classList.toggle("hidden", s !== sub)
  );
  renderPathwayHub();
}

function updateMedEvalCount() {
  const done = DATA.medicalEvalChecklist.filter((x) => STATE.medEvalDone[x.id]).length;
  const total = DATA.medicalEvalChecklist.length;
  $("med-eval-pill").textContent = `${done}/${total}`;
  $("med-progress").textContent = `${done} / ${total}`;
}

function renderPathwayHub() {
  updateMedEvalCount();

  // Visual 6-step clinical pathway flowchart
  const flowSlot = $("pathway-flow-slot");
  if (flowSlot && !flowSlot.dataset.bound) {
    flowSlot.innerHTML = buildPathwayFlowSvg();
    flowSlot.dataset.bound = "1";
    flowSlot.addEventListener("click", (e) => {
      const node = e.target.closest("[data-pathway-step]");
      if (!node) return;
      const card = $(`pathway-step-${node.dataset.pathwayStep}`);
      if (card) {
        card.scrollIntoView({ behavior: "smooth", block: "center" });
        card.classList.add("flash-card");
        setTimeout(() => card.classList.remove("flash-card"), 1600);
      }
    });
  }

  // Subtab A: Pathway + First 90 Days + 7Q
  $("pathway-grid").innerHTML = DATA.pathway
    .map(
      (p) => `
      <article class="pathway-card" id="pathway-step-${p.step}">
        <div style="display:flex;align-items:center;gap:10px">
          <span class="step-num">${p.step}</span>
          <div>
            <h3 style="font-size:1.05rem">${esc(p.title)}</h3>
            <div class="muted" style="font-size:12px">${esc(p.actor)}</div>
          </div>
        </div>
        <p style="margin:4px 0;font-size:13.6px;color:var(--ink-secondary)">${esc(p.desc)}</p>
        <div class="pathway-tip"><strong>Klinik not:</strong> ${esc(p.tip)}</div>
      </article>`
    )
    .join("");

  const doneCount = DATA.first90Days.filter((x) => STATE.d90Done[x.id]).length;
  $("d90-progress").textContent = `${doneCount} / ${DATA.first90Days.length}`;
  $("d90-list").innerHTML = DATA.first90Days
    .map((x) => {
      const checked = Boolean(STATE.d90Done[x.id]);
      return `
        <label class="chk-item ${checked ? "done" : ""}">
          <input type="checkbox" data-d90-id="${esc(x.id)}" ${checked ? "checked" : ""} />
          <div>
            <span class="chk-phase">${esc(x.phase)}</span>
            <span class="chk-title">${esc(x.title)}</span>
            <span class="chk-detail">${esc(x.detail)}</span>
          </div>
        </label>`;
    })
    .join("");

  $("quality-list").innerHTML = DATA.qualityQuestions
    .map(
      (q) => `
      <div class="q7-item">
        <strong>${q.num}. ${esc(q.q)}</strong>
        <span>${esc(q.why)}</span>
      </div>`
    )
    .join("");

  // Subtab A2: Interactive Printable Visual Cards Studio (TEACCH First-Then & PECS)
  const studioRoot = $("visual-studio-root");
  if (studioRoot && PATHWAY_SUBTAB === "visuals") {
    renderVisualCardsStudio(studioRoot, STUDIO_STATE, () => renderPathwayHub(), toast);
  }

  // Subtab B: Multidisciplinary Medical Evaluation Checklist (10 items)
  $("medeval-list").innerHTML = DATA.medicalEvalChecklist
    .map((x) => {
      const checked = Boolean(STATE.medEvalDone[x.id]);
      const ref = REFS.get(x.refId);
      const url = ref ? safeUrl(ref.url) : "";
      return `
        <label class="chk-item ${checked ? "done" : ""}">
          <input type="checkbox" data-med-id="${esc(x.id)}" ${checked ? "checked" : ""} />
          <div>
            <span class="chk-phase">${esc(x.tier)}</span>
            <span class="chk-title">${esc(x.title)}</span>
            <span class="chk-detail">${esc(x.detail)} ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="source-link" onclick="event.stopPropagation()">[${esc(ref.idTag)} ↗]</a>` : ""}</span>
          </div>
        </label>`;
    })
    .join("");

  // Subtab C: 12 Assessment Tools + 8 Prognostic Factors
  const tq = norm(TOOLS_FILTERS.q);
  const tools = DATA.assessmentTools.filter((t) => {
    if (TOOLS_FILTERS.role !== "all" && t.role !== TOOLS_FILTERS.role) return false;
    if (tq) {
      const hay = norm(`${t.name} ${t.fullName} ${t.roleLabel} ${t.age} ${t.clinicalUse} ${t.turkeyNote}`);
      if (!hay.includes(tq)) return false;
    }
    return true;
  });

  $("tools-grid").innerHTML =
    tools.length === 0
      ? `<p class="muted">Eşleşen değerlendirme aracı bulunamadı.</p>`
      : tools
          .map((t) => {
            const ref = REFS.get(t.refId);
            const url = ref ? safeUrl(ref.url) : "";
            const badgeCls =
              t.role === "screening"
                ? "badge-ndbi"
                : t.role === "diagnostic"
                ? "badge-behavioral"
                : "badge-developmental";
            return `
              <article class="tool-card">
                <div>
                  <span class="badge ${badgeCls}">${esc(t.roleLabel)}</span>
                  <h3>${esc(t.name)}</h3>
                  <div class="tool-full">${esc(t.fullName)}</div>
                  <div class="tool-meta-row">
                    <span class="chip"><strong>Yaş:</strong> ${esc(t.age)}</span>
                    <span class="chip"><strong>Süre:</strong> ${esc(t.duration)}</span>
                  </div>
                  <p class="rf-detail" style="margin-top:9px">${esc(t.clinicalUse)}</p>
                  <p class="rf-detail" style="margin-top:6px"><strong>Türkiye notu:</strong> ${esc(t.turkeyNote)}</p>
                </div>
                <div class="rf-foot" style="margin-top:8px">
                  <span>${esc(ref?.idTag || "")}</span>
                  ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="source-link">Kaynak ↗</a>` : ""}
                </div>
              </article>
            `;
          })
          .join("");

  $("prog-grid").innerHTML = DATA.prognosticFactors
    .map((p) => {
      const ref = REFS.get(p.refId);
      const url = ref ? safeUrl(ref.url) : "";
      return `
        <article class="prog-card ${p.modifiable ? "mod-yes" : "mod-no"}">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">
            <span class="badge ${p.modifiable ? "badge-ev-strong" : "badge-ev-emerging"}">${p.modifiable ? "Değiştirilebilir / Müdahale Alanı" : "Yakın İzlem Belirleyicisi"}</span>
            <span class="muted" style="font-size:11.5px">${esc(p.impact)}</span>
          </div>
          <h3>${esc(p.title)}</h3>
          <p class="rf-detail">${esc(p.detail)}</p>
          <div class="rf-foot" style="margin-top:auto">
            <span>${esc(ref?.idTag || "")}</span>
            ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="source-link">Literatür ↗</a>` : ""}
          </div>
        </article>
      `;
    })
    .join("");

  // Subtab D: 32 Verified References
  const bq = norm(BIB_QUERY);
  const refs = DATA.references.filter((r) => {
    if (!bq) return true;
    return norm(`${r.citation} ${r.idTag} ${r.type}`).includes(bq);
  });

  $("bib-list").innerHTML = refs
    .map((r) => {
      const url = safeUrl(r.url);
      return `
        <div class="bib-item">
          <div class="bib-citation">${esc(r.citation)}</div>
          <div class="bib-meta">
            <span class="badge">${esc(r.type)}</span>
            <span class="badge badge-mono">${esc(r.idTag)}</span>
            ${url ? `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer" class="source-link">Kaynağı Aç ↗</a>` : ""}
          </div>
        </div>`;
    })
    .join("");
}

/* ==================== GLOBAL QUICK SEARCH (CTRL+K) COMMAND PALETTE ==================== */

function buildCmdkIndex(query) {
  const q = norm(query);
  const hits = [];

  for (const m of DATA.models) {
    const hay = norm(`${m.name} ${m.fullName} ${m.summary} ${m.bestFor} ${m.corePrinciples.join(" ")} ${m.assessments.join(" ")}`);
    if (!q || hay.includes(q)) {
      hits.push({
        type: "Model",
        badgeCls: `badge-${m.spectrum}`,
        title: m.name,
        sub: `${m.ageLabel} · ${m.bestFor}`,
        action: () => openModelModal(m.id, "clinician"),
      });
    }
  }

  for (const rf of DATA.redFlags) {
    const hay = norm(`${rf.name} ${rf.aliases} ${rf.whyNot} ${rf.guideline}`);
    if (q && hay.includes(q)) {
      hits.push({
        type: "Kırmızı Bayrak",
        badgeCls: `badge-${rf.severity}`,
        title: rf.name,
        sub: `${rf.severityLabel} · ${rf.guideline}`,
        action: () => {
          RF_FILTERS = { sev: "all", q: rf.name };
          $("rf-search").value = rf.name;
          $("rf-severity-pills").querySelectorAll(".topic-pill").forEach((p) =>
            p.classList.toggle("active", p.dataset.sev === "all")
          );
          switchTab("redflags");
        },
      });
    }
  }

  for (const ph of DATA.pharmacotherapyGuide) {
    const hay = norm(`${ph.domain} ${ph.agents} ${ph.clinicalRule}`);
    if (q && hay.includes(q)) {
      hits.push({
        type: "İlaç Rehberi",
        badgeCls: `badge-${ph.severity}`,
        title: ph.domain,
        sub: ph.agents,
        action: () => {
          switchTab("redflags");
          setTimeout(() => $("pharm-guide-section")?.scrollIntoView({ behavior: "smooth" }), 80);
        },
      });
    }
  }

  for (const t of DATA.assessmentTools) {
    const hay = norm(`${t.name} ${t.fullName} ${t.roleLabel} ${t.age} ${t.clinicalUse}`);
    if (!q || hay.includes(q)) {
      hits.push({
        type: "Ölçek",
        badgeCls: "badge-ndbi",
        title: t.name,
        sub: `${t.roleLabel} · ${t.age} · ${t.duration}`,
        action: () => {
          TOOLS_FILTERS = { role: "all", q: t.name };
          $("tools-search").value = t.name;
          switchTab("pathway");
          setPathwaySubtab("tools");
        },
      });
    }
  }

  for (const c of DATA.cases) {
    const hay = norm(`${c.title} ${c.age} ${c.vignette} ${c.rationale}`);
    if (q && hay.includes(q)) {
      hits.push({
        type: "Vaka",
        badgeCls: "badge-ev-moderate",
        title: c.title,
        sub: `Yaş: ${c.age}`,
        action: () => {
          CASES_CAT = "all";
          $("cases-cat-pills").querySelectorAll(".topic-pill").forEach((p) =>
            p.classList.toggle("active", p.dataset.cat === "all")
          );
          ACTIVE_CASE_ID = c.id;
          switchTab("cases");
        },
      });
    }
  }

  for (const r of DATA.references) {
    const hay = norm(`${r.citation} ${r.idTag} ${r.type}`);
    if (q && hay.includes(q)) {
      hits.push({
        type: "Kaynak",
        badgeCls: "",
        title: r.idTag,
        sub: r.citation,
        action: () => {
          BIB_QUERY = r.idTag;
          $("bib-search").value = r.idTag;
          switchTab("pathway");
          setPathwaySubtab("bib");
        },
      });
    }
  }

  return hits.slice(0, 18);
}

function renderCmdkResults() {
  const q = $("cmdk-input").value;
  CMDK_HITS = buildCmdkIndex(q);
  if (CMDK_INDEX >= CMDK_HITS.length) CMDK_INDEX = 0;

  if (CMDK_HITS.length === 0) {
    $("cmdk-results").innerHTML = `<p class="muted" style="padding:18px;text-align:center">Eşleşen sonuç bulunamadı. Başka bir terim deneyin (ör. ESDM, PECS, melatonin, M-CHAT, kök hücre).</p>`;
    return;
  }

  $("cmdk-results").innerHTML = CMDK_HITS.map(
    (h, idx) => `
      <button type="button" class="cmdk-item ${idx === CMDK_INDEX ? "active" : ""}" data-cmdk-idx="${idx}">
        <div style="min-width:0;flex:1">
          <span class="cmdk-item-title">${esc(h.title)}</span>
          <span class="cmdk-item-sub">${esc(h.sub.slice(0, 110))}${h.sub.length > 110 ? "…" : ""}</span>
        </div>
        <span class="badge ${esc(h.badgeCls)}">${esc(h.type)}</span>
      </button>
    `
  ).join("");
}

function openCmdk() {
  CMDK_OPEN = true;
  CMDK_INDEX = 0;
  $("cmdk-modal").classList.remove("hidden");
  syncBodyModalLock();
  $("cmdk-input").value = "";
  renderCmdkResults();
  setTimeout(() => $("cmdk-input").focus(), 20);
}

function closeCmdk() {
  CMDK_OPEN = false;
  $("cmdk-modal").classList.add("hidden");
  syncBodyModalLock();
}

function executeCmdkHit(idx) {
  const hit = CMDK_HITS[idx];
  if (!hit) return;
  closeCmdk();
  hit.action();
}

/* ==================== DEEP LINKING (URL HASH) ==================== */

function syncWizardControlsUI() {
  ["wiz-age", "wiz-verbal", "wiz-access"].forEach((gid) => {
    const k = gid.replace("wiz-", "");
    $(gid).querySelectorAll(".wiz-pill").forEach((p) =>
      p.classList.toggle("active", p.dataset.val === WIZARD[k])
    );
  });
  $("wiz-goals").querySelectorAll(".wiz-pill").forEach((p) =>
    p.classList.toggle("active", WIZARD.goals.has(p.dataset.val))
  );
  $("wiz-flags").querySelectorAll(".wiz-pill").forEach((p) =>
    p.classList.toggle("active", WIZARD.flags.has(p.dataset.val))
  );
}

function applyInitialHash() {
  const raw = (window.location.hash || "").replace(/^#/, "");
  if (!raw) {
    switchTab("map", false);
    return;
  }
  const [route, queryStr] = raw.split("?");
  const params = new URLSearchParams(queryStr || "");

  if (route.startsWith("model=")) {
    const mid = route.split("=")[1];
    switchTab("map", false);
    if (MODELS.has(mid)) openModelModal(mid, "clinician");
    return;
  }

  if (route === "wizard") {
    if (params.get("age")) WIZARD.age = params.get("age");
    if (params.get("verbal")) WIZARD.verbal = params.get("verbal");
    if (params.get("access")) WIZARD.access = params.get("access");
    if (params.has("goals")) {
      WIZARD.goals = new Set(params.get("goals").split(",").filter(Boolean));
    }
    if (params.has("flags")) {
      WIZARD.flags = new Set(params.get("flags").split(",").filter(Boolean));
    }
    syncWizardControlsUI();
    switchTab("wizard", false);
    return;
  }

  if (route === "compare") {
    const ms = (params.get("m") || "").split(",").filter((id) => MODELS.has(id));
    if (ms[0]) $("cmp-1").value = ms[0];
    if (ms[1]) $("cmp-2").value = ms[1];
    $("cmp-3").value = ms[2] || "";
    switchTab("compare", false);
    return;
  }

  if (["map", "cases", "redflags", "pathway"].includes(route)) {
    switchTab(route, false);
    return;
  }

  switchTab("map", false);
}

/* ==================== BOOTSTRAP ==================== */

async function init() {
  applyTheme(STATE.theme);
  try {
    const resp = await fetch("data/atlas-data.json?v=3.1");
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    DATA = await resp.json();
  } catch (err) {
    $("loading-shell").innerHTML = `<p>Veri yüklenemedi: ${esc(err.message)} (HTTP sunucusu üzerinden açın)</p>`;
    return;
  }

  for (const s of DATA.spectrums) SPECTRUMS.set(s.id, s);
  for (const m of DATA.models) MODELS.set(m.id, m);
  for (const r of DATA.references) REFS.set(r.id, r);

  initMapUI();
  initComparePickers();
  updateCasePill();
  updateMedEvalCount();
  bindEvents();

  $("loading-shell").classList.add("hidden");
  renderMapAndCards();
  applyInitialHash();
}

function bindEvents() {
  document.querySelectorAll(".nav-btn").forEach((b) =>
    b.addEventListener("click", () => switchTab(b.dataset.tab))
  );
  $("brand-home").addEventListener("click", (e) => {
    e.preventDefault();
    switchTab("map");
  });
  $("theme-toggle").addEventListener("click", () => {
    const idx = THEME_ORDER.indexOf(STATE.theme);
    applyTheme(THEME_ORDER[(idx + 1) % THEME_ORDER.length]);
  });
  const ftBtn = $("font-toggle");
  if (ftBtn) {
    ftBtn.addEventListener("click", () => {
      const idx = FONT_SCALES.indexOf(Number(STATE.fontScale) || 1);
      applyFontScale(FONT_SCALES[(idx + 1) % FONT_SCALES.length]);
    });
  }
  applyFontScale(STATE.fontScale || 1);
  $("cmdk-open").addEventListener("click", openCmdk);
  const heroVis = $("btn-hero-visuals");
  if (heroVis) {
    heroVis.addEventListener("click", () => {
      switchTab("pathway");
      setPathwaySubtab("visuals");
    });
  }
  $("btn-hero-wizard").addEventListener("click", () => switchTab("wizard"));
  $("btn-hero-cases").addEventListener("click", () => switchTab("cases"));

  // Spectrum Showcase card filter clicks
  $("spectrum-showcase").addEventListener("click", (e) => {
    const card = e.target.closest("[data-showcase-spec]");
    if (!card) return;
    const specId = card.dataset.showcaseSpec;
    MAP_FILTERS.spectrum = MAP_FILTERS.spectrum === specId ? "all" : specId;
    $("spectrum-pills").querySelectorAll(".topic-pill").forEach((p) =>
      p.classList.toggle("active", p.dataset.spec === MAP_FILTERS.spectrum)
    );
    renderSpectrumShowcase();
    renderMapAndCards();
  });

  // Map filters & sortable heatmap
  $("filter-age-band").addEventListener("change", (e) => {
    MAP_FILTERS.ageBand = e.target.value;
    renderMapAndCards();
  });
  $("filter-evidence").addEventListener("change", (e) => {
    MAP_FILTERS.evidence = e.target.value;
    renderMapAndCards();
  });
  $("filter-model-search").addEventListener("input", (e) => {
    MAP_FILTERS.q = e.target.value;
    renderMapAndCards();
  });
  $("btn-hm-reset-sort").addEventListener("click", () => {
    HM_SORT = { key: null, dir: "desc" };
    renderMapAndCards();
  });

  // Delegated clicks on timeline, heatmap, and model cards
  const onModelClick = (e) => {
    const sortTh = e.target.closest("[data-hm-sort]");
    if (sortTh) {
      const k = sortTh.dataset.hmSort;
      if (HM_SORT.key === k) {
        HM_SORT.dir = HM_SORT.dir === "desc" ? "asc" : "desc";
      } else {
        HM_SORT = { key: k, dir: "desc" };
      }
      renderMapAndCards();
      return;
    }
    const cmpBtn = e.target.closest("[data-quick-compare]");
    if (cmpBtn) {
      $("cmp-1").value = cmpBtn.dataset.quickCompare;
      switchTab("compare");
      return;
    }
    const openEl = e.target.closest("[data-open-model]");
    if (openEl) openModelModal(openEl.dataset.openModel);
  };
  $("timeline-rows").addEventListener("click", onModelClick);
  $("heatmap-table-wrap").addEventListener("click", onModelClick);
  $("models-grid").addEventListener("click", onModelClick);

  // Wizard pill groups
  const bindSingleGroup = (elId, key) => {
    $(elId).addEventListener("click", (e) => {
      const btn = e.target.closest("[data-val]");
      if (!btn) return;
      WIZARD[key] = btn.dataset.val;
      $(elId).querySelectorAll(".wiz-pill").forEach((p) =>
        p.classList.toggle("active", p.dataset.val === WIZARD[key])
      );
      renderWizardResults();
    });
  };
  const bindMultiGroup = (elId, key) => {
    $(elId).addEventListener("click", (e) => {
      const btn = e.target.closest("[data-val]");
      if (!btn) return;
      const val = btn.dataset.val;
      if (WIZARD[key].has(val)) WIZARD[key].delete(val);
      else WIZARD[key].add(val);
      btn.classList.toggle("active", WIZARD[key].has(val));
      renderWizardResults();
    });
  };
  bindSingleGroup("wiz-age", "age");
  bindSingleGroup("wiz-verbal", "verbal");
  bindSingleGroup("wiz-access", "access");
  bindMultiGroup("wiz-goals", "goals");
  bindMultiGroup("wiz-flags", "flags");

  $("btn-wizard-reset").addEventListener("click", () => {
    WIZARD = {
      age: "18-36",
      verbal: "preverbal",
      goals: new Set(["joint", "language"]),
      access: "medium",
      flags: new Set(),
    };
    syncWizardControlsUI();
    renderWizardResults();
    toast("Sihirbaz seçimleri varsayılana sıfırlandı.");
  });
  $("btn-wizard-share").addEventListener("click", () =>
    copyText(getWizardShareUrl(), "Bu profil için paylaşılabilir plan linki kopyalandı.")
  );
  $("btn-wizard-print").addEventListener("click", () => window.print());

  // Compare pickers, presets, share & print
  for (const id of ["cmp-1", "cmp-2", "cmp-3"]) {
    $(id).addEventListener("change", renderCompareView);
  }
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [a, b, c] = btn.dataset.preset.split(",");
      $("cmp-1").value = a || "";
      $("cmp-2").value = b || "";
      $("cmp-3").value = c || "";
      renderCompareView();
    });
  });
  $("btn-compare-share").addEventListener("click", () => {
    const ids = [$("cmp-1").value, $("cmp-2").value, $("cmp-3").value].filter(Boolean);
    const url = `${window.location.origin}${window.location.pathname}#compare?m=${ids.join(",")}`;
    copyText(url, "Karşılaştırma bağlantısı panoya kopyalandı.");
  });
  $("btn-compare-print").addEventListener("click", () => window.print());

  // Cases sidebar, category filter & reset
  $("cases-cat-pills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    CASES_CAT = btn.dataset.cat;
    $("cases-cat-pills").querySelectorAll(".topic-pill").forEach((p) =>
      p.classList.toggle("active", p.dataset.cat === CASES_CAT)
    );
    renderCasesView();
  });
  $("cases-sidebar").addEventListener("click", (e) => {
    const item = e.target.closest("[data-case-id]");
    if (item) {
      ACTIVE_CASE_ID = item.dataset.caseId;
      renderCasesView();
      if (window.innerWidth <= 860) {
        centerHorizontalItem($("cases-sidebar")?.querySelector(".case-nav-item.active"));
        $("case-stage")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  });
  $("btn-reset-cases").addEventListener("click", () => {
    STATE.caseAnswers = {};
    saveState();
    renderCasesView();
    toast("Vaka yanıtları sıfırlandı.");
  });

  // Red flags filters, copy script & jump to pharmacotherapy
  $("rf-severity-pills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sev]");
    if (!btn) return;
    RF_FILTERS.sev = btn.dataset.sev;
    $("rf-severity-pills").querySelectorAll(".topic-pill").forEach((p) =>
      p.classList.toggle("active", p.dataset.sev === RF_FILTERS.sev)
    );
    renderRedFlagsAndPharm();
  });
  $("rf-search").addEventListener("input", (e) => {
    RF_FILTERS.q = e.target.value;
    renderRedFlagsAndPharm();
  });
  $("redflags-grid").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-copy-rf]");
    if (!btn) return;
    const rf = DATA.redFlags.find((x) => x.id === btn.dataset.copyRf);
    if (rf) copyText(`${rf.name} — Aile Yanıtı:\n“${rf.parentScript}”`, "Poliklinik yanıtı panoya kopyalandı.");
  });
  $("btn-jump-pharm").addEventListener("click", () => {
    $("pharm-guide-section")?.scrollIntoView({ behavior: "smooth" });
  });

  // Tab 6 Subtabs & interactive checklists
  $("pathway-subtabs").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sub]");
    if (btn) setPathwaySubtab(btn.dataset.sub);
  });
  $("d90-list").addEventListener("change", (e) => {
    const cb = e.target.closest("[data-d90-id]");
    if (!cb) return;
    STATE.d90Done[cb.dataset.d90Id] = cb.checked;
    saveState();
    renderPathwayHub();
  });
  $("medeval-list").addEventListener("change", (e) => {
    const cb = e.target.closest("[data-med-id]");
    if (!cb) return;
    STATE.medEvalDone[cb.dataset.medId] = cb.checked;
    saveState();
    renderPathwayHub();
  });
  $("btn-reset-medeval").addEventListener("click", () => {
    STATE.medEvalDone = {};
    saveState();
    renderPathwayHub();
    toast("Tıbbi değerlendirme kontrol listesi sıfırlandı.");
  });
  $("btn-copy-medeval").addEventListener("click", () => {
    const txt =
      "OSB Multidisipliner Tıbbi ve Gelişimsel Değerlendirme Kontrol Listesi (AACAP/AAP/NICE)\n\n" +
      DATA.medicalEvalChecklist
        .map((x) => `${STATE.medEvalDone[x.id] ? "[x]" : "[ ]"} [${x.tier}] ${x.title}\n    ${x.detail}`)
        .join("\n\n");
    copyText(txt, "Tıbbi değerlendirme kontrol listesi panoya kopyalandı.");
  });
  $("btn-copy-7q").addEventListener("click", () => {
    const txt =
      "Özel Eğitim / Rehabilitasyon Merkezine Sorulacak 7 Altın Soru\n\n" +
      DATA.qualityQuestions.map((q) => `${q.num}. ${q.q}\n   (${q.why})`).join("\n\n");
    copyText(txt, "7 altın kalite sorusu panoya kopyalandı.");
  });
  $("btn-print-handout").addEventListener("click", () => window.print());

  // Assessment Tools filter
  $("tools-role-pills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-role]");
    if (!btn) return;
    TOOLS_FILTERS.role = btn.dataset.role;
    $("tools-role-pills").querySelectorAll(".topic-pill").forEach((p) =>
      p.classList.toggle("active", p.dataset.role === TOOLS_FILTERS.role)
    );
    renderPathwayHub();
  });
  $("tools-search").addEventListener("input", (e) => {
    TOOLS_FILTERS.q = e.target.value;
    renderPathwayHub();
  });

  // Bibliography search & copy all
  $("bib-search").addEventListener("input", (e) => {
    BIB_QUERY = e.target.value;
    renderPathwayHub();
  });
  $("btn-copy-bib").addEventListener("click", () => {
    const txt = DATA.references
      .map((r, i) => `${i + 1}. ${r.citation} [${r.idTag}] — ${r.url}`)
      .join("\n");
    copyText(txt, `${DATA.references.length} doğrulanmış kaynak panoya kopyalandı.`);
  });

  // Model modal controls
  document.querySelectorAll(".modal-tab").forEach((b) =>
    b.addEventListener("click", () => setModalTab(b.dataset.mtab))
  );
  $("modal-close").addEventListener("click", closeModelModal);
  $("modal-done-btn").addEventListener("click", closeModelModal);
  $("model-modal").addEventListener("click", (e) => {
    if (e.target === $("model-modal")) closeModelModal();
  });
  $("modal-send-compare").addEventListener("click", () => {
    if (MODAL_MODEL_ID) $("cmp-1").value = MODAL_MODEL_ID;
    closeModelModal();
    switchTab("compare");
  });
  $("modal-copy-link").addEventListener("click", () => {
    if (!MODAL_MODEL_ID) return;
    const url = `${window.location.origin}${window.location.pathname}#model=${MODAL_MODEL_ID}`;
    copyText(url, "Model bağlantısı panoya kopyalandı.");
  });

  // Command palette (Ctrl+K) controls
  $("cmdk-close").addEventListener("click", closeCmdk);
  $("cmdk-modal").addEventListener("click", (e) => {
    if (e.target === $("cmdk-modal")) closeCmdk();
  });
  $("cmdk-input").addEventListener("input", () => {
    CMDK_INDEX = 0;
    renderCmdkResults();
  });
  $("cmdk-results").addEventListener("click", (e) => {
    const item = e.target.closest("[data-cmdk-idx]");
    if (item) executeCmdkHit(Number(item.dataset.cmdkIdx));
  });

  // Global keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      if (CMDK_OPEN) closeCmdk();
      else openCmdk();
      return;
    }
    if (CMDK_OPEN) {
      if (e.key === "Escape") {
        e.preventDefault();
        closeCmdk();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (CMDK_HITS.length) {
          CMDK_INDEX = (CMDK_INDEX + 1) % CMDK_HITS.length;
          renderCmdkResults();
        }
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        if (CMDK_HITS.length) {
          CMDK_INDEX = (CMDK_INDEX - 1 + CMDK_HITS.length) % CMDK_HITS.length;
          renderCmdkResults();
        }
      } else if (e.key === "Enter") {
        e.preventDefault();
        executeCmdkHit(CMDK_INDEX);
      }
      return;
    }
    if (e.key === "Escape" && MODAL_MODEL_ID) {
      closeModelModal();
    }
  });

  // Floating back-to-top button for long clinical pages
  const backTopBtn = $("btn-back-top");
  if (backTopBtn) {
    const syncBackTop = () => {
      backTopBtn.classList.toggle("hidden", window.scrollY < 360);
    };
    window.addEventListener("scroll", syncBackTop, { passive: true });
    backTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
    syncBackTop();
  }
}

init();

/* 12 Aralık 2026 lansmanına dek GitHub Pages üzerinde ← Rehberler bağlantısını GitHub giriş vitrinine yönlendir */
(function(){if(typeof location==="undefined"||!location.hostname.endsWith("github.io"))return;if(Date.now()>=Date.parse("2026-12-12T00:00:00+03:00"))return;var fn=function(){document.querySelectorAll('a[href*="miracbarisusta.com/rehberler"]').forEach(function(a){a.href="https://github.com/hypothermia15#rehberler";});};if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fn);else fn();})();
