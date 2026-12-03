using PTCalc.Core.Alcoholometry;

namespace PTCalc.Core.Tests;

/// <summary>
/// OIML R 22 Tablo I ve II'nin sıvı bölgesi sınırları (URS-ALC-INP-10). Sınırlar basılı tablolardan okunmuştur
/// (OIML R 22, 1975, İngilizce baskı; Tablo I s. 16 ve 18, Tablo II s. 30 ve 32). Aşağıdaki yoğunluklar her
/// sıcaklık sütununun <b>ilk dolu hücresinde</b> basılı değerlerdir; denklem aynı hücrede aynı değeri iki
/// ondalıkla veriyorsa sınırın satırı ve sütunu doğru okunmuştur (komşu satırlar 0,3–1,6 kg/m³ farklıdır).
/// </summary>
public class OimlLiquidRangeTests
{
    // t (°C), en düşük p (% kütlece), o hücrede basılı ρ (kg/m³)
    public static readonly TheoryData<int, int, double> TableI = new()
    {
        { -20, 30, 974.91 }, { -19, 29, 975.24 }, { -18, 28, 975.53 }, { -17, 27, 975.79 }, { -16, 26, 976.03 },
        { -15, 25, 976.26 }, { -14, 24, 976.50 }, { -13, 23, 976.74 }, { -12, 22, 977.00 }, { -11, 21, 977.30 },
        { -10, 19, 978.14 }, { -9, 18, 978.57 }, { -8, 17, 979.05 }, { -7, 15, 980.28 }, { -6, 13, 981.78 },
        { -5, 12, 982.66 }, { -4, 10, 984.65 }, { -3, 7, 988.27 }, { -2, 5, 991.14 }, { -1, 3, 994.37 },
    };

    // t (°C), en düşük q (% hacimce), o hücrede basılı ρ (kg/m³)
    public static readonly TheoryData<int, int, double> TableII = new()
    {
        { -20, 36, 975.08 }, { -19, 35, 975.30 }, { -18, 34, 975.50 }, { -17, 33, 975.68 }, { -16, 32, 975.85 },
        { -15, 31, 976.01 }, { -14, 30, 976.18 }, { -13, 28, 976.78 }, { -12, 26, 977.37 }, { -11, 25, 977.60 },
        { -10, 23, 978.29 }, { -9, 21, 979.09 }, { -8, 20, 979.53 }, { -7, 18, 980.59 }, { -6, 16, 981.85 },
        { -5, 14, 983.33 }, { -4, 12, 985.04 }, { -3, 9, 988.00 }, { -2, 6, 991.47 }, { -1, 3, 995.41 },
    };

    [Theory]
    [MemberData(nameof(TableI))]
    public void Tablo_I_siniri_ve_ilk_hucre_yogunlugu(int t, int p, double basili)
    {
        Assert.Equal(p, OimlLiquidRange.LowestTabulatedPercent(StrengthBasis.Mass, t));
        Assert.Equal(basili, Math.Round(OimlAlcoholometry.DensityFromMassPercent(p, t), 2), 2);
    }

    [Theory]
    [MemberData(nameof(TableII))]
    public void Tablo_II_siniri_ve_ilk_hucre_yogunlugu(int t, int q, double basili)
    {
        Assert.Equal(q, OimlLiquidRange.LowestTabulatedPercent(StrengthBasis.Volume, t));
        Assert.Equal(basili, Math.Round(OimlAlcoholometry.DensityFromVolumePercent(q, t), 2), 2);
    }

    [Theory]
    [InlineData(0.0)]
    [InlineData(4.0)]
    [InlineData(20.0)]
    [InlineData(40.0)]
    public void Sifir_derece_ve_ustunde_sinir_yoktur(double t)
    {
        Assert.Equal(0, OimlLiquidRange.LowestTabulatedPercent(StrengthBasis.Mass, t));
        Assert.Equal(0, OimlLiquidRange.LowestTabulatedPercent(StrengthBasis.Volume, t));
        Assert.False(OimlLiquidRange.IsOutside(StrengthBasis.Volume, 0, t));
    }

    [Fact]
    public void Ara_sicaklikta_daha_soguk_tam_derecenin_siniri_kullanilir()
    {
        // −0,5 °C → −1 °C sütunu (3); −14,2 °C → −15 °C sütunu (25 kütlece, 31 hacimce).
        Assert.Equal(3, OimlLiquidRange.LowestTabulatedPercent(StrengthBasis.Mass, -0.5));
        Assert.Equal(25, OimlLiquidRange.LowestTabulatedPercent(StrengthBasis.Mass, -14.2));
        Assert.Equal(31, OimlLiquidRange.LowestTabulatedPercent(StrengthBasis.Volume, -14.2));
    }

    [Fact]
    public void Sinirin_alti_disarida_siniri_ve_ustu_iceridedir()
    {
        // FMEA örneği: %10 v/v, −15 °C donma bölgesindedir.
        Assert.True(OimlLiquidRange.IsOutside(StrengthBasis.Volume, 10, -15));
        Assert.True(OimlLiquidRange.IsOutside(StrengthBasis.Volume, 30.99, -15));
        Assert.False(OimlLiquidRange.IsOutside(StrengthBasis.Volume, 31, -15));
        Assert.False(OimlLiquidRange.IsOutside(StrengthBasis.Volume, 70, -15));
        Assert.True(OimlLiquidRange.IsOutside(StrengthBasis.Mass, 29.9, -20));
        Assert.False(OimlLiquidRange.IsOutside(StrengthBasis.Mass, 30, -20));
    }

    [Theory]
    [InlineData(-20.01)]
    [InlineData(40.01)]
    [InlineData(double.NaN)]
    public void Aralik_disi_sicaklikta_sinir_tanimsizdir(double t)
    {
        Assert.True(double.IsNaN(OimlLiquidRange.LowestTabulatedPercent(StrengthBasis.Mass, t)));
        Assert.False(OimlLiquidRange.IsOutside(StrengthBasis.Mass, 0, t));
    }

    [Fact]
    public void Sinirlar_sicaklik_dustukce_azalmaz()
    {
        foreach (var basis in new[] { StrengthBasis.Mass, StrengthBasis.Volume })
        {
            for (int t = -20; t < 0; t++)
            {
                Assert.True(OimlLiquidRange.LowestTabulatedPercent(basis, t) >= OimlLiquidRange.LowestTabulatedPercent(basis, t + 1));
            }
        }
    }
}
