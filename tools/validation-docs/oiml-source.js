// OIML R 22 katsayılarını ve sabitlerini doğrudan C# kaynak dosyasından okur.
// Belgeler ve referans hesap katsayıları elle kopyalamaz; kaynakta değişiklik olursa belgeye de yansır.
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "../..");
const SRC_REL = "PTCalc.Core/Core/Alcoholometry/OimlAlcoholometry.cs";
const src = fs.readFileSync(path.join(ROOT, SRC_REL), "utf8");

function arrayBlock(name) {
  const m = src.match(new RegExp(`static readonly double\\[\\]${name === "C" ? "\\[\\]" : ""} ${name} =\\s*\\{([\\s\\S]*?)\\n    \\};`));
  if (!m) throw new Error(`${name} dizisi bulunamadı`);
  return m[1];
}
const nums = text => (text.replace(/\/\/.*$/gm, "").match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/gi) ?? []);

const A = nums(arrayBlock("A"));
const B = nums(arrayBlock("B"));
const C = [...arrayBlock("C").matchAll(/new\[\]\s*\{([\s\S]*?)\}/g)].map(m => nums(m[1]));
if (A.length !== 12 || B.length !== 6 || C.map(r => r.length).join() !== "11,10,9,4,2")
  throw new Error(`Katsayı sayıları beklenenden farklı: A=${A.length}, B=${B.length}, C=${C.map(r => r.length)}`);

function constant(name) {
  const m = src.match(new RegExp(`const (?:double|int) ${name} = ([^;]+);`));
  if (!m) throw new Error(`${name} sabiti bulunamadı`);
  return m[1].trim();
}
const constants = Object.fromEntries(
  ["MinTemperature", "MaxTemperature", "ReferenceTemperature", "Tolerance", "MaxIterations"].map(n => [n, constant(n)]));

// Kaynak satır numarası: kod incelemesi bulgularında dosya:satır olarak kullanılır.
function lineOf(relPath, needle) {
  const text = fs.readFileSync(path.join(ROOT, relPath), "utf8").split(/\r?\n/);
  const i = text.findIndex(l => l.includes(needle));
  if (i < 0) throw new Error(`${relPath} içinde bulunamadı: ${needle}`);
  return `${relPath}:${i + 1}`;
}

// --- Sıvı bölgesi sınırları (OIML Tablo I ve II'nin her sütununda basılı en düşük derece) ---
const LIQ_REL = "PTCalc.Core/Core/Alcoholometry/OimlLiquidRange.cs";
const liq = fs.readFileSync(path.join(ROOT, LIQ_REL), "utf8");

function intArray(name) {
  const m = liq.match(new RegExp(`static readonly int\\[\\] ${name} =\\s*\\{([\\s\\S]*?)\\n    \\};`));
  if (!m) throw new Error(`${name} dizisi bulunamadı`);
  return (m[1].replace(/\/\/.*$/gm, "").match(/\d+/g) ?? []).map(Number);
}
const firstM = liq.match(/const int FirstTemperature = (-?\d+);/);
if (!firstM) throw new Error("FirstTemperature sabiti bulunamadı");
const liquid = { first: Number(firstM[1]), mass: intArray("MinMass"), volume: intArray("MinVolume") };
if (liquid.first !== -20 || liquid.mass.length !== 20 || liquid.volume.length !== 20)
  throw new Error(`Sıvı bölgesi sınırları beklenenden farklı: ilk ${liquid.first}, ${liquid.mass.length}/${liquid.volume.length}`);

// OimlLiquidRange.LowestTabulatedPercent ile aynı kural: 0 °C ve üzerinde 0; ara sıcaklıkta daha soğuk tam derece.
function lowestTabulated(basis, t) {
  if (t >= 0) return 0;
  const column = Math.floor(t) - liquid.first;
  return (basis === "volume" ? liquid.volume : liquid.mass)[column];
}

module.exports = { SRC_REL, A, B, C, constants, lineOf, LIQ_REL, liquid, lowestTabulated };
