/* OSB Erken Müdahale Atlası — v3.1 Görsel Katmanı
   - 12 temiz vektör AAC / PECS / TEACCH piktogramı (Açık/Karanlık/Yazdırma uyumlu)
   - İnteraktif "Önce–Sonra" (TEACCH) & "PECS İletişim Şeridi" stüdyosu + sesli okuma (tr-TR)
   - Türkiye 6 Adımlı Klinik Sevk Akış Şeması (SVG)
   - Çekirdek Belirti vs Eş Tanı Klinik Karar Ağacı (SVG) */

export const PICTO_CARDS = [
  {
    id: "dis",
    label: "Diş Fırçala",
    cat: "rutin",
    color: "#2563eb",
    svg: `<rect x="14" y="34" width="38" height="6" rx="3" fill="currentColor" opacity="0.22"/><path d="M14 37h34" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><rect x="40" y="25" width="12" height="9" rx="2.5" fill="none" stroke="currentColor" stroke-width="2.6"/><path d="M44 25v9M48 25v9" stroke="currentColor" stroke-width="1.8"/><path d="M22 14c-3.5 0-6 2.8-6 6.2 0 4.2 1.8 9.8 4 9.8 1.3 0 1.6-2.4 2-2.4s.7 2.4 2 2.4c2.2 0 4-5.6 4-9.8 0-3.4-2.5-6.2-6-6.2z" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2.4"/>`,
  },
  {
    id: "el",
    label: "El Yıka",
    cat: "rutin",
    color: "#0284c7",
    svg: `<path d="M16 18h20a6 6 0 0 1 6 6v3" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/><path d="M24 12v6M20 12h8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M42 33c-2.6 3.5-3.5 5.4-3.5 7a3.5 3.5 0 0 0 7 0c0-1.6-.9-3.5-3.5-7z" fill="currentColor" opacity="0.25" stroke="currentColor" stroke-width="2.2"/><path d="M16 44c4-3 10-3 14 0s10 3 18 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`,
  },
  {
    id: "su",
    label: "Su İç",
    cat: "ihtiyac",
    color: "#0ea5e9",
    svg: `<path d="M20 16h24l-3.5 32h-17L20 16z" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/><path d="M21.5 29c4-2 8 2 11 0s6.5-2 9.8 0L40.5 48h-17L21.5 29z" fill="currentColor" opacity="0.24"/><path d="M35 16l5-7h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: "yemek",
    label: "Yemek Ye",
    cat: "ihtiyac",
    color: "#d97706",
    svg: `<circle cx="32" cy="34" r="14" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2.6"/><circle cx="32" cy="34" r="8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2"/><path d="M12 18v12c0 3 2 5 4 5v15M16 18v10M50 18v32M50 18c-3.5 2.5-5 7-5 12h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`,
  },
  {
    id: "oyun",
    label: "Oyun / Blok",
    cat: "etkinlik",
    color: "#0f766e",
    svg: `<rect x="12" y="34" width="18" height="16" rx="3" fill="currentColor" opacity="0.24" stroke="currentColor" stroke-width="2.5"/><rect x="34" y="34" width="18" height="16" rx="3" fill="currentColor" opacity="0.12" stroke="currentColor" stroke-width="2.5"/><rect x="23" y="16" width="18" height="16" rx="3" fill="currentColor" opacity="0.32" stroke="currentColor" stroke-width="2.5"/><circle cx="32" cy="24" r="2.5" fill="currentColor"/>`,
  },
  {
    id: "kitap",
    label: "Kitap / Hikâye",
    cat: "etkinlik",
    color: "#7c3aed",
    svg: `<path d="M12 18c6 0 14 2 20 6 6-4 14-6 20-6v28c-6 0-14 2-20 6-6-4-14-6-20-6V18z" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/><path d="M32 24v28M18 27h8M18 34h8M38 27h8M38 34h8" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>`,
  },
  {
    id: "park",
    label: "Park / Salıncak",
    cat: "etkinlik",
    color: "#16a34a",
    svg: `<path d="M12 16h40M18 16l-6 34M46 16l6 34" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M25 16v22M39 16v22" stroke="currentColor" stroke-width="2.2"/><rect x="21" y="38" width="22" height="5" rx="2.5" fill="currentColor" opacity="0.3" stroke="currentColor" stroke-width="2.2"/><circle cx="50" cy="10" r="4" fill="currentColor" opacity="0.35"/>`,
  },
  {
    id: "muzik",
    label: "Müzik",
    cat: "etkinlik",
    color: "#db2777",
    svg: `<path d="M25 44V18l22-5v26" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M25 26l22-5" stroke="currentColor" stroke-width="2.4"/><circle cx="20" cy="44" r="5.5" fill="currentColor" opacity="0.28" stroke="currentColor" stroke-width="2.4"/><circle cx="42" cy="39" r="5.5" fill="currentColor" opacity="0.28" stroke="currentColor" stroke-width="2.4"/>`,
  },
  {
    id: "tuvalet",
    label: "Tuvalet",
    cat: "rutin",
    color: "#0f766e",
    svg: `<rect x="16" y="13" width="12" height="19" rx="2.5" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2.5"/><path d="M16 32h32c0 8-5.5 12-13 12h-6c-6 0-11-3.5-13-12z" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M24 44l-3 7h19l-2-7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`,
  },
  {
    id: "giyin",
    label: "Giyin",
    cat: "rutin",
    color: "#4f46e5",
    svg: `<path d="M22 15l-10 7 5 8 5-3v23h20V27l5 3 5-8-10-7c-2.5 3.5-6 5-10 5s-7.5-1.5-10-5z" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>`,
  },
  {
    id: "mola",
    label: "Mola / Sakinleş",
    cat: "ihtiyac",
    color: "#0d9488",
    svg: `<path d="M18 38a9 9 0 0 1 1-17.9A12 12 0 0 1 42 22a8 8 0 0 1 2 16H18z" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 46c3 2.5 7 2.5 10 0s7-2.5 10 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>`,
  },
  {
    id: "yardim",
    label: "Yardım / Daha",
    cat: "ihtiyac",
    color: "#b45309",
    svg: `<circle cx="32" cy="32" r="18" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2.6"/><path d="M32 22v20M22 32h20" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>`,
  },
];

