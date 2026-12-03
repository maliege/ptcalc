namespace PTCalc.Services;

/// <summary>
/// "Dosya aç" sayfasından araca taşınan çalışma dosyası. Devre (kullanıcı oturumu) ömürlüdür: /open-file
/// dosyayı okuyup hangi araca ait olduğunu bulur, buraya bırakır ve araca gider; araç ilk çiziminde alır.
/// Dosya sunucuda saklanmaz, alındığı anda silinir.
/// </summary>
public sealed class PendingWorkFile
{
    private (string App, string Name, string Json)? file;

    public void Set(string app, string name, string json) => file = (app, name, json);

    /// <summary>Bekleyen dosya bu araca aitse verir ve siler; değilse null.</summary>
    public (string Name, string Json)? Take(string app)
    {
        if (file is not { } f || !string.Equals(f.App, app, StringComparison.OrdinalIgnoreCase)) return null;
        file = null;
        return (f.Name, f.Json);
    }
}
