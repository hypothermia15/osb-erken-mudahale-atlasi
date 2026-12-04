# OSB Erken Müdahale Atlası

Otizm Spektrum Bozukluğunda (OSB) erken çocukluk müdahale modellerini **0–8 yaş ekseninde**, **3 kuramsal spektrumda** (*Yapılandırılmış/Davranışsal ↔ NDBI ↔ İlişki ve Ebeveyn Aracılı*) ve **güncel uluslararası kanıt düzeyleriyle** karşılaştıran interaktif ÇRS klinik eğitim ve karar destek atlası.

---

## Modüller ve İçerik

1. **Yaş Ekseni & 12 Erken Müdahale Modeli:**
   * **Yapılandırılmış / Davranışsal (4):** Lovaas / EIBI (UDA), STAR, TEACCH, PECS & ADİ (AAC)
   * **Doğal Gelişimsel Davranışsal — NDBI (5):** ESDM *(Erken Başlangıçlı Denver Modeli)*, JASPER, PRT *(Temel Tepki Öğretimi)*, LEAP, CTS *(Children's Toddler School)*
   * **İlişki & Ebeveyn Aracılı (3):** DIR / Floortime, ETEÇOM *(Responsive Teaching)*, PACT
   * Her modelde iki sekme: **Hekim / Asistan Görünümü** (kuram, yoğunluk, kanıt analizi, ölçme araçları, Türkiye bağlamı, doğrulanmış kaynaklar) ve **"Aileye 30 Saniyede Anlatım"** (kopyalanabilir poliklinik özeti).
2. **Yan Yana Karşılaştırma Matrisi:** 2 veya 3 modeli 10 klinik boyutta anında yan yana kıyaslama (+ hazır poliklinik kombinasyonları).
3. **Poliklinik Vaka Simülatörü (8 Vaka):** Gerçekçi ÇRS senaryolarında müdahale eşleştirme, kanıtlı gerekçe ve aileye kurulabilecek örnek cümleler.
4. **"Aileler Ne Soruyor?" — 17 Kırmızı Bayrak:** NICE CG170, ESCAP (2021), AAP (2020) ve AACAP kılavuzlarına göre önerilmeyen veya zararlı 17 müdahaleye empatik ve kanıta dayalı yanıt kartları.
5. **Türkiye Yönlendirme Yol Haritası & Kaynak Havuzu:** II. Ulusal Otizm Eylem Planı (2023–2030) doğrultusunda 6 adımlı ÇRS → ÇÖZGER → RAM/Özel Eğitim → SHM Bireysel Sosyal Hizmet Danışmanlığı akışı ve 24 doğrulanmış kaynak.

---

## Yerel Çalıştırma ve Doğrulama

```bash
# Veri bütünlüğü doğrulaması
python scripts/validate_data.py

# Yerel statik sunucu
python -m http.server 8081
```

## Yayınlama (GitHub Pages / Netlify)

* **GitHub Pages:** `.github/workflows/pages.yml` hazırdır (*Settings → Pages → GitHub Actions*).
* **Netlify:** `netlify.toml` doğrudan statik kök yayını için yapılandırılmıştır.

---

## Tıbbi Eğitim Sorumluluk Reddi

Bu atlas çocuk ve ergen psikiyatrisi asistanları, hekimler ve sağlık profesyonelleri için **eğitim ve klinik referans** amacıyla hazırlanmıştır; bireysel klinik değerlendirme veya tanı/tedavi kararlarının yerine geçmez.

## Lisans ve Atıf

* **Yazılım kodu:** MIT Lisansı ([LICENSE](LICENSE)).
* **Eğitim içeriği (`data/`):** CC BY-NC 4.0.
* Akademik atıf için [CITATION.cff](CITATION.cff) dosyasını kullanabilirsiniz.