export const PECS_STARTER_SVG = `<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="24" cy="20" r="7" fill="currentColor" opacity="0.22" stroke="currentColor" stroke-width="2.5"/><path d="M12 48c0-8 5.5-13 12-13s12 5 12 13" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M40 24c3-4 9-4 11 0 2.5 5-4 11-11 16-7-5-13.5-11-11-16 2-4 8-4 11 0z" fill="currentColor" opacity="0.28" stroke="currentColor" stroke-width="2.2" transform="translate(4 2) scale(0.85)"/></svg>`;

export function getPicto(id) {
  return PICTO_CARDS.find((c) => c.id === id) || PICTO_CARDS[0];
}

export function pictoSvg(card, size = 56) {
  return `<svg viewBox="0 0 64 64" width="${size}" height="${size}" style="color:${card.color}" aria-hidden="true">${card.svg}</svg>`;
}

export function speakTurkish(text) {
  try {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = "tr-TR";
      u.rate = 0.92;
      window.speechSynthesis.speak(u);
      return true;
    }
  } catch {}
  return false;
}

/* ==================== MODAL MINI VISUAL PREVIEW (TEACCH / PECS) ==================== */

export function buildModelVisualPreview(modelId) {
  if (modelId === "teacch") {
    const a = getPicto("dis");
    const b = getPicto("oyun");
    return `
      <div class="modal-visual-preview">
        <div class="mvp-head">
          <strong>Örnek TEACCH “Önce – Sonra” Görsel Çizelgesi</strong>
          <button type="button" class="btn btn-secondary btn-xs" data-jump-visuals="firstthen">Kendi Kartını Oluştur &amp; Yazdır →</button>
        </div>
        <div class="ft-mini-board">
          <div class="ft-mini-slot">
            <span class="ft-tag">1. ÖNCE</span>
            ${pictoSvg(a, 46)}
            <strong>${a.label}</strong>
          </div>
          <span class="ft-arrow" aria-hidden="true">→</span>
          <div class="ft-mini-slot ft-then">
            <span class="ft-tag">2. SONRA</span>
            ${pictoSvg(b, 46)}
            <strong>${b.label}</strong>
          </div>
        </div>
      </div>`;
  }
  if (modelId === "pecs") {
    const target = getPicto("su");
    return `
      <div class="modal-visual-preview">
        <div class="mvp-head">
          <strong>Örnek PECS / ADİ İstek Şeridi (Evre IV)</strong>
          <button type="button" class="btn btn-secondary btn-xs" data-jump-visuals="pecs">PECS Kart Stüdyosunu Aç &amp; Yazdır →</button>
        </div>
        <div class="ft-mini-board">
          <div class="ft-mini-slot">
            <span class="ft-tag">CÜMLE BAŞLANGICI</span>
            <div style="width:46px;height:46px;color:var(--primary)">${PECS_STARTER_SVG}</div>
            <strong>İstiyorum</strong>
          </div>
          <span class="ft-arrow" aria-hidden="true">+</span>
          <div class="ft-mini-slot ft-then">
            <span class="ft-tag">SEÇİLEN KART</span>
            ${pictoSvg(target, 46)}
            <strong>${target.label}</strong>
          </div>
        </div>
      </div>`;
  }
  return "";
}

