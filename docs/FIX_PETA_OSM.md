# Perbaikan peta SITAP (OpenStreetMap)

Peta menggunakan endpoint tile kanonis `https://tile.openstreetmap.org/{z}/{x}/{y}.png`.

Express Helmet dikonfigurasi dengan `Referrer-Policy: strict-origin-when-cross-origin` agar request tile dari browser mengirim Referer berupa origin situs. Opsi `referrerPolicy` pada Leaflet juga menetapkan kebijakan yang sama pada elemen tile.

Attribution OpenStreetMap tetap ditampilkan pada peta. Jangan melakukan prefetch/bulk download tile; biarkan browser meminta tile yang sedang dilihat dan menghormati cache HTTP dari server.

Setelah update, restart server dan lakukan hard refresh (`Ctrl+Shift+R`). Di DevTools > Network, pilih request `tile.openstreetmap.org`; pastikan Request Headers memiliki `Referer` dengan origin aplikasi (misalnya `http://localhost:3000/` atau origin saja) dan respons tile berstatus 200.
