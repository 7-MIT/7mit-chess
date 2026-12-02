# Catur 7MIT

Game catur web statis (tanpa build). Buka `index.html` lewat server statis apa pun, mis. `python3 -m http.server`.

## Mode
- **Lawan Komputer** – 4 tingkat, pilih warna, undo, petunjuk, bar evaluasi (Analisis).
- **2 Pemain Lokal** – satu perangkat, gantian.
- **Online (server.7mit / Supabase)** – cari lawan otomatis, buat server (publik/privat + kode 5 huruf), atau pilih dari daftar. Jam catur (dihitung di server), tawaran remis, menyerah, klaim menang saat lawan terputus, chat + pesan cepat, rematch (warna bertukar), tautan undangan `?join=KODE`, lanjut otomatis setelah reload.
- **Puzzle** – 30 puzzle mat dalam 1–2 langkah, diverifikasi engine.

## Fitur
Suara (langkah, makan, rokade, promosi, skak, skakmat, menang/kalah, detik terakhir; disintesis Web Audio) · seret & lepas bidak · tinjau langkah (klik daftar, ← → Home End) · nama pembukaan · selisih material · ekspor PGN/FEN · statistik · tema papan · animasi · pengaturan (suara, animasi, langkah legal, koordinat, auto-Ratu). Pintasan: `M` suara, `F` putar papan.

## Struktur
`js/chess.js` aturan (lolos perft) · `js/ai.js` AI + analisis + pencari mat · `js/sound.js` · `js/openings.js` · `js/puzzles.js` (dibuat `node tools/gen-puzzles.js`) · `js/icons.js` (Lucide, dibuat `python3 tools/gen-icons.py`) · `js/net.js` klien server · `js/app.js` UI.

Backend: tabel `chess_rooms`, `chess_seats` + fungsi `chess_*` di project Supabase `server_7mit` (RLS aktif; semua penulisan lewat RPC yang memeriksa giliran & kursi pemain).