/* ==================== 6-STEP TÜRKİYE CLINICAL PATHWAY SVG FLOWCHART ==================== */

export function buildPathwayFlowSvg() {
  const nodes = [
    { step: 1, title: "1. İlk Şüphe", sub: "Evde oyun hemen", badge: "0–1. Hafta" },
    { step: 2, title: "2. ÇRS & Odyoloji", sub: "Tanı + işitme", badge: "1–3. Hafta" },
    { step: 3, title: "3. ÇÖZGER", sub: "Sağlık kurulu", badge: "2–4. Hafta" },
    { step: 4, title: "4. RAM & BEP", sub: "Eğitsel karar", badge: "4–6. Hafta" },
    { step: 5, title: "5. Eğitim & SHM", sub: "Kurum + destek", badge: "6–10. Hafta" },
    { step: 6, title: "6. 3 Aylık İzlem", sub: "Veri + revizyon", badge: "Sürekli" },
  ];

  const cardW = 160;
  const gap = 26;
  const startX = 16;
  const y = 32;
  const cardH = 96;

  const boxes = nodes
    .map((n, i) => {
      const x = startX + i * (cardW + gap);
      const cx = x + cardW / 2;
      const arrow =
        i < nodes.length - 1
          ? `<path d="M ${x + cardW + 4} ${y + cardH / 2} H ${x + cardW + gap - 6}" stroke="var(--primary)" stroke-width="2.4" stroke-linecap="round"/><path d="M ${x + cardW + gap - 11} ${y + cardH / 2 - 5} L ${x + cardW + gap - 4} ${y + cardH / 2} L ${x + cardW + gap - 11} ${y + cardH / 2 + 5}" fill="none" stroke="var(--primary)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`
          : "";
      return `
        <g class="svg-flow-node" data-pathway-step="${n.step}" role="button" tabindex="0" style="cursor:pointer">
          <rect x="${x}" y="${y}" width="${cardW}" height="${cardH}" rx="12" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.4"/>
          <rect x="${x}" y="${y}" width="${cardW}" height="6" rx="3" fill="var(--primary)"/>
          <rect x="${cx - 42}" y="${y + 15}" width="84" height="19" rx="9.5" fill="var(--primary-soft)"/>
          <text x="${cx}" y="${y + 28}" text-anchor="middle" font-family="var(--font-mono)" font-size="10" font-weight="700" fill="var(--primary)">${n.badge}</text>
          <text x="${cx}" y="${y + 58}" text-anchor="middle" font-family="var(--font-serif)" font-size="14" font-weight="700" fill="var(--ink)">${n.title}</text>
          <text x="${cx}" y="${y + 78}" text-anchor="middle" font-family="var(--font-sans)" font-size="11.5" fill="var(--muted)">${n.sub}</text>
        </g>
        ${arrow}
      `;
    })
    .join("");

  return `
    <div class="diagram-card">
      <div class="diagram-head">
        <div>
          <span class="block-label" style="margin-bottom:2px">Görsel Sevk Akışı (II. Ulusal Otizm Eylem Planı)</span>
          <span class="muted">İlgili adımın detay kartına atlamak için herhangi bir kutuya tıklayın</span>
        </div>
      </div>
      <p class="mobile-scroll-hint" aria-hidden="true">↔ Sevk akışını yatay kaydırarak inceleyin</p>
      <div class="diagram-scroll">
        <svg class="clinical-svg" viewBox="0 0 1122 146" role="img" aria-label="Türkiye 6 adımlı erken müdahale yönlendirme akışı">
          ${boxes}
        </svg>
      </div>
    </div>
  `;
}

