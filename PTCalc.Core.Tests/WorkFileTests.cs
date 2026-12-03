using PTCalc.Core.Models;

namespace PTCalc.Core.Tests;

/// <summary>.ptcalc çalışma dosyası: araç alanı, eski .json kayıtları ve araca yönlendirme.</summary>
public class WorkFileTests
{
    [Fact]
    public void Saved_document_is_identified_and_routed_to_its_tool()
    {
        var json = new TernaryDocument { Rows = { new object?[] { "A", 1.0, 10, 60, 30 } } }.ToJson();

        var app = WorkFile.IdentifyApp(json);

        Assert.Equal(WorkFile.TernaryApp, app);
        Assert.Equal("/ternary-phase-diagram-app", WorkFile.RouteFor(app));
    }

    [Fact]
    public void Legacy_json_without_app_field_is_a_ternary_document()
    {
        const string legacy = """{ "version": 1, "savedAt": "2026-10-01T10:00:00+00:00", "rows": [["A", 1, 10, 60, 30]], "settings": { "chartTitle": "Eski" } }""";

        Assert.Equal(WorkFile.TernaryApp, WorkFile.IdentifyApp(legacy));
        Assert.Equal(WorkFile.TernaryApp, WorkFile.IdentifyApp("""{ "app": null, "rows": [] }"""));
        Assert.NotNull(TernaryDocument.FromJson(legacy));
    }

    [Fact]
    public void Unknown_tool_is_reported_but_has_no_route()
    {
        var app = WorkFile.IdentifyApp("""{ "app": "future-tool", "version": 1 }""");

        Assert.Equal("future-tool", app);
        Assert.Null(WorkFile.RouteFor(app));
        Assert.Null(WorkFile.RouteFor(null));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("{ not json")]
    [InlineData("[1, 2, 3]")]
    [InlineData("\"text\"")]
    [InlineData("""{ "name": "package", "version": "1.0.0" }""")]     // başka bir JSON dosyası
    [InlineData("""{ "app": 5, "rows": [] }""")]                      // alan var ama metin değil
    [InlineData("""{ "app": "  ", "rows": [] }""")]
    [InlineData("""{ "rows": "none" }""")]
    public void Other_content_is_not_a_work_file(string? content)
    {
        Assert.Null(WorkFile.IdentifyApp(content));
    }

    [Fact]
    public void App_field_and_route_lookup_ignore_case_and_padding()
    {
        Assert.Equal("Ternary-Phase-Diagram", WorkFile.IdentifyApp("""{ "APP": " Ternary-Phase-Diagram " }"""));
        Assert.Equal(WorkFile.RouteFor(WorkFile.TernaryApp), WorkFile.RouteFor(" TERNARY-PHASE-DIAGRAM "));
    }

    [Fact]
    public void File_name_uses_the_ptcalc_extension()
    {
        var name = WorkFile.FileName("ternary", new DateTime(2026, 12, 3, 14, 5, 0));

        Assert.Equal("ternary-20261203-1405.ptcalc", name);
        Assert.True(WorkFile.HasExtension(name));
        Assert.True(WorkFile.HasExtension("Deney.PTCALC"));
        Assert.False(WorkFile.HasExtension("ternary-20261203-1405.json"));
        Assert.False(WorkFile.HasExtension(null));
        Assert.StartsWith("/", WorkFile.OpenRoute);
    }
}
