// Yazdırılabilir hesap kaydı için iki küçük yardımcı (alkol seyreltme, URS-ALC-OUT-03).
//  - print: tarayıcının yazdırma penceresini açar; sayfanın yazdırma CSS'i yalnız kaydı gösterir.
//  - utcOffsetMinutes: kullanıcının yerel saatinin UTC'den farkı (dakika, doğu artı). Sunucu saati yerine
//    kullanıcının saati yazılabilsin diye bir kez okunur.
window.ptcalcRecord = {
    print: function () { window.print(); },
    utcOffsetMinutes: function () { return -new Date().getTimezoneOffset(); }
};
