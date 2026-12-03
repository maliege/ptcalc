namespace PTCalc.Core.Alcoholometry;

/// <summary>
/// OIML R 22 (1975) Tablo I ve II'nin sıvı bölgesi. 0 °C'nin altında düşük dereceli su–etanol karışımları
/// donar; tablolar bu yüzden her sıcaklık sütununda belirli bir dereceden başlar ve altını boş bırakır.
/// Denklem (<see cref="OimlAlcoholometry"/>) o bölgede de bir sayı verir, ama sıvı bir karışıma karşılık
/// gelmez. Buradaki sınırlar, basılı tabloların her tam derece sütununda (−20 … −1 °C) değer verilen
/// <b>en düşük</b> derecelerdir; 0 °C ve üzerinde tablolar %0'dan başlar.
/// <para>
/// Sınırlar tablodan okunmuştur, denklemden türetilmemiştir (URS-ALC-INP-10). Testler, her sınır hücresinde
/// denklemin verdiği yoğunluğu o hücrede basılı yoğunlukla karşılaştırarak okumanın satır ve sütununu denetler.
/// </para>
/// </summary>
public static class OimlLiquidRange
{
    // İndeks 0 => −20 °C, indeks 19 => −1 °C.
    private const int FirstTemperature = -20;

    // Tablo I, ρ(p, t): her sütunda değer verilen en düşük p (% kütlece).
    private static readonly int[] MinMass =
    {
        30, 29, 28, 27, 26, 25, 24, 23, 22, 21, // −20 … −11
        19, 18, 17, 15, 13, 12, 10, 7, 5, 3,    // −10 … −1
    };

    // Tablo II, ρ(q, t): her sütunda değer verilen en düşük q (% hacimce, 20 °C).
    private static readonly int[] MinVolume =
    {
        36, 35, 34, 33, 32, 31, 30, 28, 26, 25, // −20 … −11
        23, 21, 20, 18, 16, 14, 12, 9, 6, 3,    // −10 … −1
    };

    /// <summary>
    /// Verilen sıcaklıkta tabloların değer verdiği en düşük derece (%). 0 °C ve üzerinde 0'dır. Tam derece
    /// olmayan sıcaklıklarda bir alt (daha soğuk) tam derecenin sınırı kullanılır; bu, sınırı güvenli yönde
    /// (daha yüksek) tutar. Sıcaklık OIML aralığının (−20 … 40 °C) dışındaysa <see cref="double.NaN"/>.
    /// </summary>
    public static double LowestTabulatedPercent(StrengthBasis basis, double temperature)
    {
        if (double.IsNaN(temperature)
            || temperature < OimlAlcoholometry.MinTemperature
            || temperature > OimlAlcoholometry.MaxTemperature)
        {
            return double.NaN;
        }
        if (temperature >= 0) return 0;

        int column = (int)Math.Floor(temperature) - FirstTemperature;
        return basis == StrengthBasis.Volume ? MinVolume[column] : MinMass[column];
    }

    /// <summary>
    /// Derece–sıcaklık bileşimi tabloların sıvı bölgesinin dışında mı (derece, o sıcaklıkta tabloda verilen
    /// en düşük dereceden küçük). Aralık dışı sıcaklıkta <c>false</c>: o durumu sıcaklık denetimi bildirir.
    /// </summary>
    public static bool IsOutside(StrengthBasis basis, double percent, double temperature)
    {
        double lowest = LowestTabulatedPercent(basis, temperature);
        return !double.IsNaN(lowest) && percent < lowest;
    }
}
