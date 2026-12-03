# Catur 7MIT

Game catur web statis (tanpa build, bisa dipasang sebagai PWA). Buka `index.html` lewat server statis apa pun, mis. `python3 -m http.server`.

## Mode
- **Lawan Komputer** – 6 bot (≈400–2200, perkiraan), pilih warna & jam, undo, petunjuk, bar evaluasi, rating Elo lokal.
- **2 Pemain Lokal** – satu perangkat, jam catur opsional, papan bisa berputar otomatis.
- **Online (server.7mit / Supabase)** – cari lawan otomatis, buat server (publik/privat + kode), pilih dari daftar, tonton game orang lain. Jam dihitung di server, tawaran remis, takeback, menyerah, klaim menang saat lawan terputus, chat + pesan cepat, rematch, tautan undangan `?join=KODE`, rating Elo, lanjut setelah reload.
- **Puzzle** – 160 puzzle mat 1–2 langkah (diverifikasi engine), rating puzzle, Puzzle Harian + streak, Puzzle Rush (3 menit, 3 nyawa).
- **Belajar adaptif** – 26 pelajaran (3 tingkat, 6 topik; "Coba di papan" = main lawan komputer yang menyesuaikan skormu) + bank soal (papan & pilihan ganda, tingkat 1–5, diverifikasi engine). Tes penempatan, latihan adaptif yang menyesuaikan skor & topik terlemahmu, rekomendasi pelajaran berikutnya, plus 5 latihan endgame vs komputer.
- **ChessPoint & Toko Skin** – poin didapat dari menang/remis/puzzle/belajar, dihitung adaptif (kekuatan lawan vs ratingmu, streak, bonus underdog, pengurang farming & batas harian). Tukar dengan 28+ skin bidak (termasuk tema hewan: kucing, ikan, burung, dll.), 25 tema papan, efek, dan bingkai.
- **Analisis foto/berkas** – unggah/foto papan (atur area papan → pengenalan bidak → koreksi di editor → komputer menganalisis otomatis) atau berkas PGN/FEN (langsung ditinjau).
- **12 bahasa** di Pengaturan.
- **Analisis & Arsip** – impor PGN/FEN/berkas `.pgn`, papan analisis bebas, riwayat 50 game terakhir, **Tinjauan Game** (klasifikasi langkah, akurasi, grafik evaluasi, langkah terbaik).
- **Pencapaian** – 19 lencana.

## Fitur papan
Suara disintesis (Web Audio, volume) · animasi · seret & lepas · premove · klik kanan: sorot petak & panah · 5 gaya bidak · 5 tema papan · notasi figurin · nama pembukaan · selisih material · tinjau langkah · ekspor PGN/FEN.
Pintasan: `←/→/Home/End` tinjau, `F` putar, `M` suara, `U` undo, `H` petunjuk, `A` analisis, `Esc`, `?` bantuan.

## Struktur
`js/chess.js` aturan (lolos perft) · `js/ai.js` + `js/ai-worker.js` + `js/engine.js` AI/analisis di Web Worker · `js/sound.js` · `js/openings.js` · `js/puzzles.js` (`node tools/gen-puzzles.js`) · `js/icons.js` (Lucide, `python3 tools/gen-icons.py`) · `js/net.js` klien server · `js/app.js` UI · `sw.js` + `manifest.webmanifest` PWA.

Backend: tabel `chess_*` dan fungsi `chess_*` di project Supabase `server_7mit` (RLS aktif; penulisan lewat RPC yang memeriksa giliran & kursi pemain).

## Batasan
Legalitas langkah online dipercaya dari klien (server memeriksa giliran, kursi, dan jam). Tingkat Elo bot dan tinjauan game adalah perkiraan dari engine ringan. Tidak ada Chess960. Terjemahan mencakup UI statis; teks dinamis tertentu tetap Indonesia, dan materi pelajaran hanya tersedia Indonesia/Inggris. ChessPoint tersimpan di perangkat (bisa dimanipulasi, bukan ekonomi server). Pengenalan foto bersifat perkiraan (terbaik untuk tangkapan layar set bidak standar) — selalu periksa hasilnya.