/* ==================== CORE VS COMORBIDITY CLINICAL DECISION TREE SVG ==================== */

export function buildDecisionTreeSvg() {
  return `
    <div class="diagram-card">
      <div class="diagram-head">
        <div>
          <span class="block-label" style="margin-bottom:2px">Klinik Karar Ağacı · NICE CG170 · ESCAP 2021 · BAP 2018</span>
          <strong>Çekirdek Belirti ≠ Eş Tanı — Ne Zaman Müdahale, Ne Zaman İlaç?</strong>
        </div>
      </div>
      <p class="mobile-scroll-hint" aria-hidden="true">↔ Karar ağacını yatay kaydırarak inceleyin</p>
      <div class="diagram-scroll">
        <svg class="clinical-svg" viewBox="0 0 1060 326" role="img" aria-label="OSB çekirdek belirti ve eş tanı klinik karar ağacı">
          <!-- Root Node -->
          <rect x="370" y="10" width="320" height="50" rx="12" fill="var(--primary)" />
          <text x="530" y="32" text-anchor="middle" font-family="var(--font-serif)" font-size="15.5" font-weight="700" fill="var(--surface)">OSB Tanısı veya Klinik Şüphesi</text>
          <text x="530" y="49" text-anchor="middle" font-family="var(--font-sans)" font-size="11.5" fill="var(--surface)" opacity="0.9">Önce kapsamlı değerlendirme ve aile iş birliği</text>

          <!-- Branch Connectors -->
          <path d="M 450 60 V 84 H 255 V 104" fill="none" stroke="var(--success)" stroke-width="2.5" stroke-linejoin="round"/>
          <path d="M 610 60 V 84 H 790 V 104" fill="none" stroke="var(--indigo)" stroke-width="2.5" stroke-linejoin="round"/>

          <!-- LEFT BRANCH: Core Symptoms -->
          <rect x="26" y="104" width="460" height="54" rx="11" fill="var(--success-soft)" stroke="var(--success)" stroke-width="1.6"/>
          <text x="256" y="127" text-anchor="middle" font-family="var(--font-serif)" font-size="15" font-weight="700" fill="var(--success)">ÇEKİRDEK OSB BELİRTİLERİ</text>
          <text x="256" y="145" text-anchor="middle" font-family="var(--font-sans)" font-size="12" fill="var(--ink-secondary)">Sosyal iletişim · Ortak dikkat · Oyun · Kısıtlı/yineleyici örüntüler</text>

          <path d="M 256 158 V 184" fill="none" stroke="var(--success)" stroke-width="2.2"/>

          <g class="svg-flow-node" data-tree-go="wizard" role="button" tabindex="0" style="cursor:pointer">
            <rect x="26" y="184" width="222" height="122" rx="11" fill="var(--surface)" stroke="var(--success)" stroke-width="1.5"/>
            <text x="137" y="207" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" font-weight="700" fill="var(--success)">1. BASAMAK TEDAVİ</text>
            <text x="137" y="229" text-anchor="middle" font-family="var(--font-serif)" font-size="14.5" font-weight="700" fill="var(--ink)">Erken Psiko-eğitsel</text>
            <text x="137" y="248" text-anchor="middle" font-family="var(--font-sans)" font-size="11.8" fill="var(--ink-secondary)">NDBI (ESDM, JASPER, PRT)</text>
            <text x="137" y="266" text-anchor="middle" font-family="var(--font-sans)" font-size="11.8" fill="var(--ink-secondary)">Ebeveyn Aracılı (PACT, ETEÇOM)</text>
            <text x="137" y="284" text-anchor="middle" font-family="var(--font-sans)" font-size="11.8" fill="var(--ink-secondary)">UDA · TEACCH · PECS/ADİ</text>
            <text x="137" y="300" text-anchor="middle" font-family="var(--font-sans)" font-size="10.8" font-weight="600" fill="var(--primary)">Sihirbazı Aç →</text>
          </g>

          <g class="svg-flow-node" data-tree-go="harmful" role="button" tabindex="0" style="cursor:pointer">
            <rect x="264" y="184" width="222" height="122" rx="11" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="1.5"/>
            <text x="375" y="207" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" font-weight="700" fill="var(--danger)">KESİNLİKLE ÖNERİLMEZ</text>
            <text x="375" y="229" text-anchor="middle" font-family="var(--font-serif)" font-size="14.5" font-weight="700" fill="var(--ink)">Çekirdek Belirtiye İlaç Yok</text>
            <text x="375" y="248" text-anchor="middle" font-family="var(--font-sans)" font-size="11.8" fill="var(--ink-secondary)">✕ Kök hücre · HBOT · Şelasyon</text>
            <text x="375" y="266" text-anchor="middle" font-family="var(--font-sans)" font-size="11.8" fill="var(--ink-secondary)">✕ GFCF diyet · Oksitosin · MMS</text>
            <text x="375" y="284" text-anchor="middle" font-family="var(--font-sans)" font-size="11.8" fill="var(--ink-secondary)">✕ Nörofeedback · Sekretin</text>
            <text x="375" y="300" text-anchor="middle" font-family="var(--font-sans)" font-size="10.8" font-weight="600" fill="var(--danger)">Zararlı Listeyi Süz →</text>
          </g>

          <!-- RIGHT BRANCH: Comorbid / Target Symptoms -->
          <rect x="530" y="104" width="504" height="54" rx="11" fill="var(--indigo-soft)" stroke="var(--indigo)" stroke-width="1.6"/>
          <text x="782" y="127" text-anchor="middle" font-family="var(--font-serif)" font-size="15" font-weight="700" fill="var(--indigo)">EŞLİK EDEN ZORLAYICI / HEDEF BELİRTİLER</text>
          <text x="782" y="145" text-anchor="middle" font-family="var(--font-sans)" font-size="12" fill="var(--ink-secondary)">Uyku · DEHB · Ağır İrritabilite / SIB · Anksiyete · Epilepsi</text>

          <path d="M 782 158 V 184" fill="none" stroke="var(--indigo)" stroke-width="2.2"/>

          <rect x="530" y="184" width="234" height="122" rx="11" fill="var(--surface)" stroke="var(--warning)" stroke-width="1.5"/>
          <text x="647" y="207" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" font-weight="700" fill="var(--warning)">ADIM 1 · ÖNCE DIŞLA &amp; DÜZENLE</text>
          <text x="647" y="229" text-anchor="middle" font-family="var(--font-serif)" font-size="14.5" font-weight="700" fill="var(--ink)">Tıbbi &amp; Davranışsal Kök</text>
          <text x="647" y="248" text-anchor="middle" font-family="var(--font-sans)" font-size="11.8" fill="var(--ink-secondary)">• Kabızlık, ağrı, diş, kulak, nöbet</text>
          <text x="647" y="266" text-anchor="middle" font-family="var(--font-sans)" font-size="11.8" fill="var(--ink-secondary)">• İşlevsel Davranış Analizi (FBA)</text>
          <text x="647" y="284" text-anchor="middle" font-family="var(--font-sans)" font-size="11.8" fill="var(--ink-secondary)">• PECS / Görsel Destek + Uyku Hijyeni</text>

          <path d="M 764 245 H 788" fill="none" stroke="var(--indigo)" stroke-width="2.2"/>
          <path d="M 783 240 L 790 245 L 783 250" fill="none" stroke="var(--indigo)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>

          <g class="svg-flow-node" data-tree-go="pharm" role="button" tabindex="0" style="cursor:pointer">
            <rect x="792" y="184" width="242" height="122" rx="11" fill="var(--surface)" stroke="var(--indigo)" stroke-width="1.5"/>
            <text x="913" y="207" text-anchor="middle" font-family="var(--font-mono)" font-size="10.5" font-weight="700" fill="var(--indigo)">ADIM 2 · YETERSİZ KALIRSA</text>
            <text x="913" y="229" text-anchor="middle" font-family="var(--font-serif)" font-size="14.5" font-weight="700" fill="var(--ink)">Hedef Farmakoterapi</text>
            <text x="913" y="248" text-anchor="middle" font-family="var(--font-sans)" font-size="11.6" fill="var(--ink-secondary)">Uyku → Melatonin</text>
            <text x="913" y="265" text-anchor="middle" font-family="var(--font-sans)" font-size="11.6" fill="var(--ink-secondary)">DEHB → Metilfenidat / Atomoksetin</text>
            <text x="913" y="282" text-anchor="middle" font-family="var(--font-sans)" font-size="11.6" fill="var(--ink-secondary)">Ağır SIB → Risperidon / Aripiprazol</text>
            <text x="913" y="299" text-anchor="middle" font-family="var(--font-sans)" font-size="10.8" font-weight="600" fill="var(--indigo)">6 İlaç Kartını Gör ↓</text>
          </g>
        </svg>
      </div>
    </div>
  `;
}

