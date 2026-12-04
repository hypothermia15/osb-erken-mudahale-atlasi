const STORAGE_KEY = "osb_erken_mudahale_atlasi_v2";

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
};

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

function detectInitialTheme() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p.theme === "dark" || p.theme === "light") return p.theme;
    }
  } catch {}
  if (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches) {
    return "dark";
  }
  return "light";
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { theme: detectInitialTheme(), caseAnswers: {}, d90Done: {} };
    const p = JSON.parse(raw);
    return {
      theme: p.theme || detectInitialTheme(),
      caseAnswers: p.caseAnswers || {},
      d90Done: p.d90Done || {},
    };
  } catch {
    return { theme: detectInitialTheme(), caseAnswers: {}, d90Done: {} };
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
let RF_FILTERS = { sev: "all", q: "" };
let BIB_QUERY = "";
let ACTIVE_CASE_ID = null;
let MODAL_MODEL_ID = null;

let WIZARD = {
  age: "18-36",
  verbal: "preverbal",
  goals: new Set(["joint", "language"]),
  access: "medium",
  flags: new Set(),
};

function applyTheme(t) {
  STATE.theme = t === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", STATE.theme);
  $("theme-icon").textContent = STATE.theme === "dark" ? "☀" : "☾";
  $("theme-label").textContent = STATE.theme === "dark" ? "Açık Mod" : "Karanlık Mod";
  saveState();
}

function switchTab(tab) {
  document.querySelectorAll(".nav-btn").forEach((b) =>
    b.classList.toggle("active", b.dataset.tab === tab)
  );
  ["map", "wizard", "compare", "cases", "redflags", "pathway"].forEach((v) =>
    $(`view-${v}`).classList.toggle("hidden", v !== tab)
  );
  if (tab === "wizard") renderWizardResults();
  if (tab === "compare") renderCompareTable();
  if (tab === "cases") renderCasesView();
  if (tab === "redflags") renderRedFlags();
  if (tab === "pathway") renderPathwayAndBib();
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

/* ==================== TAB 1: AGE AXIS, HEATMAP & 13 MODELS ==================== */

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
      return `
        <div class="tl-row" data-open-model="${esc(m.id)}" role="button" tabindex="0">
          <div class="tl-name-wrap">
            <span class="tl-name">${esc(m.name)}</span>
            <span class="tl-meta">${esc(spec.short)} · ${esc(evidenceShortLabel(m.evidenceTag))}</span>
          </div>
          <div class="tl-track">
            <div class="tl-bar" style="left:${left}%;width:${width}%;background:${spec.color}">
              ${esc(m.ageLabel)}
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  // Render 7-domain evidence heatmap
  $("heatmap-table-wrap").innerHTML = `
    <table class="hm-table">
      <thead>
        <tr>
          <th>Model</th>
          ${DATA.outcomesMeta.map((o) => `<th>${esc(o.label)}</th>`).join("")}
        </tr>
      </thead>
      <tbody>
        ${list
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

/* ==================== TAB 2: CLINICAL MATCHING WIZARD ==================== */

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
    if (WIZARD.verbal === "preverbal" && (m.id === "pecs" || m.id === "jasper" || m.id === "esdm" || m.id === "hanen")) {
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

function renderWizardResults() {
  const ranked = DATA.models.map(scoreModelForWizard).sort((a, b) => b.score - a.score);
  const top3 = ranked.slice(0, 3);
  const ageLabel = DATA.ageBands.find((a) => a.id === WIZARD.age)?.label || WIZARD.age;
  const goalsText = [...WIZARD.goals].map((g) => GOAL_LABELS[g]).join(", ") || "Genel gelişim";
  const flagsText = [...WIZARD.flags].map((f) => FLAG_LABELS[f]).join(", ") || "Yok";

  const extraSteps = [];
  if (WIZARD.verbal === "preverbal") {
    extraSteps.push("• Minimal sözel çocukta gecikmeden görsel destek / PECS veya ADİ (AAC) değerlendirmesi başlatın (konuşmayı engellemez).");
  }
  if (WIZARD.age === "0-18" || WIZARD.age === "18-36") {
    extraSteps.push("• Kesin tanı etiketini beklemeden evde günde 20–30 dk ekransız ortak oyun ve etkileşim rutinlerini bugün başlatın.");
  }
  if (WIZARD.flags.has("burnout")) {
    extraSteps.push("• Ebeveyn tükenmişliği yüksek: düşük baskılı ebeveyn koçluğu ve SHM psikososyal destek yönlendirmesi önceliklendirilmelidir.");
  }
  extraSteps.push("• Türkiye akışı: ÇÖZGER → RAM eğitsel değerlendirme & Özel Eğitim → SHM Bireysel Sosyal Hizmet Danışmanlığı + 3 aylık ÇRS izlemi.");
  extraSteps.push("• Kanıt dışı vaatler (kök hücre, HBOT, şelasyon, GFCF diyet vb.) konusunda aile önceden koruyucu biçimde bilgilendirilmelidir.");

  const clinicalNote =
`OSB Erken Müdahale Klinik Eşleştirme Özeti (Eğitim / Karar Desteği)
------------------------------------------------------------------
Profil: ${ageLabel} | İletişim: ${VERBAL_LABELS[WIZARD.verbal]} | Erişim: ${ACCESS_LABELS[WIZARD.access]}
Öncelikli Hedefler: ${goalsText}
Ek Hassasiyetler: ${flagsText}

Önerilen 1. Basamak Model Kombinasyonu:
1) ${top3[0].model.name} — ${top3[0].model.bestFor}
2) ${top3[1].model.name} — ${top3[1].model.bestFor}
3) ${top3[2].model.name} — ${top3[2].model.bestFor}

Klinik Uygulama ve İzlem Notları:
${extraSteps.join("\n")}`;

  $("wizard-results").innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap">
      <h3 style="font-size:1.25rem">Bu Profil İçin En Uygun 3 Model</h3>
      <button class="btn btn-secondary btn-sm" id="btn-wiz-compare-top3">İlk 3 Modeli Yan Yana Karşılaştır →</button>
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
              <button class="btn btn-primary btn-sm" data-open-model="${esc(m.id)}">Klinik Detay</button>
              <button class="btn btn-secondary btn-sm" data-open-parent="${esc(m.id)}">Aileye 30 sn Anlatım</button>
            </div>
          </article>
        `;
      })
      .join("")}

    <div class="wiz-note-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap">
        <div>
          <span class="block-label" style="margin-bottom:2px">Hazır Poliklinik Öneri &amp; Eylem Planı</span>
          <span class="muted">Aileyle paylaşmak veya eğitim notuna eklemek için kopyalayın / yazdırın</span>
        </div>
        <button class="btn btn-primary btn-sm" id="btn-copy-wiz-note">Notu Kopyala</button>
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
  $("btn-copy-wiz-note").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(clinicalNote);
      toast("Poliklinik eşleştirme planı panoya kopyalandı.");
    } catch {
      toast("Kopyalama desteklenmiyor.");
    }
  });
  $("wizard-results").querySelectorAll("[data-open-model]").forEach((b) =>
    b.addEventListener("click", () => openModelModal(b.dataset.openModel, "clinician"))
  );
  $("wizard-results").querySelectorAll("[data-open-parent]").forEach((b) =>
    b.addEventListener("click", () => openModelModal(b.dataset.openParent, "parent"))
  );
}

/* ==================== MODEL MODAL (CLINICIAN + 30s PARENT) ==================== */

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
      <span class="block-label">Çekirdek İlkeler ve Teknikler</span>
      <ul class="clean-list">${m.corePrinciples.map((c) => `<li>${esc(c)}</li>`).join("")}</ul>
    </div>

    <div class="modal-block">
      <span class="block-label">7 Boyutta Kanıt Profili</span>
      <div class="chip-row">
        ${DATA.outcomesMeta
          .map((o) => `<span class="chip">${esc(o.label)}: ${hmGlyph(m.outcomesMatrix[o.key] || 1)}</span>`)
          .join("")}
      </div>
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

  const pitchFullText = `${m.name} — Aile Bilgilendirme Özeti\n\nNe yapar?\n${m.parentPitch.what}\n\nEvde bizim rolümüz ne?\n${m.parentPitch.homeRole}\n\nNe beklemeliyiz?\n${m.parentPitch.expectation}`;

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
    <button type="button" class="btn btn-secondary btn-sm" id="btn-copy-pitch">Aile Açıklamasını Kopyala</button>
  `;

  $("btn-copy-pitch").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(pitchFullText);
      toast("Aile bilgilendirme metni panoya kopyalandı.");
    } catch {
      toast("Kopyalama desteklenmiyor; metni elle seçebilirsiniz.");
    }
  });

  setModalTab(initialTab);
  $("model-modal").classList.remove("hidden");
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
}

/* ==================== TAB 3: COMPARE MATRIX ==================== */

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

function renderCompareTable() {
  const ids = [$("cmp-1").value, $("cmp-2").value, $("cmp-3").value].filter(Boolean);
  const unique = [...new Set(ids)].map((id) => MODELS.get(id)).filter(Boolean);
  const wrap = $("compare-table-wrap");
  if (unique.length < 2) {
    wrap.innerHTML = `<p class="muted" style="padding:24px">Karşılaştırma için en az 2 farklı model seçin.</p>`;
    return;
  }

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

/* ==================== TAB 4: CLINICAL CASES (10) ==================== */

function updateCasePill() {
  let correct = 0;
  for (const c of DATA.cases) {
    const chosen = STATE.caseAnswers[c.id];
    const opt = c.options.find((o) => o.id === chosen);
    if (opt?.correct) correct++;
  }
  $("nav-cases-pill").textContent = `${correct}/${DATA.cases.length}`;
  $("cases-score-text").textContent = `${correct} / ${DATA.cases.length}`;
}

function renderCasesView() {
  updateCasePill();
  if (!ACTIVE_CASE_ID) ACTIVE_CASE_ID = DATA.cases[0].id;

  $("cases-sidebar").innerHTML = DATA.cases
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
              <span class="block-label" style="margin-top:4px">Poliklinikte Aileye Kurulabilecek Örnek Cümle</span>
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

  const nextBtn = $("btn-next-case");
  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      const idx = DATA.cases.findIndex((x) => x.id === ACTIVE_CASE_ID);
      ACTIVE_CASE_ID = DATA.cases[(idx + 1) % DATA.cases.length].id;
      renderCasesView();
    });
  }
}

