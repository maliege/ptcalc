using PTCalc.Core.Models;

namespace PTCalc.Core.Tests;

/// <summary>Üçgen faz diyagramı belgesi: JSON gidiş-dönüş ve grup stili çözümleme.</summary>
public class TernaryDocumentTests
{
    [Fact]
    public void Document_round_trips_through_json_with_primitive_cells()
    {
        var doc = new TernaryDocument
        {
            Rows = { new object?[] { "Deney 1", 1.0, 8.14, 72.67, 19.19 }, new object?[] { "Deney 1", 2.0, 16.87, 65.43, 17.7 } },
            Settings = new TernarySettings { ChartTitle = "Test", SmoothEdges = true, SmoothTension = 80, PolygonCloseType = 2, OilMin = 5, SurfMin = 44, WaterMin = 7.5 },
            Styles = { ["Deney 1"] = new GroupStyle { Fill = "#112233", FillAlpha = 120 } }
        };

        var back = TernaryDocument.FromJson(doc.ToJson());

        Assert.NotNull(back);
        Assert.Equal(2, back!.Rows.Count);
        Assert.Equal("Deney 1", back.Rows[0][0]);          // JsonElement değil, string
        Assert.Equal(8.14, Assert.IsType<double>(back.Rows[0][2]));
        Assert.Equal("Test", back.Settings.ChartTitle);
        Assert.True(back.Settings.SmoothEdges);
        Assert.Equal(80, back.Settings.SmoothTension);
        Assert.Equal(2, back.Settings.PolygonCloseType);
        Assert.Equal((5.0, 44.0, 7.5), (back.Settings.OilMin, back.Settings.SurfMin, back.Settings.WaterMin));
        Assert.Equal("#112233", back.Styles["deney 1"].Fill);   // ada göre, büyük/küçük harf duyarsız
        Assert.Equal(120, back.Styles["Deney 1"].FillAlpha);
        Assert.Null(back.Styles["Deney 1"].Stroke);
    }

    [Fact]
    public void Document_names_its_tool_and_rejects_another_tools_file()
    {
        var json = new TernaryDocument().ToJson();
        Assert.Contains("\"app\": \"ternary-phase-diagram\"", json);
        Assert.Equal(WorkFile.TernaryApp, TernaryDocument.FromJson(json)!.App);

        // "app" alanı olmayan eski .json kayıtları bu araca aittir
        var old = TernaryDocument.FromJson("""{ "version": 1, "rows": [], "settings": {} }""");
        Assert.Equal(WorkFile.TernaryApp, old!.App);
        Assert.NotNull(TernaryDocument.FromJson("""{ "app": null, "version": 1, "rows": [] }"""));
        Assert.NotNull(TernaryDocument.FromJson("""{ "app": "Ternary-Phase-Diagram", "version": 1, "rows": [] }"""));

        Assert.Null(TernaryDocument.FromJson("""{ "app": "kinetics", "version": 1, "rows": [] }"""));
    }

    [Fact]
    public void Older_documents_without_range_open_as_full_triangle()
    {
        var back = TernaryDocument.FromJson("""{ "version": 1, "rows": [], "settings": { "chartTitle": "Eski" } }""");
        Assert.NotNull(back);
        Assert.Equal((0.0, 0.0, 0.0), (back!.Settings.OilMin, back.Settings.SurfMin, back.Settings.WaterMin));
    }

    [Fact]
    public void Blank_rows_are_dropped_and_bad_json_yields_null()
    {
        var doc = new TernaryDocument { Rows = { new object?[] { null, null, null }, new object?[] { "A", 1.0, 1, 2, 3 } } };
        var back = TernaryDocument.FromJson(doc.ToJson());
        Assert.Single(back!.Rows);

        Assert.Null(TernaryDocument.FromJson(null));
        Assert.Null(TernaryDocument.FromJson("   "));
        Assert.Null(TernaryDocument.FromJson("{ not json"));
        Assert.Null(TernaryDocument.FromJson("{\"version\": 99}"));   // gelecekten gelen sürüm
    }

    [Fact]
    public void Missing_style_fields_fall_back_to_page_defaults()
    {
        var e = GroupStyles.Resolve(null, "#3b82f6", 80, 180);
        Assert.Equal("#3b82f6", e.Fill);
        Assert.Equal("#3b82f6", e.Stroke);
        Assert.Equal(80 / 255.0, e.FillOpacity, 12);
        Assert.Equal(180 / 255.0, e.StrokeOpacity, 12);
        Assert.Equal(GroupStyles.DefaultStrokeWidth, e.StrokeWidth);

        var partial = GroupStyles.Resolve(new GroupStyle { Stroke = "#FF0000", StrokeWidth = 4 }, "#3b82f6", 80, 180);
        Assert.Equal("#3b82f6", partial.Fill);       // dolgu varsayılan kaldı
        Assert.Equal("#ff0000", partial.Stroke);     // normalize edildi
        Assert.Equal(4, partial.StrokeWidth);
    }