/* ==================== PRINTABLE VISUAL SUPPORT STUDIO (TEACCH + PECS) ==================== */

export function renderVisualCardsStudio(container, studioState, onUpdate, toastFn) {
  const firstCard = getPicto(studioState.firstId);
  const thenCard = getPicto(studioState.thenId);
  const firstLabel = (studioState.firstCustom || "").trim() || firstCard.label;
  const thenLabel = (studioState.thenCustom || "").trim() || thenCard.label;
  const pecsSelected = (studioState.pecsStrip || ["su"]).map(getPicto);

  container.innerHTML = `
    <div class="vstudio-grid">
      <!-- Panel A: TEACCH First-Then Board Builder -->
      <section class="handout-card vstudio-card">
        <div class="handout-head">
          <div>
            <p class="eyebrow">TEACCH · Yapılandırılmış Görsel Destek</p>
            <h3>“Önce – Sonra” Çizelge Oluşturucu</h3>
            <p class="muted" style="margin-top:3px">Geçiş krizlerini azaltmak için 1 görev + 1 ödül/etkinlik seçip doğrudan yazdırın.</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-ft-speak">🔊 Seslendir</button>
            <button type="button" class="btn btn-primary btn-sm" id="btn-ft-print">Yazdır / PDF</button>
          </div>
        </div>

        <div class="vstudio-pickers">
          <div class="picker-slot">
            <label for="ft-first-sel">1. ÖNCE (Yapılacak görev)</label>
            <select id="ft-first-sel" class="select-input">
              ${PICTO_CARDS.map((c) => `<option value="${c.id}" ${c.id === firstCard.id ? "selected" : ""}>${c.label}</option>`).join("")}
            </select>
            <input type="text" id="ft-first-custom" class="text-input" value="${studioState.firstCustom || ""}" placeholder="İsteğe bağlı özel metin…" />
          </div>
          <div class="picker-slot">
            <label for="ft-then-sel">2. SONRA (Sevilen etkinlik / ödül)</label>
            <select id="ft-then-sel" class="select-input">
              ${PICTO_CARDS.map((c) => `<option value="${c.id}" ${c.id === thenCard.id ? "selected" : ""}>${c.label}</option>`).join("")}
            </select>
            <input type="text" id="ft-then-custom" class="text-input" value="${studioState.thenCustom || ""}" placeholder="İsteğe bağlı özel metin…" />
          </div>
        </div>

        <div class="printable-ft-board" id="printable-ft-board">
          <div class="pft-slot pft-first">
            <span class="pft-banner">1. ÖNCE</span>
            <div class="pft-ico">${pictoSvg(firstCard, 78)}</div>
            <strong class="pft-lbl">${firstLabel}</strong>
          </div>
          <div class="pft-arrow" aria-hidden="true">➜</div>
          <div class="pft-slot pft-then">
            <span class="pft-banner">2. SONRA</span>
            <div class="pft-ico">${pictoSvg(thenCard, 78)}</div>
            <strong class="pft-lbl">${thenLabel}</strong>
          </div>
        </div>
      </section>

      <!-- Panel B: PECS / AAC Communication Strip Preview -->
      <section class="handout-card vstudio-card">
        <div class="handout-head">
          <div>
            <p class="eyebrow">PECS &amp; ADİ (AAC) · İletişim Şeridi Önizlemesi</p>
            <h3>İnteraktif İstek Şeridi &amp; Kes-Kullan Kartlar</h3>
            <p class="muted" style="margin-top:3px">Alttaki kartlara dokunarak cümle şeridine ekleyin; aileye poliklinikte PECS mantığını canlı gösterin.</p>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">
            <button type="button" class="btn btn-secondary btn-sm" id="btn-pecs-speak">🔊 Cümleyi Oku</button>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-pecs-clear">Temizle</button>
          </div>
        </div>

        <div class="pecs-strip-box">
          <div class="pecs-slot pecs-starter">
            <div style="width:46px;height:46px;color:var(--primary)">${PECS_STARTER_SVG}</div>
            <span>İstiyorum</span>
          </div>
          <span class="ft-arrow" aria-hidden="true">+</span>
          ${
            pecsSelected.length
              ? pecsSelected
                  .map(
                    (c, idx) => `
                  <button type="button" class="pecs-slot pecs-picked" data-pecs-rm="${idx}" title="Şeritten çıkar">
                    ${pictoSvg(c, 46)}
                    <span>${c.label}</span>
                  </button>`
                  )
                  .join("")
              : `<span class="muted" style="padding:10px">Aşağıdan 1–2 kart seçin…</span>`
          }
        </div>

        <div class="pecs-palette">
          ${PICTO_CARDS.map((c) => {
            const active = (studioState.pecsStrip || []).includes(c.id);
            return `
              <button type="button" class="pecs-tile ${active ? "on" : ""}" data-pecs-add="${c.id}">
                ${pictoSvg(c, 38)}
                <span>${c.label}</span>
              </button>`;
          }).join("")}
        </div>
        <p class="muted" style="margin-top:12px;font-size:12px">
          <strong>Not:</strong> Özgün vektör piktogramlar bu atlas için sıfır telifle üretilmiştir. Evde daha geniş sözcük dağarcığı için ücretsiz açık lisanslı <a href="https://mulberrysymbols.org/" target="_blank" rel="noopener noreferrer" class="source-link">Mulberry Symbols (CC BY-SA)</a> ve <a href="https://arasaac.org/" target="_blank" rel="noopener noreferrer" class="source-link">ARASAAC (CC BY-NC-SA)</a> arşivleri önerilir.
        </p>
      </section>
    </div>

    <!-- Printable 12-Card Cutout Sheet -->
    <section class="handout-card cutout-sheet-card" style="margin-top:18px">
      <div class="handout-head">
        <div>
          <p class="eyebrow">Evde Kes &amp; Kullan · 12 Temel Piktogram</p>
          <h3>Yazdırılabilir Başlangıç Görsel Destek Kart Seti</h3>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="btn-cutout-print">12 Kartlık Sayfayı Yazdır / PDF</button>
      </div>
      <div class="cutout-grid">
        ${PICTO_CARDS.map(
          (c) => `
          <div class="cutout-card">
            ${pictoSvg(c, 52)}
            <strong>${c.label}</strong>
          </div>`
        ).join("")}
      </div>
    </section>
  `;

  container.querySelector("#ft-first-sel").addEventListener("change", (e) => {
    studioState.firstId = e.target.value;
    onUpdate();
  });
  container.querySelector("#ft-then-sel").addEventListener("change", (e) => {
    studioState.thenId = e.target.value;
    onUpdate();
  });
  container.querySelector("#ft-first-custom").addEventListener("input", (e) => {
    studioState.firstCustom = e.target.value;
    const lbl = container.querySelector(".pft-first .pft-lbl");
    if (lbl) lbl.textContent = e.target.value.trim() || firstCard.label;
  });
  container.querySelector("#ft-then-custom").addEventListener("input", (e) => {
    studioState.thenCustom = e.target.value;
    const lbl = container.querySelector(".pft-then .pft-lbl");
    if (lbl) lbl.textContent = e.target.value.trim() || thenCard.label;
  });
  container.querySelector("#btn-ft-speak").addEventListener("click", () => {
    const phrase = `Önce ${firstLabel}, sonra ${thenLabel}.`;
    speakTurkish(phrase);
    if (toastFn) toastFn(`🔊 “${phrase}”`);
  });
  container.querySelector("#btn-ft-print").addEventListener("click", () => window.print());
  container.querySelector("#btn-cutout-print").addEventListener("click", () => window.print());

  container.querySelectorAll("[data-pecs-add]").forEach((b) =>
    b.addEventListener("click", () => {
      const id = b.dataset.pecsAdd;
      const list = studioState.pecsStrip || [];
      if (list.length >= 3) list.shift();
      list.push(id);
      studioState.pecsStrip = list;
      const c = getPicto(id);
      speakTurkish(`${c.label} istiyorum`);
      onUpdate();
    })
  );
  container.querySelectorAll("[data-pecs-rm]").forEach((b) =>
    b.addEventListener("click", () => {
      studioState.pecsStrip.splice(Number(b.dataset.pecsRm), 1);
      onUpdate();
    })
  );
  container.querySelector("#btn-pecs-clear").addEventListener("click", () => {
    studioState.pecsStrip = [];
    onUpdate();
  });
  container.querySelector("#btn-pecs-speak").addEventListener("click", () => {
    if (!pecsSelected.length) {
      if (toastFn) toastFn("Önce aşağıdan en az 1 iletişim kartı seçin.");
      return;
    }
    const phrase = `${pecsSelected.map((c) => c.label).join(" ve ")} istiyorum!`;
    speakTurkish(phrase);
    if (toastFn) toastFn(`🔊 “${phrase}”`);
  });
}
