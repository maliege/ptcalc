const { p, h1, h2, bullets, table, kv } = require("./lib");
const { A, B, C, SRC_REL, LIQ_REL, liquid, lineOf } = require("./oiml-source");

const meta = {
  docNo: "PTC-VAL-ALC-06",
  rev: "00",
  status: "TASLAK — bağımsız teknik kontrolörün doğrulamasına sunulacak",
  title: "Kaynak Kod İnceleme Raporu",
  system: "Alkol Seyreltme Aracı (ptcalc.tr/alcohol-dilution)",
  version: "İncelenen commit: daf779b (dev dalı), 2026-10-23; ek inceleme (§8): v1.3.0, commit c76b1ec, 2026-12-24",
  related: "PTC-VAL-ALC-04 FS; PTC-VAL-ALC-05 DS; PTC-VAL-ALC-03 Risk Değerlendirmesi",
  revisions: [["00", "", "İlk yayın (inceleme taslağı).", "—"]],
};

// İnceleme anındaki kayıtlar. Bu bölüm bir kayıttır; kod sonradan değişse de güncellenmez.
const REVIEW = {
  commit: "daf779b",
  date: "2026-10-23",
  sdk: ".NET SDK 10.0.402 (Windows 11)",
  testsAll: "740 test, 740 başarılı, 0 başarısız",
  testsScope: "38 test (AlcoholometryTests, NumericCellParserTests), 38 başarılı",
  files: [
    ["PTCalc.Core/Core/Alcoholometry/OimlAlcoholometry.cs", "202d812b96b0"],
    ["PTCalc.Core/Core/Alcoholometry/AlcoholDilution.cs", "98ed1d1ae188"],
    ["PTCalc.Core/Helpers/NumericCellParser.cs", "98d436dc7942"],
    ["PTCalc/Pages/Apps/AlcoholDilution.razor", "2a2fa9445120"],
    ["PTCalc.Core/Resources/CoreText.en.tsv", "31b4688d247a"],
    ["PTCalc/Resources/SharedResource.en.resx", "2929d85fa6ac ¹"],
    ["PTCalc/Components/Guides/AlcoholDilutionGuide.razor", "e915c5063418"],
    ["PTCalc/Pages/AboutApps/AlcoholDilutionAbout.razor", "67bb9d5700ff"],
    ["PTCalc.Core.Tests/AlcoholometryTests.cs", "c7275611eb92"],
    ["PTCalc.Core.Tests/NumericCellParserTests.cs", "e30357708ac4"],
    ["PTCalc.Core.Tests/oiml_r22_reference.json", "6eb55d858837"],
    ["tools/make_oiml_reference.py", "0cc71d5fa5e8"],
  ],
  // refcalc.numericChecks() ve compare.js çıktıları (2026-10-23).
  numeric: {
    maxSteps: 24, maxStepsAt: "%97,66 v/v", maxG: "0,3987", maxGAt: "w = 1",
    monotonePoints: "610 061", minStep: "0,0006 kg/m³ (−20 °C, %18,93 w/w)", roundTrip: "2,8·10⁻¹¹",
  },
  compare: [
    ["%v/v → %w/w (0–100, 0,1 adım)", "1 001", "6,2·10⁻¹¹ %"],
    ["%w/w → %v/v (0–100, 0,1 adım)", "1 001", "1,7·10⁻¹¹ %"],
    ["ρ(p, t) (p 0–100, t −20…40, 1'er adım)", "6 161", "2,4·10⁻¹⁰ kg/m³"],
    ["ρ → %w/w ters çevirme (aynı ızgara)", "6 161", "9,3·10⁻¹¹ %"],
    ["Seyreltme (16 vaka, iki tür, −5…35 °C; 9 çıktı alanı)", "144", "1,9·10⁻¹⁰ mL/g"],
  ],
  tableTolerance: { cells: "6 889", needed: 5, boundary: 5 },
};

