# PTCalc — çalışma kılavuzu

Farmasötik teknoloji hesaplama araçları (Blazor Server, .NET 10). Türkçe **ptcalc.tr**, İngilizce
**ptcalc.net**; dil alan adından, kullanıcı seçimi çerezden. Depo herkese açık; sır içermez.

## Derleme ve test

```bash
dotnet build PTCalc.sln
dotnet test PTCalc.Core.Tests
dotnet run --project PTCalc/PTCalc.csproj --launch-profile http   # http://localhost:5277
```

- Proje adlarını bu yazımla kullan; `RootNamespace`/`AssemblyName` açıkça `PTCalc` (IStringLocalizer kaynak
  adını derleme adından türetir).
- `dotnet run` açıkken `dotnet build`/`publish` çalıştırma; çıktılar çakışır.
- İngilizce varsayılanı yerelde denemek için `http://ptcalc.net.localhost:5277`.

## Mimari

- `PTCalc.Core/`: saf hesaplama (kinetik motor, f1/f2, doz–yanıt, t-testi/ANOVA/regresyon/kalibrasyon, üçgen faz geometrisi). ASP.NET/Blazor
  bağımlılığı yok; kullanıcıya dönen her metin `CoreText.T("Türkçe", args)`.
- `PTCalc/`: sayfalar `Pages/Apps`, rehberler `Pages/AboutApps` + `Components/Guides`, alan adı kuralları
  `Site/SiteProfile.cs`, yönlendirme `Middleware/BrandRedirectMiddleware.cs`, SMTP `Services/`.
- `PTCalc.Core.Tests/`: xUnit; `DdsolverReferenceTests` gerçek DDSolver 1.0 çıktılarıyla karşılaştırma fikstürü.
  Kinetik motorunda değişiklikte mutlaka çalıştır. `StatisticsReferenceTests` SciPy/statsmodels referanslarıyla (`stats_reference.json`)
  karşılaştırır; referans üretim betiği `tools/make_stats_reference.py`.

Ayrıntı: `CONTRIBUTING.md`.

## Yerelleştirme

- Arayüz: `@L["Türkçe metin"]`; İngilizcesi `PTCalc/Resources/SharedResource.en.resx` (anahtar = Türkçe metin).
- Uzun bloklar: `@if (Lang.IsEn) { <text>…</text> } else { … }`; `<text>` içinde sınır boşluklarını koru, kod bloğunda
  çıplak noktalama bırakma.
- Çekirdek: `PTCalc.Core/Resources/CoreText.en.tsv` (satır = anahtar TAB çeviri; csproj'da `WithCulture="false"`).
- Handsontable başlıkları ve JS grafik etiketleri `OnInitialized` içinde kurulur.
- Sayfa içi çapalar tam yolla (`href="/about-kinetic-analysis#bolum"`), `<base href>` yüzünden `#bolum` çalışmaz.

## Yazım ve içerik kuralları

- DDSolver ile ilişki "karşılaştırıldı" diye anlatılır; "doğrulandı/validated", "üstün/outperforms" yazılmaz.
- Üçgen faz diyagramında alan ve ağırlık merkezi hesabı yazarın 2001 tarihli yazılımından gelir; Berkman & Güleç (2021)
  "aynı geometriyi sonradan yayımlayan" olarak anılır, yöntemin sahibi gibi değil.
- Kaynaklar DOI ile verilir; Türk literatürü için `docs/kinetik-turk-kaynaklar.md`.
- Site üniversitenin resmi yayını değildir; PTCalc = "Pharmaceutical Technology Calculators" (Hakkında sayfasında yazar).
- Eski marka adı (EgePharmTech) ve alan adları koda, metne ya da yönlendirmeye geri eklenmez.

## Dallar

- Günlük çalışma `dev` dalında (ya da ondan açılan kısa konu dallarında). `dev`'e push yayın tetiklemez; `test.yml`
  Ubuntu ve Windows'ta derler ve testleri koşar. "push et" varsayılan olarak `dev`'e push demektir.
- Siteyi güncellemek = `dev`'i `main`'e birleştirmek. `main`'e her push canlı siteyi yeniden yayımlar (~2–3 dk kesinti),
  bu yüzden `main`'e doğrudan commit atılmaz; birleştirme yalnız kullanıcı yayın istediğinde yapılır.
- Zenodo yalnız GitHub Release ile tetiklenir (webhook yalnız `release` olayını dinler); push'lar Zenodo'ya ulaşmaz.
  Etiket ve Release yalnız kullanıcı yeni sürüm istediğinde atılır.
- Varsayılan dal `main` kalır: JOSS hakemleri ve Zenodo onu okur. `paper/` değişiklikleri hakemlere gitmeden önce
  `main`'e birleştirilmelidir (belge değişikliği olduğu için yayın tetiklemez).

## Yayın

- `main`'e push → `.github/workflows/deploy.yml` (test → framework-dependent, `UseAppHost=false`, RID'siz yayın → lftp FTPS).
  Barındırma `.exe` dosyasına izin vermez; yayında `.exe` çıkarsa iş akışı durur. Belge değişiklikleri (`docs/**`, `*.md`,
  CITATION.cff, .zenodo.json, `tools/validation-docs/**`) yayın tetiklemez.
