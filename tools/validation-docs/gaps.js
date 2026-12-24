// Ön değerlendirme eksiklerinin (PTC-VAL-ALC-00 §15, E-1…E-9) güncel durumu.
// Plan, URS, GxP değerlendirmesi, FMEA, FS ve protokoller durumu buradan okur; belgelere elle yazılmaz.
// Bir eksik kodda giderildiğinde yalnız bu dosya güncellenir ve belgeler yeniden üretilir.

// Durumun geçerli olduğu yayın.
const AS_OF = "v1.3.0";

// closed: giderildiği yayın (ya da "belge"); by: gideren FS maddesi / belge bölümü; verify: doğrulayan test.
// open: giderilmemişse neyin eksik olduğu.
const GAPS = {
  "E-1": { closed: "v1.3.0", by: "FS-ALC-60", verify: "IQ-03" },
  "E-2": { closed: "v1.3.0", by: "FS-ALC-61", verify: "OQ-22" },
  "E-3": { open: "Değişiklik kaydında kapsam işareti ve bileşen özetlerinin karşılaştırma yolu tanımlanmadı (belge ve süreç işi)." },
  "E-4": { open: "Ph. Eur. 5.5 alkolimetri tablosu referans veriye aktarılmadı; otomatik test yok.", verify: "OQ-03" },
  "E-5": { open: "10 vakanın geliştiriciden başka bir kişi tarafından, başka bir araçla hesaplanması bekleniyor.", verify: "OQ-04 adım 2" },
  "E-6": { closed: "belge", by: "PTC-VAL-ALC-04 §8.1", verify: "belge incelemesi" },
  "E-7": { closed: "v1.3.0", by: "FS-ALC-62", verify: "OQ-15" },
  "E-8": { closed: "v1.2.0", by: "FS-ALC-63", verify: "OQ-18" },
  "E-9": { closed: "v1.3.0", by: "FS-ALC-64", verify: "OQ-23" },
};

const isClosed = id => {
  if (!GAPS[id]) throw new Error(`Bilinmeyen eksik: ${id}`);
  return Boolean(GAPS[id].closed);
};

// Tablo hücresi için durum metni.
function status(id) {
  const g = GAPS[id];
  if (!g) throw new Error(`Bilinmeyen eksik: ${id}`);
  if (!g.closed) return `**Açık.** ${g.open}${g.verify ? ` Doğrulama: ${g.verify}.` : ""}`;
  const where = g.closed === "belge" ? `Belgede giderildi (${g.by}).` : `Kodda giderildi: ${g.closed} (${g.by}).`;
  return `${where} Doğrulama: ${g.verify}.`;
}

// Kısa gönderme: "E-2; v1.3.0'da giderildi, FS-ALC-61" ya da "eksik E-3".
function ref(id) {
  const g = GAPS[id];
  if (!g) throw new Error(`Bilinmeyen eksik: ${id}`);
  if (!g.closed) return `eksik ${id}; açık`;
  return g.closed === "belge" ? `${id}; ${g.by} ile giderildi` : `${id}; ${g.closed} ile giderildi, ${g.by}`;
}

const ids = Object.keys(GAPS);
const openIds = ids.filter(id => !isClosed(id));
const closedIds = ids.filter(isClosed);

module.exports = { AS_OF, GAPS, isClosed, status, ref, ids, openIds, closedIds };