// Ek inceleme (§8): ilk incelemeden sonra kapsamdaki kodda yapılan değişiklikler. Bu da bir kayıttır.
const SUPP = {
  tag: "v1.3.0",
  commit: "c76b1ec",
  date: "2026-12-24",
  sdk: ".NET SDK 11.0.101, hedef net10.0 (Windows 11)",
  testsAll: "836 test, 836 başarılı, 0 başarısız",
  testsScope: "117 test (AlcoholometryTests, OimlLiquidRangeTests, NumericCellParserTests, BuildInfoTests), 117 başarılı",
  compare: "UYGUN; beş karşılaştırmada en büyük fark 2,4·10⁻¹⁰ (sınır 1·10⁻⁶)",
  numeric: "Dört ölçüt UYGUN: en çok 24 adım; |g′| en büyük 0,3987; 610 061 noktada tekdüze; gidiş–dönüş farkı 2,8·10⁻¹¹",
  changes: [
    ["12954ec", "v1.2.0", "KI-01: iterasyon adım sınırında InvalidOperationException ve adım sınırı verilebilen internal aşırı yükleme. KI-02: tablo testinde tam eşitlik; 0,01 payı yalnız yuvarlama sınırındaki hücrelerde. KI-03 (E-8): girdi değişince sonucun silinmesi."],
    ["ca84243", "v1.3.0", "E-7: NumericCellParser.IsAmbiguousGrouping ve arayüzde okuma uyarısı."],
    ["86b4add", "v1.3.0", "E-1, E-2: BuildInfo, sürüm satırı, yazdırılabilir hesap kaydı, print-record.js; sekme değişiminde sonuçların silinmesi."],
    ["fb5471e", "v1.3.0", "E-9: OimlLiquidRange ve arayüzde donma bölgesi uyarısı."],
  ],
  // v1.3.0 etiketindeki blob özetleri (git rev-parse v1.3.0:<dosya>).
  files: [
    ["PTCalc.Core/Core/Alcoholometry/OimlAlcoholometry.cs", "d8256abac683", "Değişti (yalnız KI-01)"],
    ["PTCalc.Core/Core/Alcoholometry/AlcoholDilution.cs", "98ed1d1ae188", "Aynı"],
    ["PTCalc.Core/Core/Alcoholometry/OimlLiquidRange.cs", "052df47270ba", "Yeni"],
    ["PTCalc.Core/Helpers/NumericCellParser.cs", "98d5d6a90680", "Değişti (IsAmbiguousGrouping eklendi)"],
    ["PTCalc.Core/Helpers/BuildInfo.cs", "a7185e028edb", "Yeni"],
    ["PTCalc/Pages/Apps/AlcoholDilution.razor", "6a992ce08cc5", "Değişti"],
    ["PTCalc/wwwroot/js/print-record.js", "22c9603e5f0a", "Yeni"],
    ["PTCalc.Core/Resources/CoreText.en.tsv", "1afe31620bbb", "Değişti"],
    ["PTCalc/Resources/SharedResource.en.resx", "c59f20dfb610", "Değişti"],
    ["PTCalc.Core.Tests/AlcoholometryTests.cs", "0e8023a7926a", "Değişti (KI-01, KI-02)"],
    ["PTCalc.Core.Tests/OimlLiquidRangeTests.cs", "8299f5b84af7", "Yeni"],
    ["PTCalc.Core.Tests/NumericCellParserTests.cs", "0d70eb498daf", "Değişti"],
    ["PTCalc.Core.Tests/BuildInfoTests.cs", "5eac6ec30c2b", "Yeni"],
  ],
};
const RAZOR = "PTCalc/Pages/Apps/AlcoholDilution.razor";
const ALC = "PTCalc.Core/Core/Alcoholometry/OimlAlcoholometry.cs";
const at = (rel, needle) => lineOf(rel, needle).replace(/^.*\//, "");

const RES = { w: 1300, h: "Sonuç" };
const CHECK_COLS = [{ w: 700, h: "No" }, { w: 3300, h: "İnceleme ölçütü" }, RES, { w: 3438, h: "Kanıt / not" }, { w: 900, h: "BK ✓" }];

const body = [
  h1("1. Amaç"),
  p("Bu rapor, Alkol Seyreltme aracının kaynak kodunun Tasarım Spesifikasyonuna (PTC-VAL-ALC-05) uygunluğunu, hesap yönteminin doğruluğunu, girdi denetimini, hata yönetimini, yerelleştirmeyi ve otomatik testlerin yeterliliğini inceler (Annex 11 §4.6; GAMP 5 Kategori 5). Bulgular sınıflandırılır ve kapanışları izlenir."),

  h1("2. İncelemenin Niteliği ve Bağımsızlık"),
  p("Bu raporun ilk taslağı yapay zekâ destekli bir kod incelemesiyle (Anthropic Claude) hazırlanmıştır: kod okunmuş, otomatik testler koşulmuş ve hesaplar sistemden ayrı yazılmış bir referans hesapla karşılaştırılmıştır. Bu taslak, Validasyon Planı'nın gerektirdiği bağımsız insan incelemesinin yerini tutmaz."),
  p("**Bağımsız teknik kontrolör:** her inceleme ölçütünü (§4) kendisi doğrular ve \"BK ✓\" sütununu paraflar; Ek A'daki katsayıları OIML R 22 basılı Ek'iyle kendisi karşılaştırır; bulguların (§6) sınıfını onaylar ya da değiştirir. Kontrolör raporu \"Hazırlayan\" olarak imzalar; imza, incelemenin kontrolör tarafından yapıldığını ve sonuçlarını üstlendiğini beyan eder. Geliştirici \"Kontrol Eden\" olarak yalnız bulguların teknik olarak anlaşıldığını imzalar (PTC-VAL-ALC-00 §9)."),

  h1("3. Kapsam ve İnceleme Ortamı"),
  ...kv([
    ["İncelenen commit", `${REVIEW.commit} (dev dalı)`],
    ["İnceleme tarihi", REVIEW.date],
    ["Derleme ortamı", REVIEW.sdk],
    ["Tüm test paketi", REVIEW.testsAll],
    ["Kapsamdaki testler", REVIEW.testsScope],
    ["Referans hesap", "tools/validation-docs/refcalc.js: OIML formülünün ayrı JavaScript uygulaması; ters dönüşümler sistemden farklı yöntemle (ikiye bölme) çözülür. Katsayılar kaynak koddan okunur; aynılıkları Ek A ile denetlenir."],
    ["Sistem çıktısı", "tools/validation-docs/syscheck: derlenmiş PTCalc.Core kitaplığını çağırıp sonuçları yazar; compare.js referansla karşılaştırır."],
  ], 2600),
  h2("3.1 İncelenen dosyalar"),
  ...table([{ w: 6800, h: "Dosya" }, { w: 2838, h: "Git blob (ilk 12)" }], REVIEW.files),
  p("¹ Çalışma kopyasında bu dosyada kapsam dışı (üçgen faz diyagramı) commit edilmemiş değişiklikler vardı; inceleme commit'teki hâline göre yapılmıştır. Diğer dosyalar commit'le aynıdır.", { run: { size: 16, italics: true } }),

  h1("4. İnceleme Ölçütleri ve Sonuçlar"),
  p("Sonuç: **Uygun**, **Bulgu** (bkz. §6) ya da **BK** (yalnız bağımsız kontrolör yapabilir). \"BK ✓\" sütunu kontrolörün parafı içindir."),
  h2("4.1 Hesap yöntemi"),
  ...table(CHECK_COLS, [
    ["K-01", "Formülün yapısı DS §6.1 ile aynı: A terimleri w⁰…w¹¹, B terimleri (t−20)¹…⁶, C terimleri w^k·(t−20)^i, m = (11, 10, 9, 4, 2).", "Uygun", "OimlAlcoholometry.cs:178–197. Tablo I ve II'de −20…40 °C basılı değerler yeniden üretiliyor.", ""],
    ["K-02", "Katsayıların OIML R 22 Ek'iyle birebir aynılığı.", "BK", `Ek A (${A.length + B.length + C.flat().length} katsayı). Dolaylı kanıt: 6 889 basılı hücre yeniden üretiliyor.`, ""],
    ["K-03", "Birimler: w kütle kesri (yüzde/100), yoğunluk kg/m³, seyreltmede g/mL (÷1000), g/mL girdisi ×1000.", "Uygun", "AlcoholDilution.cs:76–78; AlcoholDilution.razor ComputeStrength.", ""],
    ["K-04", "%w/w → %v/v dönüşümü DS §6.2 ile aynı.", "Uygun", "MassToVolumePercent; referansla en büyük fark 1,7·10⁻¹¹ %.", ""],
    ["K-05", "%v/v → %w/w sabit nokta iterasyonunun yakınsaması.", "Uygun", `|g′| en büyük ${REVIEW.numeric.maxG} (${REVIEW.numeric.maxGAt}); 0,01 adımlı 10 001 noktada en çok ${REVIEW.numeric.maxSteps} adım (${REVIEW.numeric.maxStepsAt}); sınır 200.`, ""],
    ["K-06", "İterasyon sınırına ulaşıldığında davranış.", "Bulgu", "KI-01.", ""],
    ["K-07", "Yoğunluktan derece: ρ'nun w ile tekdüze azalması (ikiye bölmenin önkoşulu).", "Uygun", `${REVIEW.numeric.monotonePoints} noktada (−20…40 °C, 1 °C; %0–100, 0,01) tekdüze; en küçük adım ${REVIEW.numeric.minStep}.`, ""],
    ["K-08", "İkiye bölmenin durması ve sonucu.", "Uygun", "Aralık 1e-12'nin altına yaklaşık 40 adımda iner; adım sınırına ulaşılamaz (DS-N2).", ""],
    ["K-09", "Seyreltme kütle dengesi ve hacimler DS §6.5 ile aynı.", "Uygun", "AlcoholDilution.Build; 16 vakada referansla en büyük fark 1,9·10⁻¹⁰.", ""],
    ["K-10", "Sayısal duyarlık: büyük katsayılı polinomda basamak kaybı ve tolerans seçimi.", "Uygun", "Polinom [0, 1]'de değerlendirilir; |Aₖ| ≤ 7,5·10⁵, ρ ≈ 10³: yaklaşık 3 basamak kayıp, 1e-12 toleransı ulaşılabilir. Referansla farklar 10⁻¹⁰ düzeyinde.", ""],
  ]),
  h2("4.2 Girdi, hata yönetimi ve arayüz"),
  ...table(CHECK_COLS, [
    ["K-11", "Her açık hesap yöntemi girdisini kendisi denetler (NaN, sonsuz, aralık).", "Uygun", "CheckPercent, CheckTemperature, CheckAmount, CheckStrengths, MassPercentFromDensity aralık denetimi. Sonsuz değerler aralık sınırlarınca reddedilir.", ""],
    ["K-12", "Miktar için üst sınır.", "Gözlem", "KI-04.", ""],
    ["K-13", "Sayı okuma kuralı FS-ALC-40 ile aynı; kültürden bağımsız.", "Uygun", "NumericCellParser.cs:61–101; NumericCellParserTests.", ""],
    ["K-14", "\"NaN\" ve \"Infinity\" metinlerinin okunması.", "Gözlem", "KI-05.", ""],
    ["K-15", "Hata yönetimi: geçersiz girdide sonuç gösterilmez.", "Uygun", "Sonuç alanı hesaptan önce null (razor:267, 282, 294); ArgumentException yakalanır (razor:309).", ""],
    ["K-16", "Girdi değişince eski sonucun kaldırılması (URS-ALC-INP-08).", "Bulgu", "KI-03.", ""],
    ["K-17", "Kütlece tarifte sıcaklık denetimi.", "Gözlem", "KI-07.", ""],
    ["K-18", "Biçimlendirme FS-ALC-52/53 ile aynı (F2, F5, 0.##, 0.#; Pct dil kuralı).", "Uygun", "AlcoholDilution.razor F() ve Pct().", ""],
    ["K-19", "Sayfadaki tüm @L[...] anahtarlarının İngilizce karşılığı var.", "Uygun", "46 anahtarın 46'sı SharedResource.en.resx'te (commit'teki hâli); hesap kitaplığının 6 iletisi CoreText.en.tsv'de.", ""],
    ["K-20", "Güvenlik: girdi yalnız sayıya çevrilir; dosya, ağ, veritabanı erişimi yok; çıktı Blazor tarafından HTML olarak kodlanır.", "Uygun", "Sayfada MarkupString ya da JS çağrısı yok.", ""],
  ]),
  h2("4.3 Testler ve referans verisi"),
  ...table(CHECK_COLS, [
    ["K-21", "Otomatik testler kapsamdaki açık API'yi ve URS doğruluk ölçütlerini kapsıyor.", "Uygun", "DS §12. Eksikler OQ'da tamamlanır (E-4, E-5).", ""],
    ["K-22", "Tablo testinin toleransı açıklamasıyla tutarlı.", "Bulgu", "KI-02.", ""],
    ["K-23", "Referans verisinin üretimi hesap kodundan bağımsız.", "Uygun", "make_oiml_reference.py yalnız PDF metnini ve tablonun iç tutarlılığını kullanır; hesap kodunu çağırmaz.", ""],
    ["K-24", "OCR süzgecinin saptayamadığı hata türleri.", "Gözlem", "KI-06.", ""],
    ["K-25", "Derleme uyarısız; CI uyarıları hata sayıyor.", "Uygun", "test.yml: dotnet build -warnaserror; yerel derleme uyarısız.", ""],
  ]),

  h1("5. Sayısal Denetimler"),
  h2("5.1 Sistem ile referans hesabın karşılaştırması"),
  p("Derlenmiş PTCalc.Core kitaplığının (syscheck) çıktıları referans hesapla (refcalc.js) karşılaştırılmıştır. Kabul sınırı 1·10⁻⁶ (compare.js)."),
  ...table([{ w: 5000, h: "Karşılaştırma" }, { w: 1600, h: "Nokta" }, { w: 3038, h: "En büyük mutlak fark" }], REVIEW.compare),
  h2("5.2 Basılı tablo karşılaştırmasında 0,01 payının kullanımı"),
  p(`Referans hesapla ${REVIEW.tableTolerance.cells} basılı hücrenin ${REVIEW.tableTolerance.needed}'inde 2 ondalığa yuvarlanmış değer basılı değerden 0,01 farklıdır; bu hücrelerin ${REVIEW.tableTolerance.boundary}'i de yuvarlama sınırındadır (yuvarlanmamış değerin üçüncü ondalığı 4 ya da 5). Geri kalan tüm hücreler basılı değerle tam aynıdır. Sistem, testin açıklamasındaki daha sıkı ölçütü fiilen karşılamaktadır; ancak test bu ölçütü uygulamamaktadır (KI-02).`),

  h1("6. Bulgular"),
  ...table([{ w: 800, h: "No" }, { w: 1000, h: "Sınıf" }, { w: 2000, h: "Konum" }, { w: 3438, h: "Bulgu ve öneri" }, { w: 1200, h: "İlişki" }, { w: 1200, h: "Kapanış (BK paraf/tarih)" }], [
    ["KI-01", "Minör", "OimlAlcoholometry.cs:135–141", `VolumeToMassPercent ${200} adımda yakınsamazsa son değeri uyarısız döndürür. Yakınsama sayısal olarak gösterildi (en çok ${REVIEW.numeric.maxSteps} adım), ancak sessiz dönüş savunmacı tasarıma aykırıdır. **Öneri:** döngü sonunda InvalidOperationException fırlatılması ve bunu sınayan bir test.`, "DS-N1, R-03", ""],
    ["KI-02", "Minör", "AlcoholometryTests.cs:45 (açıklama :11)", "Test, açıklamasında yalnız yuvarlama sınırındaki hücrelere 0,01 pay tanındığını söylerken bu payı tüm hücrelere uygular. Böylece 0,01'lik sistematik bir hata testten geçebilir. **Öneri:** tam eşitlik istenmesi; 0,01 payının yalnız yuvarlanmamış değerin yuvarlama sınırına yakın olduğu hücrelerde (üçüncü ondalık 4 ya da 5) tanınması; payı kullanan hücre sayısının raporlanması.", "R-10", ""],
    ["KI-03", "Majör", "AlcoholDilution.razor:46–114", "Girdi alanları @bind ile bağlıdır ve değişimde sonuç kaldırılmaz; Hesapla'ya basılmadan ekranda eski girdilere ait sonuç kalır. URS-ALC-INP-08 karşılanmıyor. **Öneri:** FS-ALC-63 (@bind:after ile sonucun null yapılması) ve OQ testi.", "E-8, R-13", ""],
    ["KI-04", "Gözlem", "AlcoholDilution.cs:101–105", "Miktar için üst sınır yoktur. Yaklaşık 2·10³⁰⁵ mL'nin üstünde ara çarpım taşar ve sonuçlar sonsuz/NaN olur. Gerçekçi kullanımda erişilemez. **Öneri:** isteğe bağlı olarak sonuçların sonlu olduğunun denetlenmesi.", "—", ""],
    ["KI-05", "Gözlem", "NumericCellParser.cs:100", "Invariant kültür \"NaN\" ve \"Infinity\" metinlerini sayı olarak kabul eder. Hesap kitaplığı bu değerleri aralık denetimiyle reddeder; kullanıcı \"sayı girin\" yerine aralık iletisini görür. Sonuç üretilmez. **Öneri:** değişiklik gerekmez; FS-ALC-40'a not düşülebilir.", "—", ""],
    ["KI-06", "Gözlem", "make_oiml_reference.py:25, :68", "OCR süzgeci komşu hücrelerden 0,025'ten az sapan hataları ayırt edemez; son basamakta 1–2 birimlik bir okuma hatası referansa girebilir. Bu, testin 0,02'den küçük hataları ayırt etme gücünü sınırlar. **Öneri:** Ph. Eur. 5.5 ile ikinci referans (E-4) ve rastgele hücrelerin basılı tabloyla elle karşılaştırılması (OQ).", "R-09", ""],
    ["KI-07", "Gözlem", "AlcoholDilution.cs:65–71, :76", "Kütlece tarifte sıcaklık yalnız yaklaşık hacimler için kullanılır, yine de −20…40 °C dışı reddedilir. Tutucu davranıştır; kütlece hazırlığı engellemez çünkü sıcaklık alanı serbestçe 20 bırakılabilir. **Öneri:** değişiklik gerekmez.", "—", ""],
  ]),
  p("Ön değerlendirme eksikleri E-1, E-2, E-4, E-5, E-7 ve E-9 kod hatası değil, eksik işlev ya da testtir; Validasyon Planı §15'te izlenir ve burada yeniden bulgu olarak açılmamıştır. E-8 kodda doğrulandığı için KI-03 olarak kaydedilmiştir."),

  h1("7. Sonuç"),
  ...bullets([
    "Kritik bulgu yoktur. Hesap yöntemi DS ile uyumludur; sistem, ayrı yazılmış referans hesapla 10⁻¹⁰ düzeyinde, basılı OIML tablolarıyla 6 884 hücrede tam, 5 hücrede yuvarlama sınırında uyuşmaktadır.",
    "KI-03 (majör) ve KI-01, KI-02 (minör) OQ yürütmesinden önce kapatılmalıdır. Gözlemler (KI-04…KI-07) gerekçeleriyle kabul edilebilir.",
    "K-02 (katsayıların OIML Ek'iyle karşılaştırılması) bağımsız kontrolör tarafından Ek A'da tamamlanmadan bu rapor onaylanamaz.",
  ]),

  h1("8. İnceleme Sonrası Değişiklikler ve Ek İnceleme"),
  p(`§3–§7, ${REVIEW.commit} commit'inin ${REVIEW.date} tarihli inceleme kaydıdır ve değiştirilmemiştir. O tarihten sonra kapsamdaki kodda bulguların düzeltmeleri ve ön değerlendirme eksiklerini gideren işlevler eklenmiştir. Bu bölüm, o değişikliklerin ${SUPP.tag} (commit ${SUPP.commit}) üzerindeki ek incelemesinin kaydıdır. §2'deki nitelik ve bağımsızlık kuralı bu bölüm için de geçerlidir: taslak yapay zekâ destekli incelemeyle hazırlanmıştır; her ölçütü bağımsız teknik kontrolör kendisi doğrular.`),
  h2("8.1 Değişiklikler"),
  ...table([{ w: 1200, h: "Commit" }, { w: 1100, h: "Yayın" }, { w: 7338, h: "Değişiklik" }], SUPP.changes),
  h2("8.2 Ek inceleme ortamı ve dosyalar"),
  ...kv([
    ["İncelenen sürüm", `${SUPP.tag}, commit ${SUPP.commit}`],
    ["İnceleme tarihi", SUPP.date],
    ["Derleme ortamı", SUPP.sdk],
    ["Tüm test paketi", SUPP.testsAll],
    ["Kapsamdaki testler", SUPP.testsScope],
    ["Sistem – referans hesap (compare.js)", SUPP.compare],
    ["Sayısal denetimler (numeric-checks.js)", SUPP.numeric],
  ], 3000),
  ...table([{ w: 5400, h: "Dosya" }, { w: 1800, h: "Git blob (ilk 12)" }, { w: 2438, h: "§3.1'e göre" }], SUPP.files),
  p("Listede olmayan kapsam dosyaları (rehber, yöntem sayfası, referans veri, referans üretim betiği) ilk incelemeden beri alkol seyreltme davranışını etkileyecek biçimde değişmemiştir."),
  h2("8.3 Ek inceleme ölçütleri ve sonuçlar"),
  ...table(CHECK_COLS, [
    ["K-26", "KI-01 düzeltmesi: iterasyon adım sınırına ulaşınca yakınsamamış değer döndürülmez.", "Uygun", `${at(ALC, "throw new InvalidOperationException")}: InvalidOperationException. Test: Volume_to_mass_iteration_throws_instead_of_returning_an_unconverged_value (adım sınırı 2).`, ""],
    ["K-27", "KI-02 düzeltmesi: tablo testi tam eşitlik ister; 0,01 payı yalnız yuvarlama sınırındaki hücrelerde tanınır ve sayısı raporlanır.", "Uygun", "AlcoholometryTests.Reproduces_printed_OIML_table: fark < 1e-9 ise geçer; aksi hâlde yalnız NearRoundingBoundary doğruysa ve fark ≤ 0,01 ise sayılır; diğerleri hatadır.", ""],
    ["K-28", "KI-03 düzeltmesi: girdi, seçim ya da sekme değişince sonuç, uyarılar ve kayıt silinir (FS-ALC-63, FS-ALC-05).", "Uygun", `Tüm girdi alanlarında @bind:after Clear…; metin alanlarında @bind:event=\"oninput\". ${at(RAZOR, "private void SelectTab")}: üç sonuç, _notes ve _record temizlenir.`, ""],
    ["K-29", "Hesap çekirdeği ilk incelemeden beri KI-01 dışında değişmedi; sonuçlar aynı.", "Uygun", "AlcoholDilution.cs blob özeti §3.1 ile aynı; OimlAlcoholometry.cs'teki tek fark KI-01. compare.js yeniden koşuldu: en büyük fark 2,4·10⁻¹⁰.", ""],
    ["K-30", "IsAmbiguousGrouping FS-ALC-62 deseniyle aynı; TryParse'ın okuma kuralını değiştirmez.", "Uygun", "NumericCellParser.cs: işaret atılır; ayırıcı 1–3. konumda, ardından tam 3 karakter, ilk karakter 0 değil, kalanlar ASCII rakam. TryParse'a dokunulmamış. Testler her kültürde koşulur.", ""],
    ["K-31", "Sıvı bölgesi sınırlarının (40 değer) basılı OIML R 22 Tablo I ve II ile birebir aynılığı.", "BK", "Ek B. Dolaylı kanıt: OimlLiquidRangeTests her sınır hücresinde denklemin yoğunluğunu o hücrede basılı yoğunlukla 2 ondalıkta karşılaştırır (40 hücre, tümü geçer); sınırın bir satır altının tabloda boş olduğu testle denetlenemez.", ""],
    ["K-32", "LowestTabulatedPercent ve IsOutside DS §4.5 ile aynı: t ≥ 0 için 0; ara sıcaklıkta ⌊t⌋ sütunu; aralık dışı sıcaklıkta NaN / yanlış; sınıra eşit derece içeride.", "Uygun", "OimlLiquidRange.cs; OimlLiquidRangeTests (ara sıcaklık, sınırın altı/kendisi/üstü, aralık dışı, tekdüzelik).", ""],
    ["K-33", "Donma bölgesi denetimi doğru derece ve türle çağrılır; uyarı sonucu değiştirmez.", "Uygun", `${at(RAZOR, "WarnIfFrozen(_recipeBasis, target, t)")} (tarif: hedef, seçili tür), ${at(RAZOR, "WarnIfFrozen(_densityBasis, strength, t)")} (girilen derece, girildiği tür), ${at(RAZOR, "WarnIfFrozen(StrengthBasis.Mass, w, t)")} (hesaplanan %w/w). Çağrı sonuç atandıktan sonradır; yalnız _notes'a yazar.`, ""],
    ["K-34", "Sürüm ve commit derlemeden okunur; elle yazılmış değer yok.", "Uygun", "BuildInfo.cs: AssemblyInformationalVersionAttribute. BuildInfoTests: sürüm csproj <Version> ile aynı; commit boş ya da onaltılık.", ""],
    ["K-35", "Kayıttaki girdiler ve sonuçlar ekrandaki hesapla aynı nesneden, aynı biçimlendirmeyle üretilir.", "Uygun", "Record(), sonuç nesnesi atandıktan hemen sonra aynı F()/Pct() çağrılarıyla kurulur; girdiler Read()/Choice() içinde toplanır. Ekran ve kayıt satırları ayrı yazıldığından eşitlik OQ-22'de ayrıca karşılaştırılır.", ""],
    ["K-36", "Kayıt hiçbir zaman ekrandaki sonuçtan eski olamaz.", "Uygun", "Run() her hesaptan önce _record'u siler; Clear… ve SelectTab() sonuçla birlikte siler; \"Yazdır\" düğmesi yalnız sonuç kartındadır.", ""],
    ["K-37", "Güvenlik (K-20'nin güncellenmesi): sayfa artık iki JS işlevi çağırır.", "Uygun", "ptcalcRecord.print ve utcOffsetMinutes: kullanıcı verisi gönderilmez, yalnız bir tam sayı okunur. Kullanıcı metni kayıtta Razor tarafından HTML olarak kodlanır; MarkupString yok. @page alt bilgisine yazılan metin sürüm satırıdır (kullanıcı girdisi değil); tırnak ve ters eğik çizgi atılır.", ""],
    ["K-38", "Sayfadaki tüm @L[...] anahtarlarının ve hesap kitaplığı iletilerinin İngilizce karşılığı var (K-19'un güncellenmesi).", "Uygun", "71 anahtarın 71'i SharedResource.en.resx'te; hesap kitaplığının 7 iletisi CoreText.en.tsv'de.", ""],
    ["K-39", "Derleme uyarısız; tüm testler geçer.", "Uygun", `${SUPP.testsAll}; CI (Ubuntu ve Windows) v1.3.0 commit'inde başarılı.`, ""],
  ]),
  h2("8.4 Ek bulgular"),
  ...table([{ w: 800, h: "No" }, { w: 1000, h: "Sınıf" }, { w: 2000, h: "Konum" }, { w: 3438, h: "Bulgu ve öneri" }, { w: 1200, h: "İlişki" }, { w: 1200, h: "Kapanış (BK paraf/tarih)" }], [
    ["KI-08", "Gözlem", `${at(RAZOR, "private string Stamp")}`, "Zaman damgası sunucu saatidir; yerel saate çevrim için tarayıcının UTC farkı sayfa açılırken bir kez okunur. Oturum sırasında yaz/kış saati değişirse eski fark kullanılır; damgada fark açıkça yazıldığı için an belirsiz kalmaz. **Öneri:** değişiklik gerekmez; IQ'da sunucu saatinin doğruluğu not edilebilir.", "DS-N6", ""],
    ["KI-09", "Gözlem", `${at(RAZOR, "@@bottom-right")}`, "Sayfa numarası ve alt bilgi @page kenar kutularına dayanır; desteklemeyen tarayıcıda basılmaz. URS-ALC-OUT-03 sayfa numarası ister. **Öneri:** OQ-22'nin desteklenen tarayıcıyla yürütülmesi ve kullanım SOP'sinde tarayıcının belirtilmesi.", "DS-N7, R-24", ""],
    ["KI-10", "Gözlem", "Yazdırma görünümü", "Yazdırma kuralları geliştirme sırasında ekranda öykünülerek denenmiştir; gerçek yazdırma penceresi ve PDF çıktısı (sayfa numarası, alt bilgi, sayfa taşması) denenmemiştir. **Öneri:** OQ-22.", "E-2", ""],
    ["KI-11", "Gözlem", "AlcoholDilutionGuide.razor", "FS-ALC-65 gerçekleştirilmemiştir: kısa rehberin \"Sınırlar\" bölümünde donma bölgesi yoktur. **Öneri:** rehber metninin iki dilde güncellenmesi; OQ-21.", "R-22", ""],
  ]),
  h2("8.5 Ek incelemenin sonucu"),
  ...bullets([
    "KI-01, KI-02 ve KI-03 düzeltmeleri kodda yerindedir (K-26…K-28); kapanışlarını §6'daki sütunda bağımsız kontrolör, 12954ec commit kimliğiyle paraflar.",
    "Hesap çekirdeğinin sayısal davranışı ilk incelemeyle aynıdır (K-29). Eklenen işlevler hesap sonucunu değiştirmez; uyarı, sürüm gösterimi ve kayıt üretir.",
    "Kritik, majör ya da minör yeni bulgu yoktur; dört gözlem (KI-08…KI-11) OQ'da ya da belge işiyle kapatılır.",
    "K-31 (sıvı bölgesi sınırlarının basılı tablolarla karşılaştırılması) bağımsız kontrolör tarafından Ek B'de tamamlanmadan bu rapor onaylanamaz.",
  ]),

  h1("Ek A. Katsayı Karşılaştırma Listesi"),
  p(`Koddaki değerler ${SRC_REL} dosyasından belge üretilirken okunmuştur. Kontrolör her satırda OIML R 22 Ek'indeki değeri yazar, aynıysa \"E\", farklıysa \"H\" işaretler ve paraflar. Herhangi bir \"H\" sapma olarak kaydedilir.`),
  ...table([{ w: 1100, h: "Katsayı" }, { w: 3000, h: "Koddaki değer" }, { w: 3300, h: "OIML R 22 Ek değeri" }, { w: 900, h: "E/H" }, { w: 1338, h: "Paraf" }], [
    ...A.map((v, i) => [`A${i + 1}`, v, "", "", ""]),
    ...B.map((v, i) => [`B${i + 1}`, v, "", "", ""]),
    ...C.flatMap((row, i) => row.map((v, k) => [`C${i + 1},${k + 1}`, v, "", "", ""])),
  ], { rowHeight: 380 }),

  h1("Ek B. Sıvı Bölgesi Sınırları Karşılaştırma Listesi"),
  p(`Koddaki değerler ${LIQ_REL} dosyasından belge üretilirken okunmuştur. Kontrolör, basılı OIML R 22 Tablo I (kütlece) ve Tablo II'nin (hacimce) her sıcaklık sütununda değer verilen ilk (en düşük dereceli) satırı bulur, derecesini yazar; koddaki değerle aynıysa \"E\", farklıysa \"H\" işaretler ve paraflar. Herhangi bir \"H\" sapma olarak kaydedilir.`),
  ...table([{ w: 1500, h: "Tablo" }, { w: 1500, h: "Sütun (°C)" }, { w: 1800, h: "Koddaki sınır (%)" }, { w: 2600, h: "Basılı tabloda ilk dolu satır (%)" }, { w: 900, h: "E/H" }, { w: 1338, h: "Paraf" }], [
    ...liquid.mass.map((v, i) => ["I (%w/w)", String(liquid.first + i).replace("-", "−"), String(v), "", "", ""]),
    ...liquid.volume.map((v, i) => ["II (%v/v)", String(liquid.first + i).replace("-", "−"), String(v), "", "", ""]),
  ], { rowHeight: 380 }),
];

module.exports = { meta, body };