- Sunucuda kalan dosyalar: `appsettings.Production.json` (yalnız `EmailSettings`), `App_Data/`, `wwwroot/UserFiles/`, `logs/`.
- Sırlar (`FTP_*`, SMTP parolası) asla depoya, çıktıya ya da sohbete yazılmaz; Plesk/Cloudflare/GitHub ayarlarını depo sahibi yapar.

## Sürüm ve atıf

Her yayında `CITATION.cff` (version, date-released) ve `PTCalc.Core.csproj` (Version) birlikte güncellenir, `vX.Y.Z`
etiketi ve GitHub Release atılır; Zenodo release'i arşivler.

Kullanıcıya görünen her değişiklik `CHANGELOG.md`'nin `[Unreleased]` bölümüne İngilizce eklenir (Keep a Changelog:
Added / Changed / Fixed / Removed). Sürümde bu bölüm `## [X.Y.Z] - tarih` + Zenodo sürüm DOI'si olur, alttaki karşılaştırma
bağlantıları güncellenir.

## Durum, kararlar ve yol haritası (2026-12-24)

**Durum**
- Sürüm 1.3.0 (2026-12-03; sürüm DOI 10.5281/zenodo.24784881, concept DOI 10.5281/zenodo.22894811), site canlı;
  `[Unreleased]`'da yalnız validasyon belgesi güncellemesi var. İş takibi GitHub Issues'ta, değişiklikler `dev`'e PR ile (ilk PR'lar #18, #19); `dev`'e giden
  PR'da `Closes #N` issue'yu kendiliğinden kapatmaz, elle kapatılır.
