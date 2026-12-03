// Service worker kaydı (kurulabilir uygulama + çevrimdışı sayfası). Kayıt sayfa yüklendikten sonra
// yapılır ki Blazor'un ilk bağlantısıyla yarışmasın. Desteklemeyen tarayıcılarda sessizce geçilir.
(function () {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', function () {
        navigator.serviceWorker.register('/sw.js', { scope: '/' })
            .catch(function (err) { console.warn('Service worker kaydı başarısız:', err); });
    });
})();

// Çift tıklanan .ptcalc dosyası (File Handling API). Manifest'teki file_handlers uzantıyı kurulu
// uygulamaya bağlar; işletim sistemi dosyayı açınca tarayıcı /open-file sayfasını yükler ve dosyayı
// launchQueue ile verir. Yalnız masaüstü Chromium tabanlı tarayıcılarda (Chrome, Edge) ve site uygulama
// olarak kurulmuşsa çalışır; diğerlerinde launchQueue yoktur ve dosya seçici yolu kalır.
//
// Tüketici sayfa yüklenirken kurulur, dosya Blazor bağlanana kadar burada bekler. /open-file sayfası
// listen() ile haber ister, read() ile içeriği akış olarak alır (SignalR ileti sınırına takılmasın diye).
window.ptcalcFiles = (function () {
    var pending = null;     // File
    var listener = null;    // DotNetObjectReference (OpenFile.razor)

    var supported = 'launchQueue' in window && 'LaunchParams' in window
        && 'files' in window.LaunchParams.prototype;

    function notify() {
        if (!pending || !listener) return;
        listener.invokeMethodAsync('OnLaunchFile', pending.name, pending.size)
            .catch(function () { /* devre koptuysa dosya seçici yolu kalır */ });
    }

    // handles: FileSystemFileHandle listesi; ilk dosya açılır
    function receive(handles) {
        if (!handles || !handles.length) return;
        Promise.resolve(handles[0].getFile())
            .then(function (file) { pending = file; notify(); })
            .catch(function (err) { console.warn('Dosya okunamadı:', err); });
    }

    if (supported) window.launchQueue.setConsumer(function (params) { receive(params.files); });

    return {
        // Bekleyen ya da sonradan gelen dosyayı ref.OnLaunchFile(ad, boyut) ile bildirir
        listen: function (ref) {
            listener = ref;
            notify();
            return {
                supported: supported,
                installed: window.matchMedia('(display-mode: standalone)').matches
                    || window.matchMedia('(display-mode: window-controls-overlay)').matches
            };
        },
        unlisten: function () { listener = null; },
        // Blazor dönen Blob'u kendisi akış başvurusuna çevirir (IJSStreamReference)
        read: function () {
            var file = pending;
            pending = null;
            return file || new Blob([]);
        },
        receive: receive
    };
})();
