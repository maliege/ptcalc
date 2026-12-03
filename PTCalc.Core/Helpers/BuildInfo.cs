using System.Reflection;

namespace PTCalc.Core.Helpers;

/// <summary>
/// Çalışan derlemenin sürümü ve kaynak commit'i. İkisi de derleme sırasında <c>PTCalc.Core</c>
/// derlemesinin <see cref="AssemblyInformationalVersionAttribute"/> değerine yazılır:
/// <c>"1.2.0+77b3193c…"</c> (sürüm csproj'daki <c>Version</c>, <c>+</c> sonrası .NET SDK'nın git'ten okuduğu
/// commit kimliği). Bir sonucun hangi sürümle üretildiğini izlemek için sayfada ve basılı kayıtta gösterilir
/// (URS-ALC-OUT-04). Kaynak git deposu dışında derlenirse commit boş kalır.
/// </summary>
public static class BuildInfo
{
    private const int ShortCommitLength = 7;

    static BuildInfo()
    {
        string? info = typeof(BuildInfo).Assembly
            .GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion;
        (Version, Commit) = Parse(info);
    }

    /// <summary>Sürüm numarası, ör. <c>1.2.0</c>.</summary>
    public static string Version { get; }

    /// <summary>Kaynak commit'inin tam kimliği; bilinmiyorsa boş.</summary>
    public static string Commit { get; }

    /// <summary>Commit kimliğinin ilk yedi karakteri (GitHub'ın gösterdiği kısa biçim); bilinmiyorsa boş.</summary>
    public static string ShortCommit => Commit.Length > ShortCommitLength ? Commit[..ShortCommitLength] : Commit;

    /// <summary><c>"sürüm+commit"</c> metnini ayırır; <c>+</c> yoksa commit boştur.</summary>
    internal static (string Version, string Commit) Parse(string? informationalVersion)
    {
        if (string.IsNullOrWhiteSpace(informationalVersion)) return (string.Empty, string.Empty);

        string s = informationalVersion.Trim();
        int plus = s.IndexOf('+');
        return plus < 0 ? (s, string.Empty) : (s[..plus], s[(plus + 1)..]);
    }
}
