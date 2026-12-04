# OSB Erken Müdahale Atlası (v2.0)

Otizm Spektrum Bozukluğunda (OSB) **13 erken çocukluk müdahale modelini** `0–8+ yaş` ekseninde, 3 kuramsal spektrumda (*Yapılandırılmış/Davranışsal ↔ NDBI ↔ İlişki ve Ebeveyn Aracılı*), 7 çıktılı kanıt ısı haritasıyla ve **interaktif klinik eşleştirme sihirbazıyla** sunan ÇRS eğitim ve karar destek atlası.

---

## Modüller ve Özellikler

1. **Yaş Ekseni, 7 Boyutlu Kanıt Isı Haritası & 13 Model:**
   * **Yapılandırılmış / Davranışsal (4):** Lovaas / EIBI (UDA), STAR, TEACCH, PECS & ADİ (AAC)
   * **Doğal Gelişimsel Davranışsal — NDBI (5):** ESDM, JASPER, PRT, LEAP, CTS
   * **İlişki & Ebeveyn Aracılı (4):** DIR / Floortime, ETEÇOM *(Responsive Teaching)*, PACT, Hanen *(More Than Words)*
   * Her modelde: **Hekim / Asistan Görünümü** + kopyalanabilir **"Aileye 30 Saniyede Anlatım"** sekmesi.
2. **İnteraktif Klinik Eşleştirme Sihirbazı:** Çocuğun yaşı, sözel düzeyi, klinik hedefleri, bölgesel erişimi ve ek hassasiyetlerine göre en uygun ilk 3 model kombinasyonunu hesaplar; kopyalanabilir ve **yazdırılabilir (PDF)** poliklinik öneri notu üretir.
3. **Yan Yana Karşılaştırma Matrisi:** 2–3 modeli 12 klinik boyutta anında karşılaştırma (+ 4 hazır poliklinik kombinasyonu).
4. **Poliklinik Vaka Simülatörü (10 Vaka):** 15 aylıktan 6 yaşa kadar gerçekçi ÇRS senaryoları, kanıtlı gerekçeler ve aileye kurulabilecek örnek cümleler.
5. **"Aileler Ne Soruyor?" — 17 Kırmızı Bayrak:** NICE CG170, ESCAP (2021), AAP (2020) ve AACAP kılavuzlarına göre önerilmeyen/zararlı 17 müdahaleye empatik poliklinik yanıtları.
6. **Türkiye Yönlendirme Yol Haritası, İlk 90 Gün Kontrol Listesi & 7 Altın Kalite Sorusu:** Yazdırılabilir aile rehberi + 25 doğrulanmış kaynak.
7. **Açık / Karanlık Mod & Yazdırma Stili:** Üst menüde belirgin `Karanlık Mod / Açık Mod` anahtarı, sistem teması uyumu ve karanlık modda bile temiz beyaz kağıda çıktı veren `@media print` stili.

---

## Yerel Çalıştırma ve Doğrulama

```bash
python scripts/validate_data.py
python -m http.server 8081
```

## Yayınlama (GitHub Pages / Netlify)

* **GitHub Pages:** `.github/workflows/pages.yml` hazırdır (*Settings → Pages → GitHub Actions*).
* **Netlify:** `netlify.toml` doğrudan statik kök yayını için yapılandırılmıştır.

---

## Tıbbi Eğitim Sorumluluk Reddi & Lisans

Bu atlas eğitim ve klinik karar destek referansı olarak hazırlanmıştır; bireysel klinik değerlendirmenin yerine geçmez. Kodlar **MIT**, eğitim verileri **CC BY-NC 4.0** ile lisanslıdır ([LICENSE](LICENSE), [CITATION.cff](CITATION.cff)).
