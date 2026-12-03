/* Terjemahan antarmuka. Kunci = teks sumber (Bahasa Indonesia). Urutan bahasa: en, es, fr, de, pt, ru, zh, ja, ko, ar, hi, tr.
   Teks yang tidak ada di kamus tampil dalam Bahasa Indonesia (atau Inggris bila baris hanya punya Inggris). */
(function (root) {
  'use strict';
  const LANGS = [['id', 'Indonesia'], ['en', 'English'], ['es', 'Español'], ['fr', 'Français'], ['de', 'Deutsch'], ['pt', 'Português'], ['ru', 'Русский'], ['zh', '中文'], ['ja', '日本語'], ['ko', '한국어'], ['ar', 'العربية'], ['hi', 'हिन्दी'], ['tr', 'Türkçe']];
  const ORDER = ['en', 'es', 'fr', 'de', 'pt', 'ru', 'zh', 'ja', 'ko', 'ar', 'hi', 'tr'];
  const D = Object.create(null);
  const R = (k, ...t) => { D[k] = t; };

  /* ---- menu & umum ---- */
  R('Main sendiri, berdua satu perangkat, atau online.', 'Play alone, two on one device, or online.', 'Juega solo, dos en un dispositivo, o en línea.', 'Jouez seul, à deux sur un appareil, ou en ligne.', 'Allein, zu zweit an einem Gerät oder online spielen.', 'Jogue sozinho, em dois no mesmo aparelho ou online.', 'Играйте один, вдвоём на одном устройстве или онлайн.', '单人、同屏双人或在线对战。', '一人で、1台で2人で、またはオンラインで。', '혼자, 한 기기에서 둘이서, 또는 온라인으로.', 'العب وحدك أو اثنان على جهاز واحد أو عبر الإنترنت.', 'अकेले, एक डिवाइस पर दो लोग, या ऑनलाइन खेलें।', 'Tek başına, tek cihazda iki kişi veya çevrimiçi oyna.');
  R('Lanjutkan Game', 'Resume Game', 'Continuar partida', 'Reprendre la partie', 'Partie fortsetzen', 'Continuar jogo', 'Продолжить игру', '继续游戏', 'ゲームを再開', '게임 이어하기', 'متابعة اللعبة', 'खेल जारी रखें', 'Oyuna devam et');
  R('Lawan Komputer', 'Vs Computer', 'Contra el ordenador', 'Contre l\'ordinateur', 'Gegen Computer', 'Contra o computador', 'Против компьютера', '对战电脑', 'コンピューター対戦', '컴퓨터 대전', 'ضد الحاسوب', 'कंप्यूटर के विरुद्ध', 'Bilgisayara karşı');
  R('Single player, 4 tingkat kesulitan', 'Single player, 6 difficulty levels', 'Un jugador, 6 niveles', 'Solo, 6 niveaux', 'Einzelspieler, 6 Stufen', 'Um jogador, 6 níveis', 'Одиночная игра, 6 уровней', '单人，6个难度', 'ひとり用、6段階', '싱글 플레이, 6단계', 'لاعب واحد، 6 مستويات', 'सिंगल प्लेयर, 6 स्तर', 'Tek kişilik, 6 seviye');
  R('2 Pemain (Lokal)', '2 Players (Local)', '2 jugadores (local)', '2 joueurs (local)', '2 Spieler (lokal)', '2 jogadores (local)', '2 игрока (локально)', '双人（本地）', '2人対戦（ローカル）', '2인 (로컬)', 'لاعبان (محلي)', '2 खिलाड़ी (स्थानीय)', '2 Oyuncu (yerel)');
  R('Satu perangkat, gantian', 'One device, take turns', 'Un dispositivo, por turnos', 'Un appareil, chacun son tour', 'Ein Gerät, abwechselnd', 'Um aparelho, em turnos', 'Одно устройство, по очереди', '同一设备轮流下', '1台で交代', '한 기기에서 번갈아', 'جهاز واحد بالتناوب', 'एक डिवाइस, बारी-बारी', 'Tek cihaz, sırayla');
  R('Multiplayer Online', 'Online Multiplayer', 'Multijugador en línea', 'Multijoueur en ligne', 'Online-Mehrspieler', 'Multijogador online', 'Онлайн-мультиплеер', '在线多人', 'オンライン対戦', '온라인 멀티플레이', 'متعدد اللاعبين عبر الإنترنت', 'ऑनलाइन मल्टीप्लेयर', 'Çevrimiçi çok oyunculu');
  R('Server 7MIT · buat / pilih server / otomatis', '7MIT server · create / pick a server / auto', 'Servidor 7MIT · crear / elegir / auto', 'Serveur 7MIT · créer / choisir / auto', '7MIT-Server · erstellen / wählen / automatisch', 'Servidor 7MIT · criar / escolher / auto', 'Сервер 7MIT · создать / выбрать / авто', '7MIT服务器 · 创建/选择/自动匹配', '7MITサーバー · 作成/選択/自動', '7MIT 서버 · 만들기/선택/자동', 'خادم 7MIT · إنشاء / اختيار / تلقائي', '7MIT सर्वर · बनाएं / चुनें / ऑटो', '7MIT sunucusu · oluştur / seç / otomatik');
  R('Puzzle', 'Puzzles', 'Problemas', 'Problèmes', 'Aufgaben', 'Problemas', 'Задачи', '谜题', 'パズル', '퍼즐', 'ألغاز', 'पहेलियाँ', 'Bulmacalar');
  R('Harian, Rush 3 menit, 160 puzzle & rating', 'Daily, 3-minute Rush, 160 puzzles & rating', 'Diario, Rush de 3 min, 160 problemas y rating', 'Quotidien, Rush 3 min, 160 problèmes et classement', 'Täglich, 3-Min-Rush, 160 Aufgaben & Wertung', 'Diário, Rush de 3 min, 160 problemas e rating', 'Ежедневная, раш 3 мин, 160 задач и рейтинг', '每日谜题、3分钟冲刺、160题与评分', 'デイリー、3分ラッシュ、160問とレーティング', '일일, 3분 러시, 160개 퍼즐과 레이팅', 'يومي، سباق 3 دقائق، 160 لغزاً وتصنيف', 'दैनिक, 3 मिनट रश, 160 पहेलियाँ और रेटिंग', 'Günlük, 3 dk Rush, 160 bulmaca ve puan');
  R('Belajar', 'Learn', 'Aprender', 'Apprendre', 'Lernen', 'Aprender', 'Обучение', '学习', '学ぶ', '배우기', 'تعلّم', 'सीखें', 'Öğren');
  R('Pelajaran dasar & latihan endgame vs komputer', 'Adaptive lessons, quizzes & endgame drills', 'Lecciones adaptativas, quizzes y finales', 'Leçons adaptatives, quiz et finales', 'Adaptive Lektionen, Quiz & Endspiele', 'Lições adaptativas, quizzes e finais', 'Адаптивные уроки, тесты и эндшпили', '自适应课程、测验与残局训练', '適応型レッスン、クイズ、エンドゲーム', '맞춤형 강좌, 퀴즈, 엔드게임', 'دروس تكيفية واختبارات ونهايات', 'अनुकूली पाठ, क्विज़ और एंडगेम', 'Uyarlanabilir dersler, testler ve oyun sonları');
  R('Pencapaian', 'Achievements', 'Logros', 'Succès', 'Erfolge', 'Conquistas', 'Достижения', '成就', '実績', '업적', 'الإنجازات', 'उपलब्धियाँ', 'Başarımlar');
  R('Lencana yang bisa kamu buka', 'Badges you can unlock', 'Insignias que puedes desbloquear', 'Badges à débloquer', 'Abzeichen zum Freischalten', 'Emblemas para desbloquear', 'Значки, которые можно получить', '可解锁的徽章', '解除できるバッジ', '해금할 수 있는 배지', 'شارات يمكنك فتحها', 'अनलॉक करने योग्य बैज', 'Açabileceğin rozetler');
  R('Analisis & Arsip', 'Analysis & Archive', 'Análisis y archivo', 'Analyse et archives', 'Analyse & Archiv', 'Análise e arquivo', 'Анализ и архив', '分析与存档', '分析とアーカイブ', '분석 및 보관함', 'التحليل والأرشيف', 'विश्लेषण और संग्रह', 'Analiz ve arşiv');
  R('Impor PGN/FEN, tinjau game, riwayat', 'Import PGN/FEN, review games, history', 'Importar PGN/FEN, revisar, historial', 'Importer PGN/FEN, revoir, historique', 'PGN/FEN importieren, Partien prüfen, Verlauf', 'Importar PGN/FEN, revisar, histórico', 'Импорт PGN/FEN, разбор, история', '导入PGN/FEN、复盘、历史', 'PGN/FEN取込、検討、履歴', 'PGN/FEN 가져오기, 복기, 기록', 'استيراد PGN/FEN ومراجعة وسجل', 'PGN/FEN आयात, समीक्षा, इतिहास', 'PGN/FEN içe aktar, incele, geçmiş');
  R('Statistik', 'Statistics', 'Estadísticas', 'Statistiques', 'Statistik', 'Estatísticas', 'Статистика', '统计', '統計', '통계', 'الإحصائيات', 'आँकड़े', 'İstatistikler');
  R('Rekor menang/kalah & puzzle selesai', 'Win/loss record & solved puzzles', 'Récord de victorias/derrotas y problemas', 'Victoires/défaites et problèmes résolus', 'Siege/Niederlagen & gelöste Aufgaben', 'Vitórias/derrotas e problemas', 'Победы/поражения и решённые задачи', '胜负记录与已解谜题', '勝敗記録と解いたパズル', '승패 기록 및 푼 퍼즐', 'سجل الفوز/الخسارة والألغاز المحلولة', 'जीत/हार रिकॉर्ड और हल की गई पहेलियाँ', 'Galibiyet/mağlubiyet ve çözülen bulmacalar');
  R('Kembali', 'Back', 'Atrás', 'Retour', 'Zurück', 'Voltar', 'Назад', '返回', '戻る', '뒤로', 'رجوع', 'वापस', 'Geri');
  R('Tingkat kesulitan', 'Difficulty', 'Dificultad', 'Difficulté', 'Schwierigkeit', 'Dificuldade', 'Сложность', '难度', '難易度', '난이도', 'مستوى الصعوبة', 'कठिनाई', 'Zorluk');
  R('Pemula', 'Beginner', 'Principiante', 'Débutant', 'Anfänger', 'Iniciante', 'Новичок', '新手', '初心者', '초보', 'مبتدئ', 'शुरुआती', 'Başlangıç');
  R('Mudah', 'Easy', 'Fácil', 'Facile', 'Leicht', 'Fácil', 'Лёгкий', '简单', '易しい', '쉬움', 'سهل', 'आसान', 'Kolay');
  R('Sedang', 'Medium', 'Medio', 'Moyen', 'Mittel', 'Médio', 'Средний', '中等', '普通', '보통', 'متوسط', 'मध्यम', 'Orta');
  R('Sulit', 'Hard', 'Difícil', 'Difficile', 'Schwer', 'Difícil', 'Сложный', '困难', '難しい', '어려움', 'صعب', 'कठिन', 'Zor');
  R('Pakar', 'Expert', 'Experto', 'Expert', 'Experte', 'Especialista', 'Эксперт', '专家', 'エキスパート', '전문가', 'خبير', 'विशेषज्ञ', 'Uzman');
  R('Master', 'Master', 'Maestro', 'Maître', 'Meister', 'Mestre', 'Мастер', '大师', 'マスター', '마스터', 'أستاذ', 'मास्टर', 'Usta');
  R('Jam catur', 'Chess clock', 'Reloj de ajedrez', 'Pendule', 'Schachuhr', 'Relógio', 'Шахматные часы', '棋钟', 'チェスクロック', '체스 시계', 'ساعة الشطرنج', 'शतरंज घड़ी', 'Satranç saati');
  R('Tanpa jam', 'No clock', 'Sin reloj', 'Sans pendule', 'Ohne Uhr', 'Sem relógio', 'Без часов', '不计时', '時計なし', '시계 없음', 'بدون ساعة', 'बिना घड़ी', 'Saatsiz');
  R('Kustom…', 'Custom…', 'Personalizado…', 'Personnalisé…', 'Eigene…', 'Personalizado…', 'Своё…', '自定义…', 'カスタム…', '사용자 지정…', 'مخصص…', 'कस्टम…', 'Özel…');
  R('Handikap (bot kehilangan bidak, tanpa rating)', 'Handicap (bot loses a piece, unrated)', 'Hándicap (el bot pierde una pieza, sin rating)', 'Handicap (le bot perd une pièce, sans classement)', 'Vorgabe (Bot ohne Figur, ohne Wertung)', 'Handicap (o bot perde uma peça, sem rating)', 'Фора (бот без фигуры, без рейтинга)', '让子（电脑少一子，不计分）', 'ハンデ（ボットが駒落ち、レート無し）', '핸디캡 (봇 기물 제거, 레이팅 없음)', 'إعاقة (يفقد الحاسوب قطعة، بدون تصنيف)', 'हैंडीकैप (बॉट एक मोहरा खोता है, रेटिंग नहीं)', 'Handikap (bot taş eksik, puansız)');
  R('Tanpa', 'None', 'Ninguno', 'Aucun', 'Keine', 'Nenhum', 'Нет', '无', 'なし', '없음', 'بدون', 'कोई नहीं', 'Yok');
  R('Pion f', 'f-pawn', 'Peón f', 'Pion f', 'f-Bauer', 'Peão f', 'Пешка f', 'f兵', 'fポーン', 'f 폰', 'بيدق f', 'f प्यादा', 'f piyonu');
  R('Kuda', 'Knight', 'Caballo', 'Cavalier', 'Springer', 'Cavalo', 'Конь', '马', 'ナイト', '나이트', 'حصان', 'घोड़ा', 'At');
  R('Benteng', 'Rook', 'Torre', 'Tour', 'Turm', 'Torre', 'Ладья', '车', 'ルーク', '룩', 'رخ', 'हाथी', 'Kale');
  R('Ratu', 'Queen', 'Dama', 'Dame', 'Dame', 'Rainha', 'Ферзь', '后', 'クイーン', '퀸', 'وزير', 'रानी', 'Vezir');
  R('Warna kamu', 'Your color', 'Tu color', 'Votre couleur', 'Deine Farbe', 'Sua cor', 'Ваш цвет', '你的颜色', 'あなたの色', '내 색상', 'لونك', 'आपका रंग', 'Rengin');
  R('♔ Putih', '♔ White', '♔ Blancas', '♔ Blancs', '♔ Weiß', '♔ Brancas', '♔ Белые', '♔ 白', '♔ 白', '♔ 백', '♔ أبيض', '♔ सफ़ेद', '♔ Beyaz');
  R('♚ Hitam', '♚ Black', '♚ Negras', '♚ Noirs', '♚ Schwarz', '♚ Pretas', '♚ Чёрные', '♚ 黑', '♚ 黒', '♚ 흑', '♚ أسود', '♚ काला', '♚ Siyah');
  R('Acak', 'Random', 'Aleatorio', 'Aléatoire', 'Zufall', 'Aleatório', 'Случайно', '随机', 'ランダム', '무작위', 'عشوائي', 'यादृच्छिक', 'Rastgele');
  R('Mulai Main', 'Start Playing', 'Empezar', 'Jouer', 'Spiel starten', 'Começar', 'Начать игру', '开始游戏', 'プレイ開始', '게임 시작', 'ابدأ اللعب', 'खेलना शुरू करें', 'Oyuna başla');
  R('Semua puzzle', 'All puzzles', 'Todos los problemas', 'Tous les problèmes', 'Alle Aufgaben', 'Todos os problemas', 'Все задачи', '所有谜题', 'すべてのパズル', '모든 퍼즐', 'كل الألغاز', 'सभी पहेलियाँ', 'Tüm bulmacalar');
  R('Pelajaran', 'Lessons', 'Lecciones', 'Leçons', 'Lektionen', 'Lições', 'Уроки', '课程', 'レッスン', '강좌', 'الدروس', 'पाठ', 'Dersler');
  R('Latihan endgame (lawan komputer)', 'Endgame drills (vs computer)', 'Prácticas de finales (vs ordenador)', 'Exercices de finales (contre l\'ordinateur)', 'Endspiel-Training (gegen Computer)', 'Treino de finais (vs computador)', 'Тренировка эндшпилей (с компьютером)', '残局训练（对战电脑）', 'エンドゲーム練習（対コンピューター）', '엔드게임 연습 (컴퓨터 대전)', 'تدريب النهايات (ضد الحاسوب)', 'एंडगेम अभ्यास (कंप्यूटर के विरुद्ध)', 'Oyun sonu antrenmanı (bilgisayara karşı)');
  R('Pembukaan populer', 'Popular openings', 'Aperturas populares', 'Ouvertures populaires', 'Beliebte Eröffnungen', 'Aberturas populares', 'Популярные дебюты', '热门开局', '人気のオープニング', '인기 오프닝', 'افتتاحيات شائعة', 'लोकप्रिय ओपनिंग', 'Popüler açılışlar');
  R('Alat', 'Tools', 'Herramientas', 'Outils', 'Werkzeuge', 'Ferramentas', 'Инструменты', '工具', 'ツール', '도구', 'أدوات', 'उपकरण', 'Araçlar');
  R('Latihan koordinat (30 detik)', 'Coordinate trainer (30 s)', 'Entrenar coordenadas (30 s)', 'Entraînement aux coordonnées (30 s)', 'Koordinatentraining (30 s)', 'Treino de coordenadas (30 s)', 'Тренировка координат (30 с)', '坐标训练（30秒）', '座標トレーニング（30秒）', '좌표 훈련 (30초)', 'تدريب الإحداثيات (30 ثانية)', 'निर्देशांक अभ्यास (30 सेकंड)', 'Koordinat antrenmanı (30 sn)');
  R('Editor posisi', 'Position editor', 'Editor de posiciones', 'Éditeur de position', 'Stellungseditor', 'Editor de posição', 'Редактор позиции', '局面编辑器', '局面エディタ', '포지션 편집기', 'محرر المواقف', 'स्थिति संपादक', 'Pozisyon düzenleyici');
  R('Editor Posisi', 'Position Editor', 'Editor de posiciones', 'Éditeur de position', 'Stellungseditor', 'Editor de posição', 'Редактор позиции', '局面编辑器', '局面エディタ', '포지션 편집기', 'محرر المواقف', 'स्थिति संपादक', 'Pozisyon düzenleyici');
  R('Latihan Koordinat', 'Coordinate Trainer', 'Entrenar coordenadas', 'Coordonnées', 'Koordinatentraining', 'Treino de coordenadas', 'Тренировка координат', '坐标训练', '座標トレーニング', '좌표 훈련', 'تدريب الإحداثيات', 'निर्देशांक अभ्यास', 'Koordinat antrenmanı');
  R('Klik petak ini', 'Click this square', 'Pulsa esta casilla', 'Cliquez cette case', 'Dieses Feld klicken', 'Clique nesta casa', 'Нажмите это поле', '点击此格', 'このマスをクリック', '이 칸을 누르세요', 'انقر هذا المربع', 'इस वर्ग पर क्लिक करें', 'Bu kareye tıkla');
  R('Skor', 'Score', 'Puntos', 'Score', 'Punkte', 'Pontos', 'Счёт', '得分', 'スコア', '점수', 'النتيجة', 'स्कोर', 'Skor');
  R('Detik', 'Seconds', 'Segundos', 'Secondes', 'Sekunden', 'Segundos', 'Секунды', '秒', '秒', '초', 'ثوانٍ', 'सेकंड', 'Saniye');
  R('Mulai', 'Start', 'Empezar', 'Démarrer', 'Start', 'Iniciar', 'Старт', '开始', '開始', '시작', 'ابدأ', 'शुरू', 'Başla');
  R('Ulangi', 'Retry', 'Repetir', 'Rejouer', 'Wiederholen', 'Repetir', 'Заново', '重来', 'もう一度', '다시', 'إعادة', 'फिर से', 'Tekrar');
  R('Giliran jalan', 'Side to move', 'Turno', 'Au trait', 'Am Zug', 'Vez de jogar', 'Очередь хода', '先行方', '手番', '차례', 'الدور', 'चाल किसकी', 'Sıra kimde');
  R('Posisi awal', 'Start position', 'Posición inicial', 'Position initiale', 'Grundstellung', 'Posição inicial', 'Начальная позиция', '初始局面', '初期配置', '초기 배치', 'الوضع الابتدائي', 'प्रारंभिक स्थिति', 'Başlangıç konumu');
  R('Kosongkan', 'Clear', 'Vaciar', 'Vider', 'Leeren', 'Limpar', 'Очистить', '清空', 'クリア', '비우기', 'مسح', 'खाली करें', 'Temizle');
  R('Analisis', 'Analysis', 'Análisis', 'Analyse', 'Analyse', 'Análise', 'Анализ', '分析', '分析', '분석', 'تحليل', 'विश्लेषण', 'Analiz');
  R('Main vs komputer', 'Play vs computer', 'Jugar vs ordenador', 'Jouer contre l\'ordinateur', 'Gegen Computer spielen', 'Jogar vs computador', 'Играть с компьютером', '对战电脑', 'コンピューターと対戦', '컴퓨터와 대국', 'العب ضد الحاسوب', 'कंप्यूटर से खेलें', 'Bilgisayara karşı oyna');
  R('Impor game / posisi', 'Import game / position', 'Importar partida / posición', 'Importer partie / position', 'Partie / Stellung importieren', 'Importar partida / posição', 'Импорт партии / позиции', '导入棋局/局面', '棋譜/局面を取込', '대국/포지션 가져오기', 'استيراد لعبة / موقف', 'खेल / स्थिति आयात करें', 'Oyun / konum içe aktar');
  R('Muat & Analisis', 'Load & Analyze', 'Cargar y analizar', 'Charger et analyser', 'Laden & analysieren', 'Carregar e analisar', 'Загрузить и анализировать', '加载并分析', '読み込んで分析', '불러와서 분석', 'تحميل وتحليل', 'लोड करें और विश्लेषण', 'Yükle ve analiz et');
  R('Buka berkas .pgn', 'Open .pgn file', 'Abrir archivo .pgn', 'Ouvrir un fichier .pgn', '.pgn-Datei öffnen', 'Abrir arquivo .pgn', 'Открыть файл .pgn', '打开.pgn文件', '.pgnファイルを開く', '.pgn 파일 열기', 'فتح ملف .pgn', '.pgn फ़ाइल खोलें', '.pgn dosyası aç');
  R('Papan analisis kosong', 'Blank analysis board', 'Tablero de análisis vacío', 'Échiquier d\'analyse vide', 'Leeres Analysebrett', 'Tabuleiro de análise vazio', 'Пустая доска анализа', '空白分析棋盘', '空の分析盤', '빈 분석판', 'لوحة تحليل فارغة', 'खाली विश्लेषण बोर्ड', 'Boş analiz tahtası');
  R('Game tersimpan', 'Saved games', 'Partidas guardadas', 'Parties enregistrées', 'Gespeicherte Partien', 'Jogos salvos', 'Сохранённые партии', '已保存的棋局', '保存した対局', '저장된 게임', 'الألعاب المحفوظة', 'सहेजे गए खेल', 'Kayıtlı oyunlar');
  R('Nama kamu', 'Your name', 'Tu nombre', 'Votre nom', 'Dein Name', 'Seu nome', 'Ваше имя', '你的名字', 'あなたの名前', '내 이름', 'اسمك', 'आपका नाम', 'Adın');
  R('Kontrol waktu (menit | tambahan detik)', 'Time control (minutes | increment)', 'Control de tiempo (minutos | incremento)', 'Cadence (minutes | incrément)', 'Bedenkzeit (Minuten | Zuschlag)', 'Controle de tempo (min | acréscimo)', 'Контроль времени (минуты | добавка)', '用时（分钟 | 加秒）', '持ち時間（分 | 加算秒）', '시간 제한 (분 | 추가 초)', 'التحكم بالوقت (دقائق | زيادة)', 'समय नियंत्रण (मिनट | वृद्धि)', 'Süre (dakika | artış)');
  R('Cari Lawan Otomatis (PvP)', 'Find Opponent (PvP)', 'Buscar rival (PvP)', 'Trouver un adversaire (PvP)', 'Gegner suchen (PvP)', 'Buscar oponente (PvP)', 'Найти соперника (PvP)', '自动匹配对手（PvP）', '対戦相手を探す（PvP）', '상대 찾기 (PvP)', 'ابحث عن خصم (PvP)', 'प्रतिद्वंद्वी खोजें (PvP)', 'Rakip bul (PvP)');
  R('Buat Server', 'Create Server', 'Crear servidor', 'Créer un serveur', 'Server erstellen', 'Criar servidor', 'Создать сервер', '创建房间', 'サーバー作成', '서버 만들기', 'إنشاء خادم', 'सर्वर बनाएं', 'Sunucu oluştur');
  R('Tampilkan di daftar server (publik)', 'Show in server list (public)', 'Mostrar en la lista (público)', 'Afficher dans la liste (public)', 'In Serverliste zeigen (öffentlich)', 'Mostrar na lista (público)', 'Показывать в списке (публичный)', '在列表中显示（公开）', 'リストに表示（公開）', '목록에 표시 (공개)', 'إظهار في القائمة (عام)', 'सूची में दिखाएं (सार्वजनिक)', 'Listede göster (herkese açık)');
  R('Game Berlangsung', 'Live Games', 'Partidas en curso', 'Parties en cours', 'Laufende Partien', 'Jogos em andamento', 'Идущие партии', '进行中的对局', '進行中の対局', '진행 중인 게임', 'ألعاب جارية', 'चल रहे खेल', 'Süren oyunlar');
  R('Memuat…', 'Loading…', 'Cargando…', 'Chargement…', 'Lädt…', 'Carregando…', 'Загрузка…', '加载中…', '読み込み中…', '불러오는 중…', 'جارٍ التحميل…', 'लोड हो रहा है…', 'Yükleniyor…');
  R('Pilih Server', 'Choose Server', 'Elegir servidor', 'Choisir un serveur', 'Server wählen', 'Escolher servidor', 'Выбрать сервер', '选择房间', 'サーバーを選ぶ', '서버 선택', 'اختر خادماً', 'सर्वर चुनें', 'Sunucu seç');
  R('Gabung', 'Join', 'Unirse', 'Rejoindre', 'Beitreten', 'Entrar', 'Войти', '加入', '参加', '참가', 'انضم', 'जुड़ें', 'Katıl');
  R('Menunggu lawan…', 'Waiting for opponent…', 'Esperando rival…', 'En attente d\'un adversaire…', 'Warte auf Gegner…', 'Aguardando oponente…', 'Ожидание соперника…', '等待对手…', '対戦相手を待っています…', '상대 기다리는 중…', 'بانتظار الخصم…', 'प्रतिद्वंद्वी की प्रतीक्षा…', 'Rakip bekleniyor…');
  R('Salin tautan undangan', 'Copy invite link', 'Copiar enlace de invitación', 'Copier le lien d\'invitation', 'Einladungslink kopieren', 'Copiar link de convite', 'Скопировать ссылку', '复制邀请链接', '招待リンクをコピー', '초대 링크 복사', 'نسخ رابط الدعوة', 'आमंत्रण लिंक कॉपी करें', 'Davet bağlantısını kopyala');
  R('Batal', 'Cancel', 'Cancelar', 'Annuler', 'Abbrechen', 'Cancelar', 'Отмена', '取消', 'キャンセル', '취소', 'إلغاء', 'रद्द करें', 'İptal');
  R('Menu', 'Menu', 'Menú', 'Menu', 'Menü', 'Menu', 'Меню', '菜单', 'メニュー', '메뉴', 'القائمة', 'मेनू', 'Menü');
  R('Giliran Putih', 'White to move', 'Juegan blancas', 'Aux Blancs de jouer', 'Weiß am Zug', 'Vez das brancas', 'Ход белых', '白方走', '白の番', '백 차례', 'دور الأبيض', 'सफ़ेद की चाल', 'Beyazın sırası');
  R('Giliran Hitam', 'Black to move', 'Juegan negras', 'Aux Noirs de jouer', 'Schwarz am Zug', 'Vez das pretas', 'Ход чёрных', '黑方走', '黒の番', '흑 차례', 'دور الأسود', 'काले की चाल', 'Siyahın sırası');
  R('Giliranmu', 'Your move', 'Tu turno', 'À vous de jouer', 'Du bist dran', 'Sua vez', 'Ваш ход', '轮到你了', 'あなたの番', '내 차례', 'دورك', 'आपकी चाल', 'Sıra sende');
  R('Giliran lawan', 'Opponent\'s move', 'Turno del rival', 'Tour de l\'adversaire', 'Gegner am Zug', 'Vez do oponente', 'Ход соперника', '对手走棋', '相手の番', '상대 차례', 'دور الخصم', 'प्रतिद्वंद्वी की चाल', 'Rakibin sırası');
  R('Giliran komputer', 'Computer\'s move', 'Turno del ordenador', 'Tour de l\'ordinateur', 'Computer am Zug', 'Vez do computador', 'Ход компьютера', '电脑走棋', 'コンピューターの番', '컴퓨터 차례', 'دور الحاسوب', 'कंप्यूटर की चाल', 'Bilgisayarın sırası');
  R('Komputer berpikir…', 'Computer is thinking…', 'El ordenador piensa…', 'L\'ordinateur réfléchit…', 'Computer denkt nach…', 'O computador está pensando…', 'Компьютер думает…', '电脑思考中…', 'コンピューターが考え中…', '컴퓨터가 생각 중…', 'الحاسوب يفكر…', 'कंप्यूटर सोच रहा है…', 'Bilgisayar düşünüyor…');
  R('Undo', 'Undo', 'Deshacer', 'Annuler', 'Zurück', 'Desfazer', 'Отмена хода', '悔棋', '待った', '무르기', 'تراجع', 'पूर्ववत', 'Geri al');
  R('Takeback', 'Takeback', 'Retroceder', 'Reprise', 'Zugrücknahme', 'Voltar lance', 'Взять ход', '请求悔棋', '待った依頼', '무르기 요청', 'طلب تراجع', 'चाल वापसी', 'Geri alma');
  R('Putar', 'Flip', 'Girar', 'Retourner', 'Drehen', 'Girar', 'Перевернуть', '翻转', '反転', '뒤집기', 'تدوير', 'पलटें', 'Çevir');
  R('Petunjuk', 'Hint', 'Pista', 'Indice', 'Tipp', 'Dica', 'Подсказка', '提示', 'ヒント', '힌트', 'تلميح', 'संकेत', 'İpucu');
  R('Remis', 'Draw', 'Tablas', 'Nulle', 'Remis', 'Empate', 'Ничья', '和棋', '引き分け', '무승부', 'تعادل', 'ड्रॉ', 'Beraberlik');
  R('Menyerah', 'Resign', 'Rendirse', 'Abandonner', 'Aufgeben', 'Desistir', 'Сдаться', '认输', '投了', '기권', 'استسلام', 'हार मानें', 'Terk et');
  R('Klaim Menang', 'Claim Win', 'Reclamar victoria', 'Réclamer la victoire', 'Sieg beanspruchen', 'Reivindicar vitória', 'Засчитать победу', '申请胜利', '勝利を請求', '승리 요청', 'المطالبة بالفوز', 'जीत का दावा', 'Galibiyet iste');
  R('Lewati', 'Skip', 'Saltar', 'Passer', 'Überspringen', 'Pular', 'Пропустить', '跳过', 'スキップ', '건너뛰기', 'تخطي', 'छोड़ें', 'Atla');
  R('Baru', 'New', 'Nueva', 'Nouvelle', 'Neu', 'Nova', 'Новая', '新局', '新規', '새 게임', 'جديدة', 'नया', 'Yeni');
  R('Tinjau', 'Review', 'Revisar', 'Revoir', 'Prüfen', 'Revisar', 'Разбор', '复盘', '検討', '복기', 'مراجعة', 'समीक्षा', 'İncele');
  R('Ekspor', 'Export', 'Exportar', 'Exporter', 'Exportieren', 'Exportar', 'Экспорт', '导出', 'エクスポート', '내보내기', 'تصدير', 'निर्यात', 'Dışa aktar');
  R('Lawan minta membatalkan langkah (takeback)', 'Opponent asks to take back a move', 'El rival pide retroceder una jugada', 'L\'adversaire demande une reprise', 'Gegner bittet um Zugrücknahme', 'O oponente pede para voltar o lance', 'Соперник просит вернуть ход', '对手请求悔棋', '相手が待ったを求めています', '상대가 무르기를 요청했습니다', 'الخصم يطلب التراجع عن نقلة', 'प्रतिद्वंद्वी चाल वापस लेना चाहता है', 'Rakip hamleyi geri almak istiyor');
  R('Terima', 'Accept', 'Aceptar', 'Accepter', 'Annehmen', 'Aceitar', 'Принять', '接受', '承諾', '수락', 'قبول', 'स्वीकारें', 'Kabul');
  R('Tolak', 'Decline', 'Rechazar', 'Refuser', 'Ablehnen', 'Recusar', 'Отклонить', '拒绝', '拒否', '거절', 'رفض', 'अस्वीकारें', 'Reddet');
  R('Lawan menawarkan remis', 'Opponent offers a draw', 'El rival ofrece tablas', 'L\'adversaire propose nulle', 'Gegner bietet Remis an', 'O oponente oferece empate', 'Соперник предлагает ничью', '对手提议和棋', '相手が引き分けを提案', '상대가 무승부를 제안했습니다', 'الخصم يعرض التعادل', 'प्रतिद्वंद्वी ड्रॉ का प्रस्ताव देता है', 'Rakip beraberlik öneriyor');
  R('Suara', 'Sound', 'Sonido', 'Son', 'Ton', 'Som', 'Звук', '声音', 'サウンド', '소리', 'الصوت', 'ध्वनि', 'Ses');
  R('Pengaturan', 'Settings', 'Ajustes', 'Paramètres', 'Einstellungen', 'Configurações', 'Настройки', '设置', '設定', '설정', 'الإعدادات', 'सेटिंग्स', 'Ayarlar');
  R('Tempel PGN atau FEN di sini…', 'Paste PGN or FEN here…', 'Pega PGN o FEN aquí…', 'Collez un PGN ou FEN ici…', 'PGN oder FEN hier einfügen…', 'Cole PGN ou FEN aqui…', 'Вставьте PGN или FEN…', '在此粘贴PGN或FEN…', 'PGNまたはFENを貼り付け…', 'PGN 또는 FEN 붙여넣기…', 'الصق PGN أو FEN هنا…', 'PGN या FEN यहाँ चिपकाएँ…', 'PGN veya FEN yapıştır…');
  R('Nama pemain', 'Player name', 'Nombre del jugador', 'Nom du joueur', 'Spielername', 'Nome do jogador', 'Имя игрока', '玩家名称', 'プレイヤー名', '플레이어 이름', 'اسم اللاعب', 'खिलाड़ी का नाम', 'Oyuncu adı');
  R('Nama server (opsional)', 'Server name (optional)', 'Nombre del servidor (opcional)', 'Nom du serveur (facultatif)', 'Servername (optional)', 'Nome do servidor (opcional)', 'Название сервера (необязательно)', '房间名称（可选）', 'サーバー名（任意）', '서버 이름 (선택)', 'اسم الخادم (اختياري)', 'सर्वर नाम (वैकल्पिक)', 'Sunucu adı (isteğe bağlı)');
  R('Kode server', 'Server code', 'Código del servidor', 'Code du serveur', 'Servercode', 'Código do servidor', 'Код сервера', '房间代码', 'サーバーコード', '서버 코드', 'رمز الخادم', 'सर्वर कोड', 'Sunucu kodu');
  R('Tulis pesan…', 'Write a message…', 'Escribe un mensaje…', 'Écrire un message…', 'Nachricht schreiben…', 'Escreva uma mensagem…', 'Написать сообщение…', '输入消息…', 'メッセージを入力…', '메시지 입력…', 'اكتب رسالة…', 'संदेश लिखें…', 'Mesaj yaz…');
  R('Kirim', 'Send', 'Enviar', 'Envoyer', 'Senden', 'Enviar', 'Отправить', '发送', '送信', '보내기', 'إرسال', 'भेजें', 'Gönder');
  R('Papan catur', 'Chessboard', 'Tablero', 'Échiquier', 'Schachbrett', 'Tabuleiro', 'Шахматная доска', '棋盘', 'チェス盤', '체스판', 'رقعة الشطرنج', 'शतरंज बोर्ड', 'Satranç tahtası');
  R('Hapus semua', 'Delete all', 'Borrar todo', 'Tout supprimer', 'Alle löschen', 'Apagar tudo', 'Удалить все', '全部删除', 'すべて削除', '모두 삭제', 'حذف الكل', 'सभी हटाएं', 'Tümünü sil');

  /* ---- dialog, pengaturan, hasil ---- */
  R('Pengaturan', 'Settings', 'Ajustes', 'Paramètres', 'Einstellungen', 'Configurações', 'Настройки', '设置', '設定', '설정', 'الإعدادات', 'सेटिंग्स', 'Ayarlar');
  R('Bahasa', 'Language', 'Idioma', 'Langue', 'Sprache', 'Idioma', 'Язык', '语言', '言語', '언어', 'اللغة', 'भाषा', 'Dil');
  R('Volume', 'Volume', 'Volumen', 'Volume', 'Lautstärke', 'Volume', 'Громкость', '音量', '音量', '볼륨', 'مستوى الصوت', 'वॉल्यूम', 'Ses düzeyi');
  R('Animasi', 'Animations', 'Animaciones', 'Animations', 'Animationen', 'Animações', 'Анимация', '动画', 'アニメーション', '애니메이션', 'الرسوم المتحركة', 'एनिमेशन', 'Animasyonlar');
  R('Tampilkan langkah legal', 'Show legal moves', 'Mostrar jugadas legales', 'Afficher les coups légaux', 'Legale Züge zeigen', 'Mostrar lances legais', 'Показывать ходы', '显示合法走法', '合法手を表示', '가능한 수 표시', 'إظهار النقلات القانونية', 'वैध चालें दिखाएं', 'Yasal hamleleri göster');
  R('Koordinat papan', 'Board coordinates', 'Coordenadas del tablero', 'Coordonnées', 'Brettkoordinaten', 'Coordenadas do tabuleiro', 'Координаты доски', '棋盘坐标', '座標表示', '보드 좌표', 'إحداثيات الرقعة', 'बोर्ड निर्देशांक', 'Tahta koordinatları');
  R('Promosi otomatis ke Ratu', 'Auto-promote to Queen', 'Coronar siempre a dama', 'Promotion auto en dame', 'Automatisch zur Dame umwandeln', 'Promover sempre a rainha', 'Автопревращение в ферзя', '自动升后', '自動でクイーン成り', '자동 퀸 승급', 'ترقية تلقائية إلى وزير', 'स्वतः रानी में प्रोन्नति', 'Otomatik vezir terfisi');
  R('Premove (langkah di muka)', 'Premove', 'Premovimiento', 'Pré-coup', 'Premove', 'Premove', 'Премув', '预走', 'プレムーブ', '프리무브', 'نقلة مسبقة', 'प्रीमूव', 'Ön hamle');
  R('Papan berputar otomatis (lokal)', 'Auto-flip board (local)', 'Girar tablero auto (local)', 'Rotation auto (local)', 'Brett automatisch drehen (lokal)', 'Girar tabuleiro auto (local)', 'Автоповорот доски (локально)', '自动翻转棋盘（本地）', '盤面自動反転（ローカル）', '보드 자동 회전 (로컬)', 'تدوير الرقعة تلقائياً (محلي)', 'बोर्ड स्वतः घुमाएं (स्थानीय)', 'Tahtayı otomatik çevir (yerel)');
  R('Notasi figurin (♘f3)', 'Figurine notation (♘f3)', 'Notación figurada (♘f3)', 'Notation figurine (♘f3)', 'Figurennotation (♘f3)', 'Notação figurada (♘f3)', 'Фигурная нотация (♘f3)', '棋子符号记谱（♘f3）', '駒記号表記（♘f3）', '기물 기호 표기 (♘f3)', 'ترميز الرموز (♘f3)', 'मोहरा संकेतन (♘f3)', 'Figürlü notasyon (♘f3)');
  R('Mode terang (tampilan)', 'Light mode', 'Modo claro', 'Mode clair', 'Heller Modus', 'Modo claro', 'Светлая тема', '浅色模式', 'ライトモード', '라이트 모드', 'الوضع الفاتح', 'लाइट मोड', 'Açık mod');
  R('Sorot langkah terakhir', 'Highlight last move', 'Resaltar última jugada', 'Surligner le dernier coup', 'Letzten Zug hervorheben', 'Destacar último lance', 'Подсвечивать последний ход', '高亮上一步', '直前の手を強調', '마지막 수 강조', 'إبراز آخر نقلة', 'अंतिम चाल हाइलाइट करें', 'Son hamleyi vurgula');
  R('Getar saat melangkah (HP)', 'Vibrate on move (phone)', 'Vibrar al mover (móvil)', 'Vibrer au coup (mobile)', 'Vibration beim Zug (Handy)', 'Vibrar ao mover (celular)', 'Вибрация при ходе', '走子时震动（手机）', '指す時に振動（スマホ）', '착수 시 진동 (휴대폰)', 'اهتزاز عند النقل (الهاتف)', 'चाल पर कंपन (फ़ोन)', 'Hamlede titreşim (telefon)');
  R('Mode buta (sembunyikan bidak)', 'Blindfold mode (hide pieces)', 'Modo a ciegas (ocultar piezas)', 'Mode aveugle (cacher les pièces)', 'Blindmodus (Figuren verbergen)', 'Modo às cegas (ocultar peças)', 'Игра вслепую (скрыть фигуры)', '盲棋模式（隐藏棋子）', 'ブラインドモード（駒を隠す）', '블라인드 모드 (기물 숨김)', 'وضع معصوب العينين (إخفاء القطع)', 'ब्लाइंडफोल्ड मोड (मोहरे छिपाएं)', 'Kör mod (taşları gizle)');
  R('Ukuran papan', 'Board size', 'Tamaño del tablero', 'Taille de l\'échiquier', 'Brettgröße', 'Tamanho do tabuleiro', 'Размер доски', '棋盘大小', '盤の大きさ', '보드 크기', 'حجم الرقعة', 'बोर्ड का आकार', 'Tahta boyutu');
  R('Kecil', 'Small', 'Pequeño', 'Petit', 'Klein', 'Pequeno', 'Малый', '小', '小', '작게', 'صغير', 'छोटा', 'Küçük');
  R('Sedang', 'Medium', 'Medio', 'Moyen', 'Mittel', 'Médio', 'Средний', '中', '中', '보통', 'متوسط', 'मध्यम', 'Orta');
  R('Semua', 'All', 'Todos', 'Tous', 'Alle', 'Todos', 'Все', '全部', 'すべて', '전체', 'الكل', 'सभी', 'Tümü');
  R('Menengah', 'Intermediate', 'Intermedio', 'Intermédiaire', 'Mittel', 'Intermediário', 'Средний', '中级', '中級', '중급', 'متوسط', 'मध्यम', 'Orta');
  R('Lanjut', 'Advanced', 'Avanzado', 'Avancé', 'Fortgeschritten', 'Avançado', 'Продвинутый', '高级', '上級', '고급', 'متقدم', 'उन्नत', 'İleri');
  R('Toko Skin', 'Skin Store', 'Tienda de skins', 'Boutique de skins', 'Skin-Shop', 'Loja de skins', 'Магазин скинов', '皮肤商店', 'スキンショップ', '스킨 상점', 'متجر الأشكال', 'स्किन स्टोर', 'Skin Mağazası');
  R('Bidak', 'Pieces', 'Piezas', 'Pièces', 'Figuren', 'Peças', 'Фигуры', '棋子', '駒', '기물', 'القطع', 'मोहरे', 'Taşlar');
  R('Papan', 'Boards', 'Tableros', 'Échiquiers', 'Bretter', 'Tabuleiros', 'Доски', '棋盘', '盤', '판', 'الرقعات', 'बोर्ड', 'Tahtalar');
  R('Efek', 'Effects', 'Efectos', 'Effets', 'Effekte', 'Efeitos', 'Эффекты', '特效', 'エフェクト', '효과', 'المؤثرات', 'प्रभाव', 'Efektler');
  R('Bingkai', 'Frames', 'Marcos', 'Cadres', 'Rahmen', 'Molduras', 'Рамки', '边框', 'フレーム', '프레임', 'الإطارات', 'फ्रेम', 'Çerçeveler');
  R('Kembali', 'Back', 'Atrás', 'Retour', 'Zurück', 'Voltar', 'Назад', '返回', '戻る', '뒤로', 'رجوع', 'वापस', 'Geri');
  R('Foto papan dengan kamera', 'Photograph a board with the camera', 'Fotografiar un tablero con la cámara', 'Photographier un échiquier', 'Brett mit der Kamera fotografieren', 'Fotografar um tabuleiro com a câmera', 'Сфотографировать доску', '用相机拍摄棋盘', 'カメラで盤を撮影', '카메라로 체스판 촬영', 'تصوير الرقعة بالكاميرا', 'कैमरे से बोर्ड की फोटो', 'Tahtayı kamerayla çek');
  R('Tukar ChessPoint dengan bidak, papan & efek', 'Spend ChessPoint on pieces, boards & effects', 'Gasta ChessPoint en piezas, tableros y efectos', 'Dépensez des ChessPoint en pièces, échiquiers et effets', 'ChessPoint für Figuren, Bretter & Effekte ausgeben', 'Gaste ChessPoint em peças, tabuleiros e efeitos', 'Тратьте ChessPoint на фигуры, доски и эффекты', '用 ChessPoint 兑换棋子、棋盘和特效', 'ChessPointで駒・盤・エフェクトを入手', 'ChessPoint로 기물·판·효과 구매', 'أنفق ChessPoint على القطع والرقعات والمؤثرات', 'ChessPoint से मोहरे, बोर्ड और प्रभाव', 'ChessPoint ile taş, tahta ve efekt al');
  R('Besar', 'Large', 'Grande', 'Grand', 'Groß', 'Grande', 'Большой', '大', '大', '크게', 'كبير', 'बड़ा', 'Büyük');
  R('Tema papan', 'Board theme', 'Tema del tablero', 'Thème de l\'échiquier', 'Brettdesign', 'Tema do tabuleiro', 'Тема доски', '棋盘主题', '盤のテーマ', '보드 테마', 'سمة الرقعة', 'बोर्ड थीम', 'Tahta teması');
  R('Gaya bidak', 'Piece style', 'Estilo de piezas', 'Style des pièces', 'Figurenstil', 'Estilo das peças', 'Стиль фигур', '棋子样式', '駒のスタイル', '기물 스타일', 'نمط القطع', 'मोहरों की शैली', 'Taş stili');
  R('Klasik', 'Classic', 'Clásico', 'Classique', 'Klassisch', 'Clássico', 'Классика', '经典', 'クラシック', '클래식', 'كلاسيكي', 'क्लासिक', 'Klasik');
  R('Datar', 'Flat', 'Plano', 'Plat', 'Flach', 'Plano', 'Плоский', '扁平', 'フラット', '플랫', 'مسطح', 'फ्लैट', 'Düz');
  R('Kontras', 'Contrast', 'Contraste', 'Contraste', 'Kontrast', 'Contraste', 'Контраст', '高对比', 'コントラスト', '고대비', 'تباين', 'कंट्रास्ट', 'Kontrast');
  R('Neon', 'Neon', 'Neón', 'Néon', 'Neon', 'Neon', 'Неон', '霓虹', 'ネオン', '네온', 'نيون', 'नियॉन', 'Neon');
  R('Kayu', 'Wood', 'Madera', 'Bois', 'Holz', 'Madeira', 'Дерево', '木纹', '木目', '우드', 'خشب', 'लकड़ी', 'Ahşap');
  R('Selesai', 'Done', 'Hecho', 'Terminé', 'Fertig', 'Concluído', 'Готово', '完成', '完了', '완료', 'تم', 'हो गया', 'Bitti');
  R('Pintasan', 'Shortcuts', 'Atajos', 'Raccourcis', 'Tastenkürzel', 'Atalhos', 'Горячие клавиши', '快捷键', 'ショートカット', '단축키', 'اختصارات', 'शॉर्टकट', 'Kısayollar');
  R('Pintasan keyboard', 'Keyboard shortcuts', 'Atajos de teclado', 'Raccourcis clavier', 'Tastenkürzel', 'Atalhos de teclado', 'Горячие клавиши', '键盘快捷键', 'キーボードショートカット', '키보드 단축키', 'اختصارات لوحة المفاتيح', 'कीबोर्ड शॉर्टकट', 'Klavye kısayolları');
  R('Tutup', 'Close', 'Cerrar', 'Fermer', 'Schließen', 'Fechar', 'Закрыть', '关闭', '閉じる', '닫기', 'إغلاق', 'बंद करें', 'Kapat');
  R('Kamu menang!', 'You win!', '¡Ganaste!', 'Vous avez gagné !', 'Du hast gewonnen!', 'Você venceu!', 'Вы победили!', '你赢了！', 'あなたの勝ち！', '승리했습니다!', 'لقد فزت!', 'आप जीत गए!', 'Kazandın!');
  R('Kamu kalah', 'You lost', 'Perdiste', 'Vous avez perdu', 'Du hast verloren', 'Você perdeu', 'Вы проиграли', '你输了', 'あなたの負け', '패배했습니다', 'لقد خسرت', 'आप हार गए', 'Kaybettin');
  R('Putih menang!', 'White wins!', '¡Ganan las blancas!', 'Les Blancs gagnent !', 'Weiß gewinnt!', 'Brancas vencem!', 'Белые победили!', '白方获胜！', '白の勝ち！', '백 승리!', 'فاز الأبيض!', 'सफ़ेद जीता!', 'Beyaz kazandı!');
  R('Hitam menang!', 'Black wins!', '¡Ganan las negras!', 'Les Noirs gagnent !', 'Schwarz gewinnt!', 'Pretas vencem!', 'Чёрные победили!', '黑方获胜！', '黒の勝ち！', '흑 승리!', 'فاز الأسود!', 'काला जीता!', 'Siyah kazandı!');
  R('Remis', 'Draw', 'Tablas', 'Nulle', 'Remis', 'Empate', 'Ничья', '和棋', '引き分け', '무승부', 'تعادل', 'ड्रॉ', 'Beraberlik');
  R('Skakmat', 'Checkmate', 'Jaque mate', 'Échec et mat', 'Schachmatt', 'Xeque-mate', 'Мат', '将杀', 'チェックメイト', '체크메이트', 'كش مات', 'शह-मात', 'Şah mat');
  R('Stalemate', 'Stalemate', 'Ahogado', 'Pat', 'Patt', 'Afogamento', 'Пат', '逼和', 'ステイルメイト', '스테일메이트', 'جمود', 'स्टेलमेट', 'Pat');
  R('Menyerah', 'Resignation', 'Rendición', 'Abandon', 'Aufgabe', 'Desistência', 'Сдача', '认输', '投了', '기권', 'استسلام', 'हार', 'Terk');
  R('Waktu habis', 'Time out', 'Tiempo agotado', 'Temps écoulé', 'Zeit abgelaufen', 'Tempo esgotado', 'Время вышло', '超时', '時間切れ', '시간 초과', 'انتهى الوقت', 'समय समाप्त', 'Süre doldu');
  R('Material tidak cukup', 'Insufficient material', 'Material insuficiente', 'Matériel insuffisant', 'Ungenügendes Material', 'Material insuficiente', 'Недостаточно материала', '子力不足', '駒不足', '기물 부족', 'مادة غير كافية', 'अपर्याप्त मोहरे', 'Yetersiz materyal');
  R('Aturan 50 langkah', '50-move rule', 'Regla de 50 jugadas', 'Règle des 50 coups', '50-Züge-Regel', 'Regra dos 50 lances', 'Правило 50 ходов', '五十回合规则', '50手ルール', '50수 규칙', 'قاعدة الخمسين نقلة', '50-चाल नियम', '50 hamle kuralı');
  R('Pengulangan posisi 3x', 'Threefold repetition', 'Triple repetición', 'Triple répétition', 'Dreifache Wiederholung', 'Tripla repetição', 'Троекратное повторение', '三次重复', '3回同形', '3회 반복', 'تكرار ثلاثي', 'तीन बार पुनरावृत्ति', 'Üç tekrar');
  R('Remis disepakati', 'Draw agreed', 'Tablas acordadas', 'Nulle acceptée', 'Remis vereinbart', 'Empate acordado', 'Ничья по соглашению', '协议和棋', '合意の引き分け', '합의 무승부', 'تعادل بالاتفاق', 'सहमति से ड्रॉ', 'Anlaşmalı beraberlik');
  R('Permainan selesai', 'Game over', 'Partida terminada', 'Partie terminée', 'Partie beendet', 'Fim de jogo', 'Игра окончена', '对局结束', '対局終了', '게임 종료', 'انتهت اللعبة', 'खेल समाप्त', 'Oyun bitti');
  R('Main lagi', 'Play again', 'Jugar otra vez', 'Rejouer', 'Nochmal spielen', 'Jogar de novo', 'Сыграть ещё', '再来一局', 'もう一度', '다시 하기', 'العب مجدداً', 'फिर खेलें', 'Tekrar oyna');
  R('Rematch', 'Rematch', 'Revancha', 'Revanche', 'Revanche', 'Revanche', 'Реванш', '再战', 'リマッチ', '재대결', 'إعادة المباراة', 'पुनर्मैच', 'Rövanş');
  R('Tinjau game', 'Review game', 'Revisar partida', 'Revoir la partie', 'Partie prüfen', 'Revisar partida', 'Разобрать партию', '复盘对局', '対局を検討', '대국 복기', 'مراجعة اللعبة', 'खेल की समीक्षा', 'Oyunu incele');
  R('Lihat papan', 'View board', 'Ver tablero', 'Voir l\'échiquier', 'Brett ansehen', 'Ver tabuleiro', 'Смотреть доску', '查看棋盘', '盤面を見る', '보드 보기', 'عرض الرقعة', 'बोर्ड देखें', 'Tahtayı gör');
  R('Menu utama', 'Main menu', 'Menú principal', 'Menu principal', 'Hauptmenü', 'Menu principal', 'Главное меню', '主菜单', 'メインメニュー', '메인 메뉴', 'القائمة الرئيسية', 'मुख्य मेनू', 'Ana menü');
  R('Keluar dari game?', 'Leave the game?', '¿Salir de la partida?', 'Quitter la partie ?', 'Partie verlassen?', 'Sair do jogo?', 'Выйти из игры?', '离开对局？', '対局を離れますか？', '게임을 나갈까요?', 'مغادرة اللعبة؟', 'खेल छोड़ें?', 'Oyundan çıkılsın mı?');
  R('Keluar saat bermain dihitung menyerah.', 'Leaving mid-game counts as resigning.', 'Salir durante la partida cuenta como rendirse.', 'Quitter en cours de partie vaut abandon.', 'Verlassen zählt als Aufgabe.', 'Sair durante o jogo conta como desistência.', 'Выход во время игры = поражение.', '中途离开视为认输。', '途中退出は投了扱いです。', '도중에 나가면 기권 처리됩니다.', 'المغادرة أثناء اللعب تُعد استسلاماً.', 'खेल के बीच में छोड़ना हार माना जाएगा।', 'Oyun sırasında çıkmak terk sayılır.');
  R('Ya, keluar', 'Yes, leave', 'Sí, salir', 'Oui, quitter', 'Ja, verlassen', 'Sim, sair', 'Да, выйти', '是，离开', 'はい、退出', '예, 나가기', 'نعم، مغادرة', 'हाँ, छोड़ें', 'Evet, çık');
  R('Lanjut main', 'Keep playing', 'Seguir jugando', 'Continuer', 'Weiterspielen', 'Continuar jogando', 'Продолжить', '继续下棋', '続ける', '계속하기', 'تابع اللعب', 'खेलना जारी रखें', 'Devam et');
  R('Ekspor game', 'Export game', 'Exportar partida', 'Exporter la partie', 'Partie exportieren', 'Exportar partida', 'Экспорт партии', '导出对局', '対局をエクスポート', '대국 내보내기', 'تصدير اللعبة', 'खेल निर्यात करें', 'Oyunu dışa aktar');
  R('Salin PGN', 'Copy PGN', 'Copiar PGN', 'Copier le PGN', 'PGN kopieren', 'Copiar PGN', 'Копировать PGN', '复制PGN', 'PGNをコピー', 'PGN 복사', 'نسخ PGN', 'PGN कॉपी करें', 'PGN kopyala');
  R('Salin FEN', 'Copy FEN', 'Copiar FEN', 'Copier le FEN', 'FEN kopieren', 'Copiar FEN', 'Копировать FEN', '复制FEN', 'FENをコピー', 'FEN 복사', 'نسخ FEN', 'FEN कॉपी करें', 'FEN kopyala');
  R('Unduh .pgn', 'Download .pgn', 'Descargar .pgn', 'Télécharger .pgn', '.pgn herunterladen', 'Baixar .pgn', 'Скачать .pgn', '下载.pgn', '.pgnをダウンロード', '.pgn 다운로드', 'تنزيل .pgn', '.pgn डाउनलोड', '.pgn indir');
  R('PGN disalin', 'PGN copied', 'PGN copiado', 'PGN copié', 'PGN kopiert', 'PGN copiado', 'PGN скопирован', 'PGN已复制', 'PGNをコピーしました', 'PGN 복사됨', 'تم نسخ PGN', 'PGN कॉपी हुआ', 'PGN kopyalandı');
  R('FEN disalin', 'FEN copied', 'FEN copiado', 'FEN copié', 'FEN kopiert', 'FEN copiado', 'FEN скопирован', 'FEN已复制', 'FENをコピーしました', 'FEN 복사됨', 'تم نسخ FEN', 'FEN कॉपी हुआ', 'FEN kopyalandı');
  R('Gagal menyalin', 'Copy failed', 'No se pudo copiar', 'Échec de la copie', 'Kopieren fehlgeschlagen', 'Falha ao copiar', 'Не удалось скопировать', '复制失败', 'コピーに失敗', '복사 실패', 'فشل النسخ', 'कॉपी विफल', 'Kopyalanamadı');
  R('Ya, menyerah', 'Yes, resign', 'Sí, rendirse', 'Oui, abandonner', 'Ja, aufgeben', 'Sim, desistir', 'Да, сдаться', '是，认输', 'はい、投了', '예, 기권', 'نعم، استسلام', 'हाँ, हार मानें', 'Evet, terk et');
  R('Setuju remis', 'Agree to a draw', 'Aceptar tablas', 'Accepter la nulle', 'Remis zustimmen', 'Aceitar empate', 'Согласиться на ничью', '同意和棋', '引き分けに同意', '무승부 동의', 'الموافقة على التعادل', 'ड्रॉ पर सहमत', 'Beraberliği kabul et');
  R('Tawaran remis dikirim', 'Draw offer sent', 'Oferta de tablas enviada', 'Nulle proposée', 'Remisangebot gesendet', 'Empate oferecido', 'Предложение ничьи отправлено', '已发出和棋提议', '引き分けを提案しました', '무승부 제안 보냄', 'تم إرسال عرض التعادل', 'ड्रॉ प्रस्ताव भेजा', 'Beraberlik teklifi gönderildi');
  R('Komputer menolak remis', 'Computer declined the draw', 'El ordenador rechazó las tablas', 'L\'ordinateur refuse la nulle', 'Computer lehnt Remis ab', 'O computador recusou o empate', 'Компьютер отклонил ничью', '电脑拒绝和棋', 'コンピューターは引き分けを拒否', '컴퓨터가 무승부를 거절했습니다', 'رفض الحاسوب التعادل', 'कंप्यूटर ने ड्रॉ अस्वीकार किया', 'Bilgisayar beraberliği reddetti');
  R('Mulai game baru?', 'Start a new game?', '¿Empezar partida nueva?', 'Nouvelle partie ?', 'Neue Partie starten?', 'Começar novo jogo?', 'Начать новую игру?', '开始新对局？', '新しい対局を始めますか？', '새 게임을 시작할까요?', 'بدء لعبة جديدة؟', 'नया खेल शुरू करें?', 'Yeni oyun başlatılsın mı?');
  R('Promosi bidak', 'Promote pawn', 'Coronación', 'Promotion', 'Umwandlung', 'Promoção', 'Превращение пешки', '兵升变', 'プロモーション', '프로모션', 'ترقية البيدق', 'प्यादे की प्रोन्नति', 'Piyon terfisi');
  R('Puzzle selesai!', 'Puzzle solved!', '¡Problema resuelto!', 'Problème résolu !', 'Aufgabe gelöst!', 'Problema resolvido!', 'Задача решена!', '谜题完成！', 'パズル完了！', '퍼즐 완료!', 'تم حل اللغز!', 'पहेली हल!', 'Bulmaca çözüldü!');
  R('Bukan langkah terbaik — coba lagi', 'Not the best move — try again', 'No es la mejor jugada — inténtalo de nuevo', 'Pas le meilleur coup — réessayez', 'Nicht der beste Zug — nochmal versuchen', 'Não é o melhor lance — tente de novo', 'Не лучший ход — попробуйте ещё', '不是最佳着法，再试一次', 'ベストではありません。もう一度', '최선의 수가 아닙니다. 다시 시도', 'ليست أفضل نقلة — حاول مجدداً', 'सबसे अच्छी चाल नहीं — फिर प्रयास करें', 'En iyi hamle değil — tekrar dene');
  R('Puzzle berikutnya', 'Next puzzle', 'Siguiente problema', 'Problème suivant', 'Nächste Aufgabe', 'Próximo problema', 'Следующая задача', '下一题', '次のパズル', '다음 퍼즐', 'اللغز التالي', 'अगली पहेली', 'Sonraki bulmaca');
  R('Lanjutkan puzzle berikutnya', 'Continue with next puzzle', 'Continuar con el siguiente', 'Continuer avec le suivant', 'Weiter zur nächsten Aufgabe', 'Continuar com o próximo', 'К следующей задаче', '继续下一题', '次のパズルへ', '다음 퍼즐 계속', 'تابع اللغز التالي', 'अगली पहेली जारी रखें', 'Sonraki bulmacaya devam');
  R('Puzzle Rush · 3 menit, 3 nyawa', 'Puzzle Rush · 3 minutes, 3 lives', 'Puzzle Rush · 3 minutos, 3 vidas', 'Puzzle Rush · 3 minutes, 3 vies', 'Puzzle Rush · 3 Minuten, 3 Leben', 'Puzzle Rush · 3 minutos, 3 vidas', 'Puzzle Rush · 3 минуты, 3 жизни', '谜题冲刺 · 3分钟3条命', 'パズルラッシュ · 3分・3ミス', '퍼즐 러시 · 3분, 목숨 3개', 'سباق الألغاز · 3 دقائق، 3 فرص', 'पज़ल रश · 3 मिनट, 3 जीवन', 'Bulmaca Rush · 3 dk, 3 can');
  R('Rating puzzle', 'Puzzle rating', 'Rating de problemas', 'Classement problèmes', 'Aufgabenwertung', 'Rating de problemas', 'Рейтинг задач', '谜题评分', 'パズルレート', '퍼즐 레이팅', 'تصنيف الألغاز', 'पहेली रेटिंग', 'Bulmaca puanı');
  R('Rekor Rush', 'Rush record', 'Récord Rush', 'Record Rush', 'Rush-Rekord', 'Recorde Rush', 'Рекорд Rush', '冲刺纪录', 'ラッシュ記録', '러시 기록', 'رقم السباق', 'रश रिकॉर्ड', 'Rush rekoru');
  R('Menu puzzle', 'Puzzle menu', 'Menú de problemas', 'Menu des problèmes', 'Aufgabenmenü', 'Menu de problemas', 'Меню задач', '谜题菜单', 'パズルメニュー', '퍼즐 메뉴', 'قائمة الألغاز', 'पहेली मेनू', 'Bulmaca menüsü');
  R('Coba di papan', 'Try on the board', 'Probar en el tablero', 'Essayer sur l\'échiquier', 'Auf dem Brett probieren', 'Testar no tabuleiro', 'Попробовать на доске', '在棋盘上试试', '盤上で試す', '보드에서 해보기', 'جرّب على الرقعة', 'बोर्ड पर आज़माएँ', 'Tahtada dene');
  R('Pelajaran berikutnya', 'Next lesson', 'Siguiente lección', 'Leçon suivante', 'Nächste Lektion', 'Próxima lição', 'Следующий урок', '下一课', '次のレッスン', '다음 강좌', 'الدرس التالي', 'अगला पाठ', 'Sonraki ders');
  R('Lihat di papan', 'View on board', 'Ver en el tablero', 'Voir sur l\'échiquier', 'Auf dem Brett zeigen', 'Ver no tabuleiro', 'Показать на доске', '在棋盘上查看', '盤上で見る', '보드에서 보기', 'عرض على الرقعة', 'बोर्ड पर देखें', 'Tahtada göster');
  R('Main dari posisi ini vs komputer', 'Play from here vs computer', 'Jugar desde aquí vs ordenador', 'Jouer d\'ici contre l\'ordinateur', 'Von hier gegen Computer spielen', 'Jogar daqui vs computador', 'Играть отсюда с компьютером', '从此局面对战电脑', 'この局面からコンピューターと対戦', '이 포지션에서 컴퓨터와 대국', 'العب من هنا ضد الحاسوب', 'यहाँ से कंप्यूटर के विरुद्ध खेलें', 'Buradan bilgisayara karşı oyna');
  R('Pelajari', 'Study', 'Estudiar', 'Étudier', 'Lernen', 'Estudar', 'Изучить', '学习', '学ぶ', '공부', 'ادرس', 'अध्ययन', 'Çalış');
  R('Buka', 'Open', 'Abrir', 'Ouvrir', 'Öffnen', 'Abrir', 'Открыть', '打开', '開く', '열기', 'فتح', 'खोलें', 'Aç');
  R('Latih', 'Practice', 'Practicar', 'S\'entraîner', 'Üben', 'Treinar', 'Тренироваться', '练习', '練習', '연습', 'تدرّب', 'अभ्यास', 'Alıştırma');
  R('Reset statistik', 'Reset statistics', 'Reiniciar estadísticas', 'Réinitialiser les statistiques', 'Statistik zurücksetzen', 'Redefinir estatísticas', 'Сбросить статистику', '重置统计', '統計をリセット', '통계 초기화', 'إعادة ضبط الإحصائيات', 'आँकड़े रीसेट करें', 'İstatistikleri sıfırla');
  R('Ya, reset', 'Yes, reset', 'Sí, reiniciar', 'Oui, réinitialiser', 'Ja, zurücksetzen', 'Sim, redefinir', 'Да, сбросить', '是，重置', 'はい、リセット', '예, 초기화', 'نعم، إعادة الضبط', 'हाँ, रीसेट', 'Evet, sıfırla');
  R('Riwayat rating', 'Rating history', 'Historial de rating', 'Historique du classement', 'Wertungsverlauf', 'Histórico de rating', 'История рейтинга', '评分历史', 'レーティング履歴', '레이팅 기록', 'سجل التصنيف', 'रेटिंग इतिहास', 'Puan geçmişi');
  R('Lainnya', 'More', 'Más', 'Plus', 'Weiteres', 'Mais', 'Прочее', '其他', 'その他', '기타', 'المزيد', 'अन्य', 'Diğer');
  R('Puzzle selesai', 'Puzzles solved', 'Problemas resueltos', 'Problèmes résolus', 'Gelöste Aufgaben', 'Problemas resolvidos', 'Решено задач', '已解谜题', '解いたパズル', '푼 퍼즐', 'ألغاز محلولة', 'हल की गई पहेलियाँ', 'Çözülen bulmacalar');
  R('Game lokal selesai', 'Local games played', 'Partidas locales', 'Parties locales', 'Lokale Partien', 'Jogos locais', 'Локальных партий', '本地对局数', 'ローカル対局数', '로컬 게임 수', 'ألعاب محلية', 'स्थानीय खेल', 'Yerel oyunlar');
  R('Menang', 'Wins', 'Victorias', 'Victoires', 'Siege', 'Vitórias', 'Победы', '胜', '勝ち', '승', 'فوز', 'जीत', 'Galibiyet');
  R('Kalah', 'Losses', 'Derrotas', 'Défaites', 'Niederlagen', 'Derrotas', 'Поражения', '负', '負け', '패', 'خسارة', 'हार', 'Mağlubiyet');
  R('Online', 'Online', 'En línea', 'En ligne', 'Online', 'Online', 'Онлайн', '在线', 'オンライン', '온라인', 'عبر الإنترنت', 'ऑनलाइन', 'Çevrimiçi');
  R('Tinjauan game', 'Game review', 'Revisión de la partida', 'Revue de la partie', 'Partieanalyse', 'Revisão da partida', 'Разбор партии', '对局复盘', '対局検討', '대국 복기', 'مراجعة اللعبة', 'खेल समीक्षा', 'Oyun incelemesi');
  R('Menganalisis game…', 'Analyzing game…', 'Analizando partida…', 'Analyse de la partie…', 'Analysiere Partie…', 'Analisando partida…', 'Анализ партии…', '正在分析对局…', '対局を分析中…', '대국 분석 중…', 'جارٍ تحليل اللعبة…', 'खेल का विश्लेषण…', 'Oyun analiz ediliyor…');
  R('Komputer memeriksa setiap langkah.', 'The engine is checking every move.', 'El motor revisa cada jugada.', 'Le moteur vérifie chaque coup.', 'Die Engine prüft jeden Zug.', 'O motor verifica cada lance.', 'Движок проверяет каждый ход.', '引擎正在检查每一步。', 'エンジンが全ての手を確認中。', '엔진이 모든 수를 확인 중입니다.', 'المحرك يفحص كل نقلة.', 'इंजन हर चाल जाँच रहा है।', 'Motor her hamleyi kontrol ediyor.');
  R('Terbaik', 'Best', 'Mejor', 'Meilleur', 'Beste', 'Melhor', 'Лучший', '最佳', '最善', '최선', 'الأفضل', 'सर्वश्रेष्ठ', 'En iyi');
  R('Bagus', 'Good', 'Buena', 'Bon', 'Gut', 'Bom', 'Хороший', '好棋', '好手', '좋음', 'جيد', 'अच्छा', 'İyi');
  R('Kurang akurat', 'Inaccuracy', 'Imprecisión', 'Imprécision', 'Ungenauigkeit', 'Imprecisão', 'Неточность', '不准确', '不正確', '부정확', 'عدم دقة', 'अशुद्धि', 'Yanlışlık');
  R('Kesalahan', 'Mistake', 'Error', 'Erreur', 'Fehler', 'Erro', 'Ошибка', '失误', 'ミス', '실수', 'خطأ', 'गलती', 'Hata');
  R('Blunder', 'Blunder', 'Error grave', 'Gaffe', 'Patzer', 'Erro grave', 'Зевок', '严重失误', '大悪手', '블런더', 'خطأ فادح', 'भारी भूल', 'Büyük hata');
  R('Lihat di papan', 'View on board', 'Ver en el tablero', 'Voir sur l\'échiquier', 'Auf dem Brett zeigen', 'Ver no tabuleiro', 'Показать на доске', '在棋盘上查看', '盤上で見る', '보드에서 보기', 'عرض على الرقعة', 'बोर्ड पर देखें', 'Tahtada göster');
  R('Tidak ada kesalahan besar. Permainan bersih!', 'No major mistakes. Clean game!', 'Sin errores graves. ¡Partida limpia!', 'Aucune grosse erreur. Partie propre !', 'Keine groben Fehler. Saubere Partie!', 'Sem erros graves. Partida limpa!', 'Грубых ошибок нет. Чистая партия!', '没有大错误，很干净的一局！', '大きなミスなし。きれいな対局！', '큰 실수가 없습니다. 깔끔한 게임!', 'لا أخطاء كبيرة. لعبة نظيفة!', 'कोई बड़ी गलती नहीं। साफ़ खेल!', 'Büyük hata yok. Temiz oyun!');
  R('Belum ada game tersimpan. Game yang selesai otomatis masuk ke sini.', 'No saved games yet. Finished games appear here automatically.', 'Aún no hay partidas guardadas. Las terminadas aparecen aquí.', 'Aucune partie enregistrée. Les parties terminées apparaissent ici.', 'Noch keine Partien. Beendete Partien erscheinen hier.', 'Nenhum jogo salvo. Jogos concluídos aparecem aqui.', 'Пока нет партий. Завершённые появятся здесь.', '暂无存档。结束的对局会自动出现在这里。', 'まだ保存された対局はありません。終了した対局が自動で追加されます。', '저장된 게임이 없습니다. 끝난 게임이 자동으로 저장됩니다.', 'لا توجد ألعاب محفوظة بعد. تظهر المنتهية هنا تلقائياً.', 'अभी कोई सहेजा खेल नहीं। समाप्त खेल यहाँ अपने-आप आते हैं।', 'Henüz kayıtlı oyun yok. Biten oyunlar burada görünür.');
  R('Belum ada server terbuka. Buat server baru atau cari lawan otomatis!', 'No open servers yet. Create one or find an opponent automatically!', 'No hay servidores abiertos. ¡Crea uno o busca rival!', 'Aucun serveur ouvert. Créez-en un ou trouvez un adversaire !', 'Keine offenen Server. Erstelle einen oder suche automatisch!', 'Nenhum servidor aberto. Crie um ou busque oponente!', 'Нет открытых серверов. Создайте или найдите соперника!', '暂无开放房间，创建一个或自动匹配吧！', '開いているサーバーがありません。作成または自動マッチを！', '열린 서버가 없습니다. 만들거나 자동 매칭을 사용하세요!', 'لا خوادم مفتوحة. أنشئ واحداً أو ابحث عن خصم!', 'कोई खुला सर्वर नहीं। नया बनाएं या ऑटो खोजें!', 'Açık sunucu yok. Oluştur ya da otomatik rakip bul!');
  R('Tidak ada game publik yang sedang berlangsung.', 'No public games in progress.', 'No hay partidas públicas en curso.', 'Aucune partie publique en cours.', 'Keine öffentlichen Partien.', 'Nenhum jogo público em andamento.', 'Нет публичных партий.', '暂无公开对局。', '公開中の対局はありません。', '진행 중인 공개 게임이 없습니다.', 'لا توجد ألعاب عامة جارية.', 'कोई सार्वजनिक खेल नहीं चल रहा।', 'Süren herkese açık oyun yok.');
  R('Mencari lawan…', 'Searching for opponent…', 'Buscando rival…', 'Recherche d\'un adversaire…', 'Suche Gegner…', 'Procurando oponente…', 'Поиск соперника…', '正在匹配对手…', '対戦相手を検索中…', '상대 찾는 중…', 'جارٍ البحث عن خصم…', 'प्रतिद्वंद्वी खोज रहे हैं…', 'Rakip aranıyor…');
  R('Kamu akan dipasangkan otomatis dengan pemain lain.', 'You will be paired automatically with another player.', 'Serás emparejado automáticamente.', 'Vous serez jumelé automatiquement.', 'Du wirst automatisch zugeteilt.', 'Você será pareado automaticamente.', 'Вас автоматически сведут с игроком.', '将自动为你匹配其他玩家。', '自動で他のプレイヤーとマッチングされます。', '다른 플레이어와 자동으로 매칭됩니다.', 'سيتم إقرانك تلقائياً بلاعب آخر.', 'आपको अपने-आप दूसरे खिलाड़ी से जोड़ा जाएगा।', 'Otomatik olarak başka bir oyuncuyla eşleşeceksin.');
  R('Tidak bisa terhubung ke server.7mit. Periksa koneksi internet.', 'Cannot reach server.7mit. Check your internet connection.', 'No se puede conectar a server.7mit. Revisa tu conexión.', 'Connexion à server.7mit impossible. Vérifiez Internet.', 'server.7mit nicht erreichbar. Internet prüfen.', 'Não foi possível conectar ao server.7mit. Verifique a internet.', 'Нет связи с server.7mit. Проверьте интернет.', '无法连接server.7mit，请检查网络。', 'server.7mitに接続できません。ネット接続を確認してください。', 'server.7mit에 연결할 수 없습니다. 인터넷을 확인하세요.', 'تعذر الاتصال بـ server.7mit. تحقق من الإنترنت.', 'server.7mit से कनेक्ट नहीं हो सका। इंटरनेट जाँचें।', 'server.7mit\'e ulaşılamıyor. İnternetini kontrol et.');
  R('Takeback diterima', 'Takeback accepted', 'Retroceso aceptado', 'Reprise acceptée', 'Zugrücknahme akzeptiert', 'Volta de lance aceita', 'Возврат хода принят', '悔棋被接受', '待ったが承諾されました', '무르기 수락됨', 'تم قبول التراجع', 'चाल वापसी स्वीकार', 'Geri alma kabul edildi');
  R('Takeback ditolak', 'Takeback declined', 'Retroceso rechazado', 'Reprise refusée', 'Zugrücknahme abgelehnt', 'Volta de lance recusada', 'Возврат хода отклонён', '悔棋被拒绝', '待ったが拒否されました', '무르기 거절됨', 'تم رفض التراجع', 'चाल वापसी अस्वीकार', 'Geri alma reddedildi');
  R('Permintaan takeback dikirim', 'Takeback request sent', 'Solicitud de retroceso enviada', 'Demande de reprise envoyée', 'Anfrage gesendet', 'Pedido enviado', 'Запрос отправлен', '已发送悔棋请求', '待ったを依頼しました', '무르기 요청을 보냈습니다', 'تم إرسال طلب التراجع', 'चाल वापसी अनुरोध भेजा', 'Geri alma isteği gönderildi');
  R('Semoga beruntung', 'Good luck', 'Buena suerte', 'Bonne chance', 'Viel Glück', 'Boa sorte', 'Удачи', '祝你好运', '幸運を', '행운을 빕니다', 'حظاً موفقاً', 'शुभकामनाएँ', 'İyi şanslar');
  R('Permainan bagus', 'Good game', 'Buena partida', 'Belle partie', 'Gutes Spiel', 'Bom jogo', 'Хорошая игра', '打得好', 'いい勝負でした', '좋은 게임', 'لعبة جيدة', 'अच्छा खेल', 'İyi oyundu');
  R('Terima kasih', 'Thank you', 'Gracias', 'Merci', 'Danke', 'Obrigado', 'Спасибо', '谢谢', 'ありがとう', '감사합니다', 'شكراً', 'धन्यवाद', 'Teşekkürler');
  R('Langkah bagus!', 'Nice move!', '¡Buena jugada!', 'Beau coup !', 'Guter Zug!', 'Bom lance!', 'Хороший ход!', '好棋！', 'いい手！', '좋은 수!', 'نقلة جميلة!', 'बढ़िया चाल!', 'Güzel hamle!');
  R('Ayo cepat', 'Hurry up', 'Date prisa', 'Dépêche-toi', 'Beeil dich', 'Vamos rápido', 'Поторопитесь', '快点', '急いで', '서둘러요', 'أسرع', 'जल्दी करें', 'Acele et');
  R('Belum ada pesan', 'No messages yet', 'Aún no hay mensajes', 'Pas encore de messages', 'Noch keine Nachrichten', 'Ainda sem mensagens', 'Сообщений пока нет', '暂无消息', 'メッセージはまだありません', '메시지가 없습니다', 'لا رسائل بعد', 'अभी कोई संदेश नहीं', 'Henüz mesaj yok');
  R('Waktu kustom', 'Custom time', 'Tiempo personalizado', 'Temps personnalisé', 'Eigene Zeit', 'Tempo personalizado', 'Своё время', '自定义用时', 'カスタム時間', '사용자 지정 시간', 'وقت مخصص', 'कस्टम समय', 'Özel süre');
  R('Menit per pemain', 'Minutes per player', 'Minutos por jugador', 'Minutes par joueur', 'Minuten pro Spieler', 'Minutos por jogador', 'Минут на игрока', '每人分钟数', 'プレイヤーごとの分', '플레이어당 분', 'دقائق لكل لاعب', 'प्रति खिलाड़ी मिनट', 'Oyuncu başına dakika');
  R('Tambahan per langkah (detik)', 'Increment per move (seconds)', 'Incremento por jugada (segundos)', 'Incrément par coup (secondes)', 'Zuschlag pro Zug (Sekunden)', 'Acréscimo por lance (segundos)', 'Добавка за ход (сек)', '每步加秒', '1手ごとの加算（秒）', '수당 추가 시간 (초)', 'زيادة لكل نقلة (ثوانٍ)', 'प्रति चाल वृद्धि (सेकंड)', 'Hamle başına artış (sn)');
  R('Pakai', 'Apply', 'Aplicar', 'Appliquer', 'Übernehmen', 'Aplicar', 'Применить', '应用', '適用', '적용', 'تطبيق', 'लागू करें', 'Uygula');
  R('Handikap · Lawan Komputer', 'Handicap · Vs Computer', 'Hándicap · Contra el ordenador', 'Handicap · Contre l\'ordinateur', 'Vorgabe · Gegen Computer', 'Handicap · Contra o computador', 'Фора · Против компьютера', '让子 · 对战电脑', 'ハンデ · コンピューター対戦', '핸디캡 · 컴퓨터 대전', 'إعاقة · ضد الحاسوب', 'हैंडीकैप · कंप्यूटर के विरुद्ध', 'Handikap · Bilgisayara karşı');
  R('Analisis', 'Analysis', 'Análisis', 'Analyse', 'Analyse', 'Análise', 'Анализ', '分析', '分析', '분석', 'تحليل', 'विश्लेषण', 'Analiz');
  R('Tidak ada', 'None', 'Ninguno', 'Aucun', 'Keine', 'Nenhum', 'Нет', '无', 'なし', '없음', 'لا شيء', 'कोई नहीं', 'Yok');
  R('Ke awal / akhir game', 'To start / end of game', 'Al inicio / final', 'Début / fin de partie', 'Zum Anfang / Ende', 'Início / fim do jogo', 'В начало / конец', '到开局/终局', '最初/最後へ', '처음/끝으로', 'إلى البداية / النهاية', 'शुरुआत / अंत तक', 'Başa / sona');
  R('Putar papan', 'Flip board', 'Girar tablero', 'Retourner l\'échiquier', 'Brett drehen', 'Girar tabuleiro', 'Перевернуть доску', '翻转棋盘', '盤を反転', '보드 뒤집기', 'تدوير الرقعة', 'बोर्ड पलटें', 'Tahtayı çevir');
  R('Suara on/off', 'Sound on/off', 'Sonido on/off', 'Son on/off', 'Ton an/aus', 'Som ligado/desligado', 'Звук вкл/выкл', '声音开/关', 'サウンド オン/オフ', '소리 켜기/끄기', 'تشغيل/إيقاف الصوت', 'ध्वनि चालू/बंद', 'Ses aç/kapat');
  R('Petunjuk langkah', 'Move hint', 'Pista de jugada', 'Indice de coup', 'Zugtipp', 'Dica de lance', 'Подсказка хода', '走法提示', '手のヒント', '수 힌트', 'تلميح النقلة', 'चाल संकेत', 'Hamle ipucu');
  R('Bar evaluasi (analisis)', 'Evaluation bar (analysis)', 'Barra de evaluación', 'Barre d\'évaluation', 'Bewertungsbalken', 'Barra de avaliação', 'Шкала оценки', '评估条', '評価バー', '평가 막대', 'شريط التقييم', 'मूल्यांकन बार', 'Değerlendirme çubuğu');
  R('Klik kanan', 'Right-click', 'Clic derecho', 'Clic droit', 'Rechtsklick', 'Clique direito', 'Правый клик', '右键', '右クリック', '우클릭', 'نقر يمين', 'राइट-क्लिक', 'Sağ tık');
  R('Tinjau langkah', 'Browse moves', 'Revisar jugadas', 'Parcourir les coups', 'Züge durchblättern', 'Navegar pelos lances', 'Просмотр ходов', '浏览着法', '手を見返す', '수 둘러보기', 'تصفح النقلات', 'चालें देखें', 'Hamlelere göz at');

  /* ---------- API ---------- */
  let lang = 'id', li = -1;
  const lookup = k => { const r = D[k]; if (!r) return null; return r[li] || r[0] || null; };
  function tStr(s) { if (lang === 'id' || !s) return s; const m = s.match(/^(\s*)([\s\S]*?)(\s*)$/); const t = lookup(m[2]); return t ? m[1] + t + m[3] : s; }
  function tText(n) {
    const v = n.nodeValue; if (!v || !v.trim()) return;
    let r = n._i;
    if (!r || v !== r.out) { const m = v.match(/^(\s*)([\s\S]*?)(\s*)$/); r = n._i = { pre: m[1], k: m[2], post: m[3], out: v }; }
    const tr = lang === 'id' ? r.k : (lookup(r.k) || r.k), out = r.pre + tr + r.post;
    if (out !== v) n.nodeValue = out; r.out = out;
  }
  const ATTRS = ['placeholder', 'aria-label', 'title'];
  function tAttrs(e) {
    for (const a of ATTRS) {
      if (!e.hasAttribute || !e.hasAttribute(a)) continue;
      const v = e.getAttribute(a), st = e._ia || (e._ia = {}); let r = st[a];
      if (!r || v !== r.out) r = st[a] = { k: v, out: v };
      const out = lang === 'id' ? r.k : (lookup(r.k) || r.k);
      if (out !== v) e.setAttribute(a, out); r.out = out;
    }
  }
  function walk(node) {
    if (node.nodeType === 3) return tText(node);
    if (node.nodeType !== 1) return;
    const tag = node.tagName; if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'TEXTAREA') return;
    tAttrs(node);
    for (let c = node.firstChild; c; c = c.nextSibling) walk(c);
  }
  let obs = null;
  function start() {
    if (obs || !root.MutationObserver) return;
    obs = new MutationObserver(ms => {
      if (lang === 'id') return;
      for (const m of ms) {
        if (m.type === 'childList') m.addedNodes.forEach(walk);
        else if (m.type === 'characterData') tText(m.target);
        else if (m.type === 'attributes') tAttrs(m.target);
      }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  function setLang(l) {
    if (!LANGS.some(x => x[0] === l)) l = 'id';
    lang = l; li = ORDER.indexOf(l);
    try { localStorage.setItem('chess7_lang', l); } catch (e) { }
    document.documentElement.lang = l; document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
    start(); walk(document.body);
    document.title = lang === 'id' ? 'Catur 7MIT' : (lookup('Catur 7MIT') || 'Chess 7MIT');
    root.dispatchEvent && root.dispatchEvent(new Event('langchange'));
  }
  function detect() {
    let l = null; try { l = localStorage.getItem('chess7_lang'); } catch (e) { }
    if (!l) { const n = (navigator.language || 'id').slice(0, 2).toLowerCase(); l = LANGS.some(x => x[0] === n) ? n : 'en'; if (n === 'ms') l = 'id'; }
    return l;
  }
  root.I18n = { LANGS, get lang() { return lang; }, setLang, detect, t: tStr, has: k => !!D[k], dict: D, _order: ORDER };
})(typeof window !== 'undefined' ? window : globalThis);