    [Fact]
    public void Invalid_colors_and_out_of_range_values_are_ignored()
    {
        var e = GroupStyles.Resolve(new GroupStyle { Fill = "red", Stroke = "#12", FillAlpha = 999, StrokeAlpha = -5, StrokeWidth = 500 },
                                    "#000000", 80, 180);
        Assert.Equal("#000000", e.Fill);
        Assert.Equal("#000000", e.Stroke);
        Assert.Equal(1.0, e.FillOpacity);
        Assert.Equal(0.0, e.StrokeOpacity);
        Assert.Equal(GroupStyles.DefaultStrokeWidth, e.StrokeWidth);
    }

    [Fact]
    public void Group_close_type_overrides_global_setting_and_round_trips()
    {
        var doc = new TernaryDocument { Styles = { ["Poligon 1"] = new GroupStyle { CloseType = 0 } } };
        var back = TernaryDocument.FromJson(doc.ToJson())!;
        var style = back.Styles["poligon 1"];

        Assert.Equal(0, style.CloseType);
        Assert.False(style.HasStyle);                                    // renk/opaklık yok, yalnız kapatma
        Assert.False(style.IsEmpty);                                     // ama silinmemeli
        Assert.Equal(0, GroupStyle.EffectiveCloseType(style, 1));
        Assert.Equal(1, GroupStyle.EffectiveCloseType(null, 1));          // ayar yok → genel
        Assert.Equal(2, GroupStyle.EffectiveCloseType(new GroupStyle { CloseType = 7 }, 2));   // geçersiz → genel
    }

    [Fact]
    public void Appearance_round_trips_and_older_documents_get_defaults()
    {
        var doc = new TernaryDocument();
        doc.Settings.Appearance = new TernaryAppearance
        {
            FontFamily = "Times New Roman", Background = "white", TitleColor = "#112233",
            OilColor = "#aa0000", TickLabelSize = 14, GridStyle = "dashed", ShowCentroid = false
        };
        var json = doc.ToJson();
        Assert.DoesNotContain("fontStack", json);                    // hesaplanan özellikler yazılmaz
        Assert.DoesNotContain("gridDashArray", json);

        var back = TernaryDocument.FromJson(json)!.Settings.Appearance;
        Assert.Equal(doc.Settings.Appearance, back);                  // record: değer eşitliği
        Assert.Equal("'Times New Roman', Times, serif", back.FontStack);
        Assert.Equal("4 3", back.GridDashArray);

        var old = TernaryDocument.FromJson("""{ "version": 1, "rows": [], "settings": { "chartTitle": "Eski" } }""");
        Assert.Equal(new TernaryAppearance(), old!.Settings.Appearance);
        Assert.Equal(0, old.Settings.PolygonCloseType);                  // varsayılan: doğrudan kapat
        Assert.Equal(0, new TernarySettings().PolygonCloseType);
    }

    [Fact]
    public void Appearance_normalization_clamps_and_rejects_bad_values()
    {
        var a = new TernaryAppearance
        {
            FontFamily = "Comic Sans", Background = "pink", TitleSize = 400, TickLabelSize = -3,
            AxisWidth = double.NaN, GridOpacity = 250, GridStyle = "wavy",
            OilColor = "red", TitleColor = "#zzzzzz", PointStrokeColor = "#ABCDEF"
        }.Normalized();
        var d = new TernaryAppearance();

        Assert.Equal(d.FontFamily, a.FontFamily);
        Assert.Equal(d.Background, a.Background);
        Assert.Equal(TernaryAppearance.Limits.TitleSize.Max, a.TitleSize);
        Assert.Equal(TernaryAppearance.Limits.TickLabelSize.Min, a.TickLabelSize);
        Assert.Equal(d.AxisWidth, a.AxisWidth);
        Assert.Equal(100, a.GridOpacity);
        Assert.Equal(d.GridStyle, a.GridStyle);
        Assert.Equal(d.OilColor, a.OilColor);
        Assert.Null(a.TitleColor);                                    // geçersiz → tema rengi
        Assert.Equal("#abcdef", a.PointStrokeColor);
        Assert.Equal(d, d.Normalized());                              // varsayılanlar zaten geçerli
    }
}