/* ==================== TAB 5: RED FLAGS (17) ==================== */

function renderRedFlags() {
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
    return;
  }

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
              <strong>Aileye poliklinik yanıtı:</strong> “${esc(r.parentScript)}”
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

/* ==================== TAB 6: PATHWAY, CHECKLISTS & BIB ==================== */

function renderPathwayAndBib() {
  $("pathway-grid").innerHTML = DATA.pathway
    .map(
      (p) => `
      <article class="pathway-card">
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

  // First 90 Days checklist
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

  // 7 Quality questions
  $("quality-list").innerHTML = DATA.qualityQuestions
    .map(
      (q) => `
      <div class="q7-item">
        <strong>${q.num}. ${esc(q.q)}</strong>
        <span>${esc(q.why)}</span>
      </div>`
    )
    .join("");

  // Bibliography
  const q = norm(BIB_QUERY);
  const refs = DATA.references.filter((r) => {
    if (!q) return true;
    return norm(`${r.citation} ${r.idTag} ${r.type}`).includes(q);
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

/* ==================== BOOTSTRAP ==================== */

async function init() {
  applyTheme(STATE.theme);
  try {
    const resp = await fetch("data/atlas-data.json?v=2.1");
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
  bindEvents();

  $("loading-shell").classList.add("hidden");
  renderMapAndCards();
  switchTab("map");
}

function bindEvents() {
  document.querySelectorAll(".nav-btn").forEach((b) =>
    b.addEventListener("click", () => switchTab(b.dataset.tab))
  );
  $("brand-home").addEventListener("click", (e) => {
    e.preventDefault();
    switchTab("map");
  });
  $("theme-toggle").addEventListener("click", () =>
    applyTheme(STATE.theme === "dark" ? "light" : "dark")
  );
  $("btn-hero-wizard").addEventListener("click", () => switchTab("wizard"));
  $("btn-hero-cases").addEventListener("click", () => switchTab("cases"));

  // Map filters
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

  // Delegated open modal & quick compare
  const onModelClick = (e) => {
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
    WIZARD = { age: "18-36", verbal: "preverbal", goals: new Set(["joint", "language"]), access: "medium", flags: new Set() };
    ["wiz-age", "wiz-verbal", "wiz-access"].forEach((gid) => {
      const k = gid.replace("wiz-", "");
      $(gid).querySelectorAll(".wiz-pill").forEach((p) => p.classList.toggle("active", p.dataset.val === WIZARD[k]));
    });
    $("wiz-goals").querySelectorAll(".wiz-pill").forEach((p) => p.classList.toggle("active", WIZARD.goals.has(p.dataset.val)));
    $("wiz-flags").querySelectorAll(".wiz-pill").forEach((p) => p.classList.remove("active"));
    renderWizardResults();
    toast("Sihirbaz seçimleri varsayılana sıfırlandı.");
  });
  $("btn-wizard-print").addEventListener("click", () => window.print());

  // Compare pickers & presets
  for (const id of ["cmp-1", "cmp-2", "cmp-3"]) {
    $(id).addEventListener("change", renderCompareTable);
  }
  document.querySelectorAll("[data-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const [a, b, c] = btn.dataset.preset.split(",");
      $("cmp-1").value = a || "";
      $("cmp-2").value = b || "";
      $("cmp-3").value = c || "";
      renderCompareTable();
    });
  });

  // Cases sidebar & reset
  $("cases-sidebar").addEventListener("click", (e) => {
    const item = e.target.closest("[data-case-id]");
    if (item) {
      ACTIVE_CASE_ID = item.dataset.caseId;
      renderCasesView();
    }
  });
  $("btn-reset-cases").addEventListener("click", () => {
    STATE.caseAnswers = {};
    saveState();
    renderCasesView();
    toast("Vaka yanıtları sıfırlandı.");
  });

  // Red flags filters
  $("rf-severity-pills").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sev]");
    if (!btn) return;
    RF_FILTERS.sev = btn.dataset.sev;
    $("rf-severity-pills").querySelectorAll(".topic-pill").forEach((p) =>
      p.classList.toggle("active", p.dataset.sev === RF_FILTERS.sev)
    );
    renderRedFlags();
  });
  $("rf-search").addEventListener("input", (e) => {
    RF_FILTERS.q = e.target.value;
    renderRedFlags();
  });

  // Pathway checklists & print
  $("d90-list").addEventListener("change", (e) => {
    const cb = e.target.closest("[data-d90-id]");
    if (!cb) return;
    STATE.d90Done[cb.dataset.d90Id] = cb.checked;
    saveState();
    renderPathwayAndBib();
  });
  $("btn-copy-7q").addEventListener("click", async () => {
    const txt = "Özel Eğitim / Rehabilitasyon Merkezine Sorulacak 7 Altın Soru\n\n" +
      DATA.qualityQuestions.map((q) => `${q.num}. ${q.q}\n   (${q.why})`).join("\n\n");
    try {
      await navigator.clipboard.writeText(txt);
      toast("7 altın kalite sorusu panoya kopyalandı.");
    } catch {
      toast("Kopyalama desteklenmiyor.");
    }
  });
  $("btn-print-handout").addEventListener("click", () => window.print());
  $("bib-search").addEventListener("input", (e) => {
    BIB_QUERY = e.target.value;
    renderPathwayAndBib();
  });

  // Modal controls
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
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && MODAL_MODEL_ID) closeModelModal();
  });
}

init();