- **JOSS reddedildi** (openjournals/joss-reviews#11434, 2026-11-10, track AEiC): depo 6 aydan kısa süredir açık
  (ilk commit 2026-09-19) ve ortak geliştirme pratiği kanıtı yok. Bot kontrolleri (bölümler, MIT lisansı, DOI'ler) geçti;
  makale `paper/` içinde hazır (1630 sözcük). Yeniden gönderim teşvik edildi.
- Alkol seyreltme validasyon dosyası `docs/validation/alcohol-dilution/` (Word, PTC-VAL-ALC-00…07 taslak rev 00);
  üretici `tools/validation-docs/`. KI-01…03 kodda kapandı (12954ec). E-1, E-2, E-7 ve E-9 kodu 1.3.0'da yayımlandı
  (#22, #24, #25): sürüm/commit satırı (`BuildInfo`), yazdırılabilir hesap kaydı, belirsiz binlik/ondalık girdi uyarısı
  (`NumericCellParser.IsAmbiguousGrouping`), donma bölgesi uyarısı (`OimlLiquidRange`; sınırlar basılı OIML Tablo I/II'den).
  Belgeler 2026-12-24'te 1.3.0'a göre güncellendi: eksik durumu tek yerde (`tools/validation-docs/gaps.js`), FS/DS
  gerçekleşen davranışı anlatır, kod incelemesinde ek inceleme (§8, Ek B), OQ adımları (IQ-03, OQ-15, -18, -22, -23)
  canlı 1.3.0 ile deneme yürütmesinde birebir tuttu.
- Çalışma dosyaları `.ptcalc` uzantılı; kurulu web uygulaması çift tıklanan dosyayı `/open-file` üzerinden açar (#23).
- OIML R 22 PDF'i yerelde `docs/r022-e75.pdf` (`.gitignore`'da; OIML yayını olduğu için depoya eklenmez).

**Alınan kararlar**
- Çalışma `dev`'de, yayın yalnız istenince `main`'e birleştirme; Release/etiket yalnız sürüm istenince.
- Makalede ve sitede DDSolver "compared with"; üstünlük iddiası yok. AI kullanımı makalede beyan edilir.
- Etki bölümü 2001 kinetik bildirisi (Sci Pharm 69 Suppl. 1, S127–S128; 6 atıf) ve 2004 üçgen posterine
  (Acta Pharm Turc 46 Suppl., 36; 7 yayın) dayanır.
- Validasyon belgeleri yalnız Word üretilir; PDF'i kullanıcı yapar. İmzalarda yalnız rol, depoda isim yok.

**Açık işler**
- Validasyon, kod: E-4 (#4; Ph. Eur. 5.5 alkolimetri tablosu gerekiyor) ve E-5 (#5; 10 vakayı yazardan başka biri,
  başka bir araçla hesaplamalı). E-3 (#3) belge işi.
- Validasyon: FS-ALC-65 (kısa rehberin "Sınırlar" bölümünde sıcaklık aralığı ve donma bölgesi; iki dilde) `dev`'de
  yapıldı, yayımlanmadı. Belgeler 1.3.0'ı anlattığı için FS-ALC-65 orada hâlâ "Açık"; sonraki sürümde belgelerde
  (FS §9, DS §9, FMEA §6.5, Plan §15 notu, kod incelemesi KI-11, OQ-21 adım 1) kapatılmalı.
- Validasyon, belge: belgeler 08–12 (#8); IQ/OQ yürütme ve laboratuvarda PQ (#9, yoğunluk ölçer); bağımsız kontrolör
  kod incelemesinde Ek A (katsayılar) ve Ek B'yi (sıvı bölgesi sınırları) basılı OIML tablolarıyla karşılaştırmalı.
- Denenmedi: yazdırma penceresinde gerçek çıktı/PDF (alt bilgi, sayfa numarası) ve kurulu uygulamayla işletim
  sisteminde `.ptcalc` çift tıklaması.
- Good first issue'lar: #13 (çeviri anahtarı testi), #14 (kullanılmayan resx girdileri), #15 ve #16 (birim testleri).
- Araştırma etkisi kanıtı: laboratuvar deneyleri (tablet çözünme kinetiği + emülsiyon üçgen faz diyagramı).

**Sıradaki adımlar**
1. Mart 2027'ye kadar düzenli, küçük commit'lerle açıkta geliştirme (tek seferde yığılmış commit'ten kaçın).
2. Ortak geliştirme kanıtı: GitHub Issues ile iş takibi, PR üzerinden değişiklik, dış katkıcı/kullanıcı geri bildirimi
   (tartışma grubu duyurusu yapıldı/yapılacak), CONTRIBUTING'e "good first issue" önerileri.
3. Zamanında sürümler (1.2.0, 1.3.0, …) ve CHANGELOG.
4. JOSS'a yeniden gönderim en erken ~25 Mart 2027 (gönderimi kullanıcı yapar; reddedilen kayda atıfla).
   Alternatif/sonraki: alan dergisi (AAPS PharmSciTech, SoftwareX) DDSolver karşılaştırması + kendi deney verisiyle.
