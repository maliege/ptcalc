#nullable enable
using System.Text.Json;

namespace PTCalc.Core.Models;

/// <summary>
/// PTCalc çalışma dosyası (<c>.ptcalc</c>): araçlardan indirilen, içeriği JSON olan kayıt. Kök nesnedeki
/// <c>app</c> alanı dosyanın hangi araca ait olduğunu söyler; kurulu web uygulaması çift tıklanan dosyayı
/// bu alana bakarak ilgili araca yönlendirir. Uzantı işletim sistemine manifest'teki <c>file_handlers</c>
/// ile tanıtılır (bkz. Program.cs, wwwroot/js/pwa.js).
/// </summary>
public static class WorkFile
{
    /// <summary>Özel uzantı: <c>.json</c> genel olduğu için işletim sistemi onu PTCalc'a bağlayamaz.</summary>
    public const string Extension = ".ptcalc";

    /// <summary>Kayıtlı (IANA) bir tür değil; manifest ile indirilen dosya aynı adı kullansın diye tek yerde.</summary>
    public const string MimeType = "application/x-ptcalc+json";

    /// <summary>Okunacak en büyük dosya.</summary>
    public const long MaxBytes = 2 * 1024 * 1024;

    /// <summary>Manifest'teki dosya işleyicisinin açtığı sayfa.</summary>
    public const string OpenRoute = "/open-file";

    /// <summary>Üçgen faz diyagramı aracının <c>app</c> değeri.</summary>
    public const string TernaryApp = "ternary-phase-diagram";

    /// <summary>Araç kimliği → sayfa yolu. Yeni bir araç dosya kaydetmeye başladığında buraya eklenir.</summary>
    private static readonly Dictionary<string, string> Routes = new(StringComparer.OrdinalIgnoreCase)
    {
        [TernaryApp] = "/ternary-phase-diagram-app",
    };

    /// <summary>
    /// Dosyanın ait olduğu aracın kimliği. <c>app</c> alanı varsa odur (bu sürümün tanımadığı bir araç da
    /// olabilir; <see cref="RouteFor"/> o zaman null verir). Alanı olmayan eski <c>.json</c> kayıtları
    /// yalnız üçgen faz diyagramından gelir; <c>rows</c> dizisi olan belge öyle kabul edilir.
    /// JSON nesnesi değilse ya da tanınmıyorsa null.
    /// </summary>
    public static string? IdentifyApp(string? json)
    {
        if (string.IsNullOrWhiteSpace(json)) return null;
        try
        {
            using var doc = JsonDocument.Parse(json);
            var root = doc.RootElement;
            if (root.ValueKind != JsonValueKind.Object) return null;

            foreach (var p in root.EnumerateObject())
            {
                if (!p.Name.Equals("app", StringComparison.OrdinalIgnoreCase)) continue;
                if (p.Value.ValueKind == JsonValueKind.Null) break;       // alan yokmuş gibi
                var app = p.Value.ValueKind == JsonValueKind.String ? p.Value.GetString()?.Trim() : null;
                return string.IsNullOrEmpty(app) ? null : app;
            }

            bool hasRows = root.EnumerateObject().Any(p =>
                p.Name.Equals("rows", StringComparison.OrdinalIgnoreCase) && p.Value.ValueKind == JsonValueKind.Array);
            return hasRows ? TernaryApp : null;
        }
        catch (JsonException) { return null; }
    }

    /// <summary>Araç kimliği için sayfa yolu; bu sürümün bilmediği kimlikte null.</summary>
    public static string? RouteFor(string? app)
        => app is not null && Routes.TryGetValue(app.Trim(), out var route) ? route : null;

    /// <summary>İndirilen dosyanın adı: <c>ternary-20261203-1415.ptcalc</c>.</summary>
    public static string FileName(string prefix, DateTime when)
        => $"{prefix}-{when:yyyyMMdd-HHmm}{Extension}";

    /// <summary>Ad çalışma dosyası uzantısıyla mı bitiyor (büyük/küçük harf duyarsız)?</summary>
    public static bool HasExtension(string? fileName)
        => fileName is not null && fileName.Trim().EndsWith(Extension, StringComparison.OrdinalIgnoreCase);
}
