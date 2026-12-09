# HD cam — Zaaxd / Zaa Studio

Starter project aplikasi kamera Android dan iOS berbasis Expo React Native.

## Yang sudah berfungsi
- Pratinjau kamera depan dan belakang.
- Ambil foto dengan kualitas capture maksimum yang diminta dari kamera.
- Rekam video dengan audio dan simpan ke galeri (setelah izin diberikan).
- Flash, zoom bertahap, mode foto/video, toggle Pro (UI), pilihan label FPS.
- Panel pengaturan, watermark pratinjau yang bisa diaktifkan/dinonaktifkan dan diubah.
- Menu fitur tersembunyi dengan daftar fitur lanjutan berstatus dalam pengembangan.
- Panel informasi Zaa Studio dan tautan channel WhatsApp.

## Catatan penting
Ini adalah fondasi aplikasi, bukan klaim bahwa semua fitur lanjutan sudah selesai. Stabilizer lanjutan, Live Photo, kontrol manual shutter/ISO/focus, pemaksaan FPS perangkat, penyematan watermark ke file hasil, editor foto/video, game, AI chat backend, akun, notifikasi push, dan dashboard admin masih perlu implementasi dan pengujian tersendiri. Dukungan kamera dan FPS bergantung pada perangkat.

## Menjalankan
1. Pasang Node.js LTS dan Android Studio (untuk build lokal).
2. Ekstrak ZIP, lalu jalankan `npm install`.
3. Jalankan `npx expo start` untuk mencoba lewat Expo Go (fitur native tertentu perlu development build).
4. Untuk build Android lokal: `npx expo prebuild -p android`, lalu `npx expo run:android`.

## Membuat APK
Untuk APK debug lokal, setelah Android SDK/Java terpasang:
`cd android && ./gradlew assembleDebug`
APK biasanya berada di `android/app/build/outputs/apk/debug/app-debug.apk`.

Untuk APK release, konfigurasi signing Android diperlukan. Jangan membagikan keystore atau password signing.
