> [!TIP]
> **Canlı Uygulama (GitHub Pages):** [**Rehberi Doğrudan Aç →**](https://hypothermia15.github.io/osb-erken-mudahale-atlasi/) · **Tüm 27 Rehber:** [GitHub Ana Sayfa](https://github.com/hypothermia15#rehberler) *(12 Aralık 2026 itibarıyla [miracbarisusta.com](https://miracbarisusta.com/rehberler/)'da da yayında)*

# OSB Erken Müdahale Atlası (v3.1)

**Canlı Uygulama:** https://hypothermia15.github.io/osb-erken-mudahale-atlasi/

![OSB Erken Müdahale Atlası Önizleme](assets/og-image.png)

Otizm Spektrum Bozukluğunda (OSB) **13 erken çocukluk müdahale modelini** `0–8+ yaş` ekseninde, 3 kuramsal spektrumda (*Yapılandırılmış/Davranışsal ↔ NDBI ↔ İlişki ve Ebeveyn Aracılı*), **sıralanabilir 7 çıktılı kanıt ısı haritası**, **SVG 7 eksenli radar profilleri**, **yazdırılabilir TEACCH/PECS görsel destek kart stüdyosu** ve **interaktif klinik eşleştirme + 12 haftalık BEP hedef sihirbazıyla** sunan açık kaynaklı ÇRS eğitim ve karar destek atlası.

---

## Modüller ve v3.0 Özellikleri

1. **Yaş Ekseni, Sıralanabilir 7 Boyutlu Kanıt Isı Haritası & 13 Model:**
   * **Yapılandırılmış / Davranışsal (4):** Lovaas / EIBI (UDA), STAR, TEACCH, PECS & ADİ (AAC)
   * **Doğal Gelişimsel Davranışsal — NDBI (5):** ESDM, JASPER, PRT, LEAP, CTS
   * **İlişki & Ebeveyn Aracılı (4):** DIR / Floortime, ETEÇOM *(Responsive Teaching)*, PACT, Hanen *(More Than Words)*
   * Her model kartında: **Hekim / Asistan Görünümü (7 eksenli SVG radar profili dahil)** + kopyalanabilir **"Aileye 30 Saniyede Anlatım" + "Bugün Evde Deneyebileceğiniz 1 Somut Örnek"**.
2. **İnteraktif Klinik Eşleştirme & 12 Haftalık SMART BEP Sihirbazı:** Çocuğun yaşı, sözel düzeyi, klinik hedefleri, bölgesel erişimi ve eş tanı hassasiyetlerine (uyku, DEHB, duyusal hassasiyet, geçiş krizleri, ebeveyn tükenmişliği) göre en uygun ilk 3 model kombinasyonunu, **12 haftalık ölçülebilir BEP/ev hedeflerini**, **yaşa uygun ölçek bataryasını** ve paylaşılabilir/yazdırılabilir (PDF) poliklinik planını üretir.
3. **Yan Yana Karşılaştırma + Çoklu SVG Radar Grafiği:** 2–3 modeli üst üste **7 eksenli SVG radar profili**, otomatik klinik farklılık özeti ve 12 boyutlu matriste kıyaslama (+ 4 hazır poliklinik kombinasyonu, paylaşım linki ve yazdırma).
4. **Poliklinik Vaka Simülatörü (12 Vaka):** 15 aylıktan 6 yaşa kadar kategori filtreli gerçekçi ÇRS senaryoları (kız çocuklarda sosyal kamuflaj ve ağır uykusuzluk/agresyonda ilaç talebi dahil), kanıtlı gerekçeler ve kopyalanabilir aile iletişim cümleleri.
5. **"Aileler Ne Soruyor?" — 17 Kırmızı Bayrak & Hedef Belirti Farmakoterapi Rehberi:** NICE CG170, ESCAP (2021), AAP (2020), BAP (2018) ve FDA kaynaklı 17 kanıt dışı müdahale kartı (tek tıkla kopyalanabilir aile yanıtları) + çekirdek belirti ile eş tanı farmakoterapisinin net ayrımı (6 alan).
6. **Türkiye Klinik İş Akışı, Tıbbi Değerlendirme, Ölçekler & Doğrulanmış Literatür:**
   * 6 adımlı ÇÖZGER / RAM / Özel Eğitim / SHM sevk yolu + interaktif **İlk 90 Gün Kontrol Listesi** + **7 Altın Kalite Sorusu**
   * İnteraktif 10 maddelik **Multidisipliner Tıbbi Değerlendirme Kontrol Listesi** (AACAP / AAP / NICE CG128 — zorunlu vs klinik endikasyonlu tetkikler)
   * Filtrelenebilir **12 Standart Tarama, Tanı ve İzlem Ölçeği** (M-CHAT-R/F, CSBS-DP, STAT, RITA-T, SCQ, ADOS-2, ADI-R, CARS-2, SRS-2, Vineland-3, BOSCC, ABC) & **8 Prognostik Etken**
   * **32 Doğrulanmış Kaynak** (PubMed / PMID / DOI / NICE / FDA bağlantılı, tek tıkla kopyalanabilir)
7. **Global Hızlı Arama (`Ctrl+K`), Derin Bağlantı & Karanlık Mod:** Tüm 13 model, 17 kırmızı bayrak, 12 vaka, 12 ölçek, 6 ilaç rehberi ve 32 kaynak içinde anlık Türkçe arama (`Ctrl+K`); paylaşılabilir URL hash bağlantıları; tek satır üst menüde Açık / Karanlık Mod ve beyaz kağıt yazdırma stili (`@media print`).

---

## Yerel Çalıştırma ve Doğrulama

```bash
python scripts/validate_data.py
python -m http.server 8081
```

## Yayınlama (GitHub Pages / Netlify)

* **GitHub Pages:** `.github/workflows/pages.yml` (`main` push ile otomatik yayın).
* **Netlify:** `netlify.toml` doğrudan statik kök yayını için yapılandırılmıştır.

---

## Tıbbi Eğitim Sorumluluk Reddi & Lisans

Bu atlas eğitim ve klinik karar destek referansı olarak hazırlanmıştır; bireysel klinik değerlendirmenin yerine geçmez. Kodlar **MIT**, eğitim verileri **CC BY-NC 4.0** ile lisanslıdır ([LICENSE](LICENSE), [CITATION.cff](CITATION.cff)).
