using System.Text.RegularExpressions;
using System.Xml.Linq;
using PTCalc.Core.Helpers;

namespace PTCalc.Core.Tests;

/// <summary>Sayfada ve basılı kayıtta gösterilen sürüm/commit bilgisi (URS-ALC-OUT-04).</summary>
public class BuildInfoTests
{
    [Theory]
    [InlineData("1.2.0+77b3193c0ffee0123456789abcdef0123456789a", "1.2.0", "77b3193c0ffee0123456789abcdef0123456789a")]
    [InlineData("1.2.0", "1.2.0", "")]
    [InlineData(" 1.3.0-beta.1+abc1234 ", "1.3.0-beta.1", "abc1234")]
    [InlineData("", "", "")]
    [InlineData(null, "", "")]
    public void Parse_surumu_ve_commiti_ayirir(string? girdi, string surum, string commit)
    {
        var (v, c) = BuildInfo.Parse(girdi);
        Assert.Equal(surum, v);
        Assert.Equal(commit, c);
    }

    [Fact]
    public void Surum_csprojdaki_Version_ile_aynidir()
    {
        string csproj = Path.Combine(RepoRoot(), "PTCalc.Core", "PTCalc.Core.csproj");
        string? beklenen = XDocument.Load(csproj).Descendants("Version").FirstOrDefault()?.Value;

        Assert.False(string.IsNullOrWhiteSpace(beklenen));
        Assert.Equal(beklenen, BuildInfo.Version);
    }

    [Fact]
    public void Commit_bos_ya_da_onaltilik_kimliktir()
    {
        // Git deposu dışında (ör. kaynak arşivinden) derlemede commit boş kalabilir; doluysa onaltılık olmalı.
        Assert.Matches(new Regex("^([0-9a-f]{7,40})?$"), BuildInfo.Commit);
        Assert.True(BuildInfo.ShortCommit.Length <= 7);
        Assert.StartsWith(BuildInfo.ShortCommit, BuildInfo.Commit);
    }

    private static string RepoRoot()
    {
        var dir = new DirectoryInfo(AppContext.BaseDirectory);
        while (dir is not null && !File.Exists(Path.Combine(dir.FullName, "PTCalc.sln"))) dir = dir.Parent;
        return dir?.FullName ?? throw new InvalidOperationException("PTCalc.sln bulunamadı.");
    }
}
