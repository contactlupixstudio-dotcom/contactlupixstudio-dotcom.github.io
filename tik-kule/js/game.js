(() => {
  // Güvenli kayıt: tarayıcı depolamayı engellerse (gizli sekme, gömülü görünüm) oyun çökmesin,
  // ilerleme o oturum boyunca bellekte tutulsun.
  const LS = (() => {
    try {
      const s = window.localStorage;
      s.getItem('tikkule_cfg');
      return s;
    } catch (e) {
      const m = new Map();
      return {
        getItem: (k) => (m.has(k) ? m.get(k) : null),
        setItem: (k, v) => m.set(k, String(v)),
        removeItem: (k) => m.delete(k),
      };
    }
  })();
  const cv = document.getElementById('c'),
    sb = document.getElementById('snd'),
    root = document.documentElement;
  let ctx = cv.getContext('2d');
  const W = 360,
    FL = 50,
    MAXL = 500;
  let BH = 28,
    lAt = -9,
    shk = 0,
    rg = [];
  let H = 640,
    theme = {},
    st = 'ready',
    blocks = [],
    cur = {},
    debris = [],
    pops = [],
    n = 1,
    score = 0,
    best = 0,
    combo = 0,
    cam = 0,
    t = 0,
    overAt = 0,
    sound = true,
    ac = null,
    lvl = 1,
    total = 0,
    base = 200,
    bannerAt = -9,
    sh = 0,
    hb = 200;
  try {
    best = +LS.getItem('tikkule_best') || 0;
    lvl = Math.min(MAXL, Math.max(1, +LS.getItem('tikkule_lvl') || 1));
  } catch (e) {}
  let gold = 0,
    own = {},
    eq = {
      shape: 'auto',
      color: 'auto',
      theme: 'auto',
      mascot: 'auto',
      hat: 'auto',
      trail: 'auto',
      ground: 'auto',
      conf: 'auto',
    },
    mus = true,
    mt = 0,
    mi = 0,
    stk = {},
    shield = 1,
    slowN = 0,
    parts = [],
    mAt = -9,
    star = null,
    bird = null,
    bt = 3,
    duo = null,
    SP = null,
    delC = null,
    rain = [],
    rwAt = -9,
    outf = [null, null, null],
    tryB = null,
    hm = true,
    pz = false,
    capAt = -9,
    capTx = '',
    fcn = 0,
    mapK = -1,
    gt = 4,
    gdu = 0,
    gustOn = false;
  let PL = [{ id: 'p1', n: 'Oyuncu 1', a: '🐻' }],
    pid = 'p1',
    mx = 1,
    tro = 0,
    stt = { w: 0, p: 0, f: 0, g: 0, sp: 0 };
  let CFG = {
      vib: 1,
      say: 1,
      rem: 20,
      dif: 1,
      lite: 0,
      ob: 0,
      cb: 0,
      big: 0,
      lang: 'tr',
      mv: 75,
      sv: 100,
    },
    playMs = 0,
    ballOn = false;
  try {
    Object.assign(CFG, JSON.parse(LS.getItem('tikkule_cfg') || '{}'));
  } catch (e) {}
  // Geliştirici paneli kaldırıldı: eski sürümden kalan PIN ve ölümsüz mod ayarlarını temizle.
  delete CFG.dg;
  delete CFG.dpin;
  const vb = (m) => {
    try {
      CFG.vib && navigator.vibrate && navigator.vibrate(m);
    } catch (e) {}
  };
  const LN = (a, b) => (CFG.lang === 'en' ? b : a),
    dn = (x) => (CFG.lang === 'en' ? String(x).replace(/^Oyuncu\b/, 'Player') : x);
  const esc = (x) =>
    String(x).replace(
      /[&<>"]/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
    );
  const TRP = [
      [/(\d+)\. bölüm için (\d+)\. bölümü bitir\./g, 'Finish level $2 to unlock level $1.'],
      [/Toplam (\d+) kat çık/g, 'Climb $1 floors in total'],
      [/(\d+) kat çık/g, 'Climb $1 floors'],
      [/(\d+) mükemmel atış yap/g, 'Make $1 perfect shots'],
      [/(\d+) mükemmel atış/g, '$1 perfect shots'],
      [/(\d+) bölüm bitir/g, (m, a) => (a === '1' ? 'Finish 1 level' : 'Finish ' + a + ' levels')],
      [/(\d+)\. bölümü bitir/g, 'Finish level $1'],
      [/(\d+) kupaya ulaş/g, 'Reach $1 trophies'],
      [/(\d+) altına ulaş/g, 'Reach $1 gold'],
      [/(\d+) çıkartma topla/g, 'Collect $1 stickers'],
      [/(\d+) yıldız topla/g, 'Collect $1 stars'],
      [/(\d+) oyun oyna/g, 'Play $1 games'],
      [/Sayfa (\d+) · (\d+)\. bölüm/g, 'Page $1 · Level $2'],
      [/(\d+)\. kat/g, 'floor $1'],
      [/(\d+) çark hakkı/g, '$1 spins'],
      [/\((\d+) hak\)/g, '($1 left)'],
      [/(\d+) dk(?![\w])/g, '$1 min'],
    ],
    TRD = [
      ['Kuleci', 'Builder'],
      ['Kalkan', 'Shield'],
      ['Sürpriz', 'Surprise'],
      ['Rozetler', 'Badges'],
      [
        'Her yeni krallığa girince hikâyenin yeni bir sayfası açılır.',
        'A new page of the story unlocks every time you enter a new kingdom.',
      ],
      ['Müzik sesi', 'Music volume'],
      ['Efekt sesi', 'Effects volume'],
      ['Duraklatıldı', 'Paused'],
      ['Duraklat', 'Pause'],
      ['Devam', 'Continue'],
      ['Baştan başla', 'Restart level'],
      ['Ana sayfa', 'Home'],
      ['Oyna', 'Play'],
      ['Harita', 'Map'],
      ['Ayarlar', 'Settings'],
      ['Bugünün Fırsatı', "Today's Deal"],
      ['Setler', 'Sets'],
      ['Uzay Seti', 'Space Set'],
      ['Orman Seti', 'Forest Set'],
      ['Kış Seti', 'Winter Set'],
      ['Şeker Seti', 'Candy Set'],
      ['Dene', 'Try'],
      ['Sıradan', 'Common'],
      ['Nadir', 'Rare'],
      ['Destansı', 'Epic'],
      ['Efsanevi', 'Legendary'],
      ['Efektler', 'Effects'],
      ['Zeminler', 'Grounds'],
      ['Konfeti', 'Confetti'],
      ['Yıldız tozu', 'Stardust'],
      ['Kalpler', 'Hearts'],
      ['Kar taneleri', 'Snowflakes'],
      ['Ateş', 'Fire'],
      ['Gökkuşağı', 'Rainbow'],
      ['Çimen', 'Grass'],
      ['Kar', 'Snow'],
      ['Altın tuğla', 'Gold brick'],
      ['Bulut', 'Cloud'],
      ['Kalp yağmuru', 'Heart rain'],
      ['Yıldız yağmuru', 'Star rain'],
      ['Balon yağmuru', 'Balloon rain'],
      ['Çiçek yağmuru', 'Flower rain'],
      ['Kombinlerim', 'My Outfits'],
      ['Kombin', 'Outfit'],
      ['Kaydet', 'Save'],
      ['Giy', 'Wear'],
      ['Merhaba!', 'Hello!'],
      ['Adın ne?', 'What is your name?'],
      ['Adın', 'Your name'],
      ['Maskotunu seç:', 'Pick your mascot:'],
      ['Devam ›', 'Next ›'],
      ['Devam', 'Continue'],
      ['Bölüm Haritası', 'Level Map'],
      ['Bölüm Avcısı', 'Level Hunter'],
      ['Bölüm tamam!', 'Level complete!'],
      ['Bölümü baştan oyna: dokun', 'Tap to replay the level'],
      ['Bölüm ', 'Level '],
      ['Kazanılan Bölüm', 'Levels Won'],
      ['İlk bölümü bitir', 'Finish the first level'],
      ['500 bölüm, her bölümde 50 kat', '500 levels, 50 floors each'],
      ['10 bölüm geri', '10 levels back'],
      ['10 bölüm ileri', '10 levels forward'],
      ['Önceki bölüm', 'Previous level'],
      ['Sonraki bölüm', 'Next level'],
      ['🔒 Sonraki bölüm için bunu bitir', '🔒 Finish this level to unlock the next'],
      ['Dokun ve bloğu bırak', 'Tap to drop the block'],
      ['Neredeyse!', 'Almost!'],
      ['Skor: ', 'Score: '],
      ['Rekor: ', 'Best: '],
      ['Tebrikler!', 'Congratulations!'],
      ['500 bölümü bitirdin', 'You finished all 500 levels'],
      ['Baştan başlamak için dokun', 'Tap to start over'],
      ['Kalkan kurtardı!', 'Shield saved you!'],
      ['Mükemmel', 'Perfect'],
      ['Yavaş zaman', 'Slow time'],
      ['Kuş çarptı!', 'Bird hit!'],
      ['Boss ödülü', 'Boss reward'],
      ['Düelloyu bitir: dokun', 'End duel: tap'],
      ['Düelloyu bitir', 'End duel'],
      ['Devam: dokun', 'Continue: tap'],
      ['Berabere!', 'Draw!'],
      [' kazandı!', ' wins!'],
      [' bitirdi!', ' finished!'],
      ['Sıra: ', 'Turn: '],
      ['Tur puanları: ', 'Round scores: '],
      ['Tur ', 'Round '],
      ['Düello', 'Duel'],
      ['Yeni çıkartma ', 'New sticker '],
      ['Yeni lig: ', 'New league: '],
      ['Sonraki lig: ', 'Next league: '],
      [' Ligi', ' League'],
      ['Bronz Lig', 'Bronze League'],
      ['Platin Lig', 'Platinum League'],
      ['Çark hakkı!', 'Spin earned!'],
      ['çark hakkı', 'spin'],
      ['Maskotun evrim geçirdi!', 'Your mascot evolved!'],
      ['Çaylak', 'Rookie'],
      ['Bronz', 'Bronze'],
      ['Gümüş', 'Silver'],
      ['Altın', 'Gold'],
      ['Platin', 'Platinum'],
      ['Elmas', 'Diamond'],
      ['Şampiyon', 'Champion'],
      ['Efsane', 'Legend'],
      ['Yavru', 'Baby'],
      ['Genç', 'Teen'],
      ['Büyük Maskot', 'Big Mascot'],
      ['Büyük yazı', 'Large text'],
      ['Büyük', 'Grown'],
      ['Süper', 'Super'],
      ['Tek Renk', 'Solid Color'],
      ['Uzay Boşluğu', 'Outer Space'],
      ['Lav Çölü', 'Lava Desert'],
      ['Çöl Yolculuğu', 'Desert Journey'],
      ['Karlar Ülkesi', 'Land of Snow'],
      ['Şehir Yolculuğu', 'City Journey'],
      ['Pastel Ova', 'Pastel Plain'],
      ['Okyanus', 'Ocean'],
      ['Klasik', 'Classic'],
      ['Yuvarlak', 'Round'],
      ['Sekizgen', 'Octagon'],
      ['Çizgili', 'Striped'],
      ['Noktalı', 'Dotted'],
      ['Tuğla', 'Brick'],
      ['Kale', 'Castle'],
      ['Eğik', 'Slanted'],
      ['Çerçeve', 'Frame'],
      ['Tırtıklı', 'Jagged'],
      ['Pembe', 'Pink'],
      ['Zümrüt', 'Emerald'],
      ['Mor', 'Purple'],
      ['Kırmızı', 'Red'],
      ['RGB (renk değiştiren)', 'RGB (color-changing)'],
      ['Şeker', 'Candy'],
      ['Gece', 'Night'],
      ['Gün batımı', 'Sunset'],
      ['Orman', 'Forest'],
      ['Uzay', 'Space'],
      ['Silindir', 'Top hat'],
      ['Kep', 'Cap'],
      ['Fiyonk', 'Bow'],
      ['Gözlük', 'Sunglasses'],
      ['Mezuniyet', 'Graduation'],
      ['Taç', 'Crown'],
      ['Şekiller', 'Shapes'],
      ['Renkler', 'Colors'],
      ['Temalar', 'Themes'],
      ['Şapkalar', 'Hats'],
      ['Otomatik (bölüme göre)', 'Auto (by level)'],
      ['Otomatik maskot', 'Auto mascot'],
      ['Otomatik', 'Auto'],
      ['Varsayılan', 'Default'],
      ['Yok', 'None'],
      ['Sende ✓', 'Owned ✓'],
      ['Seçili ✓', 'Selected ✓'],
      ['Kullan', 'Use'],
      ['Alındı ✓', 'Claimed ✓'],
      ['Al ', 'Claim '],
      ['Seç', 'Select'],
      ['Mağaza ve envanter', 'Shop and inventory'],
      ['Mağaza', 'Shop'],
      ['Envanter', 'Inventory'],
      ['Albüm', 'Album'],
      [
        'Bir bölümü bitirince yeni çıkartma kazanırsın. Kazandığına dokununca maskotun olur.',
        'Finish a level to win a new sticker. Tap a sticker you own to make it your mascot.',
      ],
      ['Mola zamanı! Biraz dinlen 🌿', 'Break time! Rest a little 🌿'],
      ['Tamam', 'OK'],
      ['Ses efektlerini aç veya kapat', 'Toggle sound effects'],
      ['Müziği aç veya kapat', 'Toggle music'],
      ['Tık Kule oyunu', 'Tık Kule game'],
      [
        'Profiller bu telefonda saklanır (en fazla 6).',
        'Profiles are stored on this phone (max 6).',
      ],
      ['Profiller', 'Profiles'],
      ['Profil', 'Profile'],
      ['Yeni profil', 'New profile'],
      ['Emin misin? Sil', 'Sure? Delete'],
      ['Sıralama (bu telefondaki profiller)', 'Ranking (profiles on this phone)'],
      ['Sıralama', 'Ranking'],
      ['(sen)', '(you)'],
      ['Kupa', 'Trophies'],
      ['En Yüksek Puan', 'High Score'],
      ['Mükemmel Atış', 'Perfect Shots'],
      ['Toplam Kat', 'Total Floors'],
      ['Çıkartma', 'Stickers'],
      ['Yıldız', 'Stars'],
      ['Maskot', 'Mascot'],
      ['Her yeni ligde çark hakkı kazanırsın.', 'You earn a spin for every new league.'],
      ['Çevir', 'Spin'],
      ['Kazandın: ', 'You won: '],
      ['Çark', 'Wheel'],
      ['Balon Patlat', 'Pop the Balloons'],
      ['Balon', 'Balloons'],
      ['Başlat', 'Start'],
      ['Başla', 'Start'],
      [
        'Her bölümü bitirince 1 hak kazanırsın. 10 saniyede balonları patlat, her biri 10 altın!',
        'Finish a level to earn 1 try. Pop balloons for 10 seconds, 10 gold each!',
      ],
      ['Günlük Görevler', 'Daily Tasks'],
      ['Görevler her gün yenilenir.', 'Tasks refresh every day.'],
      ['Görevler', 'Tasks'],
      ['Özel gün hediyesi', 'Holiday gift'],
      ['Başarımlar', 'Achievements'],
      ['İlk Adım', 'First Step'],
      ['Gezgin', 'Traveler'],
      ['Keskin Nişancı', 'Sharpshooter'],
      ['Usta Nişancı', 'Master Marksman'],
      ['Kule Ustası', 'Tower Master'],
      ['Koleksiyoncu', 'Collector'],
      ['Zengin', 'Rich'],
      ['Azimli', 'Determined'],
      ['Yıldız Avcısı', 'Star Hunter'],
      ['Ayarlar', 'Settings'],
      ['Titreşim', 'Vibration'],
      ['Sesli anlatım', 'Voice narration'],
      ['Pil tasarrufu (sade görünüm)', 'Battery saver (simple look)'],
      ['Zorluk', 'Difficulty'],
      ['Kolay', 'Easy'],
      ['Zor', 'Hard'],
      ['Mola hatırlatma', 'Break reminder'],
      ['Renk körü modu', 'Color-blind mode'],
      ['Açık', 'On'],
      ['Kapalı', 'Off'],
      ['İlerleme Yedeği', 'Progress Backup'],
      [
        'Yedek kodu burada çıkar ya da buraya yapıştır',
        'The backup code appears here, or paste one here',
      ],
      ['Yedek kodu oluştur', 'Create backup code'],
      ['Kodu yükle', 'Load code'],
      [
        'Yüklemek bu telefondaki kayıtların üzerine yazar.',
        'Loading overwrites the data saved on this phone.',
      ],
      ['👋 Karşılamayı tekrar göster', '👋 Show the welcome again'],
      ['Bu kodu kopyalayıp güvenli bir yere kaydet.', 'Copy this code and keep it somewhere safe.'],
      ['Kod geçersiz.', 'Invalid code.'],
      ['Hikâye', 'Story'],
      ['Başlangıç', 'The Beginning'],
      ['Oku', 'Read'],
      [
        'Her 50 bölümü bitirince hikâyenin yeni bir sayfası açılır.',
        'A new page of the story unlocks every 50 levels.',
      ],
      ['İki kişilik mod', 'Two-player mode'],
      ['Kişiler', 'Profiles'],
      ['Harita', 'Map'],
      ['Kapat', 'Close'],
      ['Avatarı değiştir', 'Change avatar'],
      ['İsim', 'Name'],
      ['Oyuncu', 'Player'],
      ['Hadi başla!', "Let's go!"],
      ['Ana Sayfa', 'Home'],
      ['Günlük Ödül', 'Daily Reward'],
      ['Günlük', 'Daily'],
      ['Altın ve mağaza', 'Gold and shop'],
    ];
  let TRX = null;
  const TRC = new Map();
  function tr(x) {
    if (CFG.lang !== 'en' || typeof x !== 'string' || !/[A-Za-zÇĞİÖŞÜçğıöşü]/.test(x)) return x;
    let r = TRC.get(x);
    if (r !== undefined) return r;
    if (!TRX) {
      const m = new Map(TRD),
        ks = TRD.map((a) => a[0])
          .sort((a, b) => b.length - a.length)
          .map((k) => {
            const e = k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            return (
              (/\p{L}/u.test(k[0]) ? '(?<![\\p{L}\\p{N}])' : '') +
              e +
              (/\p{L}/u.test(k[k.length - 1]) ? '(?![\\p{L}\\p{N}])' : '')
            );
          });
      TRX = [new RegExp(ks.join('|'), 'gu'), m];
    }
    r = x;
    for (const a of TRP) r = r.replace(a[0], a[1]);
    r = r.replace(TRX[0], (q) => TRX[1].get(q) || q);
    if (TRC.size > 800) TRC.clear();
    TRC.set(x, r);
    return r;
  }
  const escT = (x) => {
    let q = String(x);
    if (CFG.lang !== 'en') return esc(q);
    if (/^Oyuncu( \d+)?$/.test(q)) return esc(q.replace('Oyuncu', 'Player'));
    const a = Array.from(q);
    if (a.length) q = a[0] + '\u200c' + a.slice(1).join('');
    return esc(q);
  };
  function trNode(n) {
    if (n.nodeType === 3) {
      const v = n.nodeValue,
        r = tr(v);
      if (r !== v) n.nodeValue = r;
      return;
    }
    if (n.nodeType !== 1) return;
    const g = n.tagName;
    if (g === 'SCRIPT' || g === 'STYLE') return;
    ['aria-label', 'placeholder'].forEach((k) => {
      const v = n.getAttribute(k);
      if (v) {
        const r = tr(v);
        if (r !== v) n.setAttribute(k, r);
      }
    });
    if (g !== 'TEXTAREA') n.childNodes.forEach(trNode);
  }
  function i18nStart() {
    if (CFG.lang !== 'en') return;
    document.documentElement.lang = 'en';
    trNode(document.body);
    new MutationObserver((ms) => {
      ms.forEach((m) => {
        if (m.type === 'childList') m.addedNodes.forEach(trNode);
        else if (m.type === 'characterData') trNode(m.target);
        else trNode(m.target);
      });
    }).observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['aria-label', 'placeholder'],
    });
  }

  try {
    const x = JSON.parse(LS.getItem('tikkule_pl') || 'null');
    if (x && x.l && x.l.length && x.l.some((q) => q.id === x.c)) {
      PL = x.l;
      pid = x.c;
    }
  } catch (e) {}
  const K = (k, id) => {
    id = id || pid;
    return 'tikkule_' + k + (id === 'p1' ? '' : '_' + id);
  };
  function rd(id) {
    try {
      return JSON.parse(LS.getItem(K('v2', id)) || '{}');
    } catch (e) {
      return {};
    }
  }
  function loadP() {
    const d = rd();
    gold = +d.g || 0;
    own = d.o || {};
    stk = d.k || {};
    eq = Object.assign(
      {
        shape: 'auto',
        color: 'auto',
        theme: 'auto',
        mascot: 'auto',
        hat: 'auto',
        trail: 'auto',
        ground: 'auto',
        conf: 'auto',
      },
      d.e || {},
    );
    outf = Array.isArray(d.f) ? d.f : [null, null, null];
    tryB = null;
    tro = +d.t || 0;
    stt = Object.assign({ w: 0, p: 0, f: 0, g: 0, sp: 0 }, d.s || {});
    try {
      best = +LS.getItem(K('best')) || 0;
      lvl = Math.min(MAXL, Math.max(1, +LS.getItem(K('lvl')) || 1));
    } catch (e) {}
    mx = Math.max(+d.m || 1, lvl);
    shield = 1;
    slowN = 0;
    dqDay();
  }
  // Günlük görevlerin başlangıç noktası: günün ilk açılışında ya da ilk hamlesinde kurulur,
  // böylece Görevler sekmesi açılmadan yapılan ilerleme de sayılır.
  function dqDay() {
    const d = new Date().toLocaleDateString('sv');
    if (!stt.dq || stt.dq.d !== d) stt.dq = { d: d, p: stt.p, f: stt.f, w: stt.w, c: 0 };
    return stt.dq;
  }
  loadP();
  const css = (v) => getComputedStyle(root).getPropertyValue(v).trim();
  function readTheme() {
    theme = {
      b1: css('--bg1'),
      b2: css('--bg2'),
      ink: css('--ink'),
      soft: css('--soft'),
      l: parseInt(css('--l')) || 65,
    };
  }
  function resize() {
    const r = cv.getBoundingClientRect(),
      d = window.devicePixelRatio || 1,
      s = r.width / W;
    cv.width = Math.round(r.width * d);
    cv.height = Math.round(r.height * d);
    H = r.height / s;
    ctx.setTransform(d * s, 0, 0, d * s, 0, 0);
  }
  const gy = () => H - 70;
  const MECH = [
    'none',
    'pulse',
    'gust',
    'ice',
    'gifts',
    'ramp',
    'blink',
    'zig',
    'wide',
    'wave',
    'all',
  ];
  const mech = () => (duo || lvl % 10 === 0 ? 'none' : MECH[envI()]);
  const mI = () => Math.min(1, (((lvl - 1) % 25) + 1) / 6) * (kingOf(lvl) >= 10 ? 1.3 : 1);
  function mm() {
    const M = mech();
    if (M === 'none' || M === 'gifts' || M === 'blink') return 1;
    const I = mI();
    let f = 1;
    if (M === 'pulse') f = 1 + 0.2 * I * Math.sin(t * 2);
    else if (M === 'wave') f = 1 + 0.3 * I * Math.sin(t * 1.2);
    if (M === 'gust' || M === 'all') f *= gustOn ? 1 + 0.7 * I : 1;
    if (M === 'ice' || M === 'all') {
      const e = Math.max(0, Math.min(cur.x, W - cur.w - cur.x));
      f *= 1 - 0.45 * I * (1 - Math.min(1, e / 70));
    }
    if (M === 'ramp') f *= 1 + n * 0.012 * I;
    if (M === 'zig') f *= n % 2 ? 1 + 0.25 * I : 1 - 0.15 * I;
    if (M === 'wide') f *= 1.1;
    return f;
  }
  const pw = () => (lvl <= 5 ? 8 : mech() === 'wide' ? 9 : 5);
  const ease1 = () => (lvl > 5 || duo ? 1 : 0.7 + 0.06 * (lvl - 1));
  const sp = () =>
    Math.min(120 + Math.min(lvl, 100) * 1.5 + n * 2.5, 470) *
    (slowN > 0 ? 0.6 : 1) *
    [0.75, 1, 1.25][CFG.dif] *
    (lvl % 10 === 0 ? 1 + 0.55 * Math.sin(t * 3) : 1) *
    mm() *
    ease1();
  function gustTick(dt) {
    const M = mech();
    if (!(M === 'gust' || M === 'all') || st !== 'play') {
      gustOn = false;
      return;
    }
    if (gustOn) {
      gdu -= dt;
      if (gdu <= 0) {
        gustOn = false;
        gt = 3 + Math.random() * 3;
      }
    } else {
      gt -= dt;
      if (gt <= 0) {
        gustOn = true;
        gdu = 0.7;
        vb(30);
        sweep(300, 900, 0.6, 'sawtooth', 0.04);
      }
    }
  }
  function sweep(f1, f2, d, type, v) {
    if (!sound || !CFG.sv) return;
    try {
      const a = A(),
        o = a.createOscillator(),
        g = a.createGain(),
        k = a.currentTime;
      o.type = type || 'sine';
      o.frequency.setValueAtTime(f1, k);
      o.frequency.exponentialRampToValueAtTime(f2, k + d);
      g.gain.setValueAtTime((v || 0.1) * 2.4, k);
      g.gain.exponentialRampToValueAtTime(0.0001, k + d);
      o.connect(g);
      g.connect(sgn);
      o.start();
      o.stop(k + d);
    } catch (e) {}
  }
  const MTIP = {
    pulse: [
      '🍃 Esinti var! Blok hızı yavaş yavaş değişir',
      '🍃 A breeze! The block speed changes gently',
    ],
    gust: [
      '💨 Rüzgâr esiyor! 💨 görünce blok hızlanır',
      '💨 Wind! The block speeds up when you see 💨',
    ],
    ice: [
      '🧊 Buz! Kenarlarda yavaşlar, ortada hızlanır',
      '🧊 Ice! Slow at the edges, fast in the middle',
    ],
    gifts: ['🎁 Bu diyarda daha çok yıldız çıkar!', '🎁 More stars appear in this land!'],
    ramp: ['🔥 Sıcak! Yükseldikçe blok hızlanır', '🔥 Hot! The block speeds up as you climb'],
    blink: ['🌋 Kıvılcımlar! Blok bazen sönükleşir', '🌋 Sparks! The block fades sometimes'],
    zig: ['🚕 Trafik! Bir hızlı bir yavaş', '🚕 Traffic! Fast, then slow'],
    wide: [
      '🪐 Yerçekimi az! Mükemmel aralığı geniş ama hızlı',
      '🪐 Low gravity! Wider perfect zone but faster',
    ],
    wave: ['🌊 Dalgalar! Hız dalga gibi değişir', '🌊 Waves! The speed rises and falls'],
    all: ['🦉 Son sınav: rüzgâr ve buz bir arada!', '🦉 Final test: wind and ice together!'],
  };
  function save() {
    try {
      LS.setItem(K('best'), String(best));
      LS.setItem(K('lvl'), String(lvl));
      LS.setItem(
        K('v2'),
        JSON.stringify({
          g: gold,
          o: own,
          e: tryB ? Object.assign({}, eq, { [tryB.k]: tryB.prev }) : eq,
          k: stk,
          t: tro,
          s: stt,
          m: mx,
          f: outf,
        }),
      );
    } catch (e) {}
  }
  function svPL() {
    try {
      LS.setItem('tikkule_pl', JSON.stringify({ l: PL, c: pid }));
    } catch (e) {}
  }
  function beep(f, d, type, v) {
    if (!sound || !CFG.sv) return;
    try {
      const a = A(),
        o = a.createOscillator(),
        g = a.createGain(),
        k = a.currentTime;
      o.type = type || 'sine';
      o.frequency.value = f;
      g.gain.setValueAtTime((v || 0.12) * 2.4, k);
      g.gain.exponentialRampToValueAtTime(0.0001, k + d);
      o.connect(g);
      g.connect(sgn);
      o.start();
      o.stop(k + d);
    } catch (e) {}
  }
  const tick = () => beep(740, 0.04, 'triangle', 0.05);
  function spawn() {
    const top = blocks[blocks.length - 1],
      w = top.w,
      left = n % 2 === 0;
    cur = { x: left ? 0 : W - w, w: w, dir: left ? 1 : -1 };
    if (!star || star.n !== n) {
      star = null;
      if (!duo && lvl % 10 !== 0 && n > 3 && Math.random() < (mech() === 'gifts' ? 0.5 : 0.22))
        star = { n: n, x: top.x + top.w * (0.15 + 0.7 * Math.random()) };
    }
  }
  function setLevel() {
    BH = [28, 24, 32, 26, 30][(lvl - 1 + Math.floor((lvl - 1) / 10)) % 5];
    base = Math.max(100, Math.round(200 - (lvl - 1) * 0.8));
    sh = (lvl - 1) % 10;
    hb = (200 + lvl * 37) % 360;
  }
  function nextLevel() {
    const lp = score - total;
    total = score;
    if (score > best) best = score;
    if (lvl >= MAXL) {
      stt.win = 1;
      celebrate();
      st = 'won';
      overAt = t;
      beep(880, 0.5, 'triangle');
      save();
      storyShow('w');
      return;
    }
    const fst = lvl >= mx,
      boss = lvl % 10 === 0,
      sb = stg();
    let tg = 0,
      nl = 0,
      bs = 0,
      ev = 0;
    stt.w++;
    stt.bl = (stt.bl || 0) + 1;
    if (fst) {
      tg = 10 + Math.min(10, Math.floor(lp / 15));
      const o = Math.floor(tro / 100);
      tro += tg;
      nl = Math.floor(tro / 100) - o;
      if (nl > 0) {
        stt.sp += nl;
        gold += 100 * Math.floor(tro / 100);
      }
      if (boss) {
        gold += 300;
        bs = 1;
      }
      if (stg() > sb) ev = 1;
    }
    const sy = fst && lvl % 25 === 0 ? lvl / 25 : 0;
    lvl++;
    mx = Math.max(mx, lvl);
    bannerAt = t;
    setCap();
    shield = Math.min(3, shield + 1);
    const si = (lvl - 2) % STK.length;
    let ns = '';
    if (!stk[si]) {
      stk[si] = 1;
      ns = STK[si];
    }
    save();
    vb([40, 60, 40, 60, 120]);
    beep(660, 0.2, 'triangle');
    setTimeout(() => beep(880, 0.15, 'triangle'), 130);
    setTimeout(() => beep(1100, 0.2, 'triangle'), 260);
    reset();
    celebrate();
    rwAt = t;
    mAt = t;
    if (ns) pops.push({ s: 'Yeni çıkartma ' + ns, t: t, o: 0 });
    if (tg) pops.push({ s: '+' + tg + ' 🏆', t: t, o: 56 });
    if (nl > 0) {
      const li = lgi(tro);
      pops.push({ s: 'Yeni lig: ' + LG[li] + ' ' + LGI[li], t: t, o: 84 });
      pops.push({ s: '🎡 Çark hakkı!', t: t, o: 112 });
    }
    if (bs) pops.push({ s: '🐦 Boss ödülü +300 🪙', t: t, o: 140 });
    if (ev) pops.push({ s: 'Maskotun evrim geçirdi! ✨ ' + EV[stg()], t: t, o: 168 });
    say('Bölüm tamam!');
    if (sy) {
      st = 'ready';
      storyShow(sy);
    }
  }
  function reset() {
    gt = 3;
    gdu = 0;
    gustOn = false;
    lockUi();
    parts = [];
    star = null;
    bird = null;
    bt = 3;
    setLevel();
    blocks = [{ x: (W - base) / 2, w: base }];
    n = 1;
    score = total;
    combo = 0;
    cam = 0;
    debris = [];
    pops = [];
    spawn();
  }
  function end() {
    shk = 16;
    st = 'over';
    overAt = t;
    stt.g++;
    beep(260, 0.35, 'sine', 0.1);
    sweep(300, 60, 0.7, 'sawtooth', 0.05);
    vb([80, 40, 120]);
    {
      const k = Math.min(3, blocks.length - 1);
      for (let i = 0; i < k; i++) {
        const b = blocks.pop();
        debris.push({
          x: b.x,
          w: b.w,
          y: gy() - (blocks.length + 1) * BH + cam,
          vx: (Math.random() - 0.5) * 160,
          vy: -60 - Math.random() * 80,
          i: blocks.length,
        });
      }
    }
    if (duo) duoEnd(0);
    save();
  }
  function drop() {
    dqDay();
    const top = blocks[blocks.length - 1],
      y = gy() - (n + 1) * BH + cam;
    const l = Math.max(cur.x, top.x),
      r = Math.min(cur.x + cur.w, top.x + top.w),
      ov = r - l;
    if (ov <= 0) {
      debris.push({ x: cur.x, w: cur.w, y: y, vx: cur.dir * 40, vy: 0, i: n });
      if (shield > 0) {
        shield--;
        pops.push({ s: 'Kalkan kurtardı! 🛡️', t: t });
        beep(520, 0.2, 'triangle');
        spawn();
        return;
      }
      end();
      return;
    }
    let nx, nw;
    if (Math.abs(cur.x - top.x) <= pw()) {
      combo++;
      nx = top.x;
      nw = top.w;
      if (combo >= 3 && nw < base) {
        nw = Math.min(nw + 8, base);
        nx = Math.max(0, Math.min(W - nw, nx - 4));
      }
      score += 2;
      pops.push({ s: combo > 1 ? 'Mükemmel x' + combo : 'Mükemmel!', t: t });
      beep(480 + combo * 70, 0.14, 'triangle');
      mAt = t;
      stt.p++;
      burst(nx + nw / 2, y);
      rg.push({ x: nx + nw / 2, y: y - cam + BH / 2, t: t });
      if (combo % 5 === 0) {
        slowN = 4;
        pops.push({ s: 'Yavaş zaman 🐢', t: t, o: 28 });
      }
      vb(combo >= 3 ? [20, 40, 20] : 25);
      beep(980 + combo * 40, 0.1, 'sine', 0.06);
    } else {
      combo = 0;
      nx = l;
      nw = ov;
      const left = cur.x < top.x;
      debris.push({
        x: left ? cur.x : top.x + top.w,
        w: cur.w - ov,
        y: y,
        vx: (left ? -1 : 1) * 40,
        vy: 0,
        i: n,
      });
      score++;
      beep(300, 0.1, 'sine');
      vb(10);
    }
    if (star && star.n === n) {
      if (star.x >= nx && star.x <= nx + nw) {
        gold += 25;
        stt.sr = (stt.sr || 0) + 1;
        pops.push({ s: '⭐ +25 🪙', t: t, o: 30 });
        beep(1000, 0.12, 'triangle');
        vb([15, 30, 15]);
        if (stt.sr % 3 === 0) giveSt();
      }
      star = null;
    }
    blocks.push({ x: nx, w: nw });
    lAt = t;
    beep(110, 0.12, 'sine', 0.2);
    trailBurst(nx + nw / 2, y);
    shk = Math.max(shk, combo ? 4 : 1.5);
    n++;
    if (!CFG.tu && n >= 7 && lvl === 1) {
      CFG.tu = 1;
      try {
        LS.setItem('tikkule_cfg', JSON.stringify(CFG));
      } catch (e) {}
    }
    note(n - 2, combo > 0);
    if (slowN > 0) slowN--;
    stt.f++;
    if ((n - 1) % 10 === 0 && !duo) {
      gold += 100;
      pops.push({ s: '+100 🪙', t: t, o: 30 });
      beep(900, 0.12, 'triangle');
      save();
    }
    if (n - 1 >= FL) {
      if (duo) {
        duoEnd(1);
        st = 'over';
        overAt = t;
        beep(880, 0.4, 'triangle');
        return;
      }
      nextLevel();
      return;
    }
    if (!duo && score > best) {
      best = score;
      save();
    }
    spawn();
  }
  function act() {
    startMusic();
    if (pz || hm) return;
    if (st === 'ready') {
      st = 'play';
      bannerAt = t;
      setCap();
    } else if (st === 'play') drop();
    else if (st === 'over' && duo && t - overAt > 0.6) {
      if (duo.done) {
        duo = null;
        shield = 1;
        st = 'ready';
        total = 0;
        reset();
      } else {
        shield = 1;
        total = 0;
        reset();
        st = 'play';
        bannerAt = t;
      }
    } else if ((st === 'over' || st === 'won') && t - overAt > 0.6) {
      if (st === 'won') {
        lvl = 1;
        total = 0;
      }
      // Kalkan yalnızca kalkan bitince ölünür: tekrar denemede en az 1 kalkanla başla.
      shield = Math.max(shield, 1);
      reset();
      st = 'play';
      bannerAt = t;
      save();
    }
  }
  function update(dt) {
    if (pz) {
      t += dt;
      return;
    }
    t += dt;
    shk *= Math.max(0, 1 - dt * 9);
    rg = rg.filter((r) => t - r.t < 0.5);
    if (st === 'play') playMs += dt;
    if (st === 'play' && lvl % 10 === 0) {
      bt -= dt;
      if (!bird && bt <= 0) {
        const d = Math.random() < 0.5 ? 1 : -1;
        bird = { x: d > 0 ? -24 : W + 24, d: d, hit: 0 };
        bt = 5 + Math.random() * 4;
      }
      if (bird) {
        bird.x += bird.d * 130 * dt;
        if (!bird.hit && Math.abs(bird.x - (cur.x + cur.w / 2)) < cur.w / 2 + 14) {
          bird.hit = 1;
          cur.dir *= -1;
          pops.push({ s: 'Kuş çarptı! 🐦', t: t });
          vb(40);
          beep(700, 0.1, 'square', 0.06);
        }
        if (bird.x < -40 || bird.x > W + 40) bird = null;
      }
    }
    gustTick(dt);
    if ((st === 'play' || st === 'ready') && !hm) {
      cur.x += cur.dir * sp() * dt;
      if (cur.x < 0) {
        cur.x = 0;
        cur.dir = 1;
      } else if (cur.x + cur.w > W) {
        cur.x = W - cur.w;
        cur.dir = -1;
      }
    }
    const tc = Math.max(0, H * 0.4 - gy() + n * BH);
    cam += (tc - cam) * Math.min(1, dt * 5);
    debris.forEach((d) => {
      if (d.vr === undefined) {
        d.r = 0;
        d.vr =
          (d.vx < 0 ? -1 : d.vx > 0 ? 1 : Math.random() < 0.5 ? -1 : 1) *
          (1.6 + Math.random() * 2.2);
      }
      d.vy += 900 * dt;
      d.y += d.vy * dt;
      d.x += d.vx * dt;
      d.r += d.vr * dt;
    });
    debris = debris.filter((d) => d.y < H + 60);
    pops = pops.filter((p) => t - p.t < 0.9);
    parts.forEach((q) => {
      q.vy += 700 * dt;
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.l -= dt;
    });
    parts = parts.filter((q) => q.l > 0);
    rain.forEach((q) => {
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.l -= dt;
    });
    rain = rain.filter((q) => q.l > 0 && q.y < H + 30);
  }
  function tx(s, x, y, size, col, a) {
    txr(tr(s), x, y, size, col, a);
  }
  function txr(s, x, y, size, col, a) {
    ctx.globalAlpha = a === undefined ? 1 : a;
    ctx.fillStyle = col;
    ctx.font = '700 ' + size + 'px system-ui,-apple-system,sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(s, x, y);
    ctx.globalAlpha = 1;
  }
  function rr(x, y, w, h, r) {
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(x, y, w, h, r);
      ctx.fill();
    } else ctx.fillRect(x, y, w, h);
  }
  function hue(i) {
    if (CFG.cb) return i % 2 ? 30 : 215;
    const c = eq.color;
    if (c === 'rgb' || (c === 'auto' && lvl % 5 === 0)) return (t * 90 + i * 14) % 360;
    if (c[0] === 'h') return (+c.slice(1) + i * 3) % 360;
    return (hb + i * 14) % 360;
  }
  // Blok şeklinin yolunu ekler (doldurmaz). Aynı yola birden çok kopya eklenip tek seferde
  // doldurulabilir; kabartma (2.5D) derinliği böyle ucuza çizilir.
  function silPath(x, y, w, hh, s) {
    if (s === 1 || !(s === 2 || s === 7 || s === 6 || s === 9)) {
      const r = s === 1 ? hh / 2 : 6;
      if (ctx.roundRect) ctx.roundRect(x, y, w, hh, Math.min(r, w / 2));
      else ctx.rect(x, y, w, hh);
    } else if (s === 2) {
      ctx.moveTo(x + 8, y);
      ctx.lineTo(x + w - 8, y);
      ctx.lineTo(x + w, y + 8);
      ctx.lineTo(x + w, y + hh - 8);
      ctx.lineTo(x + w - 8, y + hh);
      ctx.lineTo(x + 8, y + hh);
      ctx.lineTo(x, y + hh - 8);
      ctx.lineTo(x, y + 8);
      ctx.closePath();
    } else if (s === 7) {
      ctx.moveTo(x + 10, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w - 10, y + hh);
      ctx.lineTo(x, y + hh);
      ctx.closePath();
    } else if (s === 6) {
      ctx.rect(x, y + 7, w, hh - 7);
      for (let k = x + 8; k < x + w - 4; k += 16) {
        ctx.moveTo(k + 8, y + 8);
        ctx.arc(k, y + 8, 8, 0, 6.3);
      }
    } else {
      ctx.moveTo(x, y + hh);
      ctx.lineTo(x, y + 7);
      for (let k = x; k < x + w - 1; k += 12) {
        ctx.lineTo(Math.min(k + 6, x + w), y);
        ctx.lineTo(Math.min(k + 12, x + w), y + 7);
      }
      ctx.lineTo(x + w, y + hh);
      ctx.closePath();
    }
  }
  function sil(x, y, w, hh, s) {
    ctx.beginPath();
    silPath(x, y, w, hh, s);
    ctx.fill();
  }
  // Kabartma derinliği: arka yüz sağa (EX) ve yukarı (EY) kayar.
  const EX = 7,
    EY = 6;
  const hsl = (h, sat, l, a) =>
    'hsl(' + h + ' ' + sat + '% ' + Math.max(4, Math.min(96, l)) + '%' + (a ? ' / ' + a : '') + ')';
  // Bir blok çizer: sağ yan yüz (gölgeli), üst yüz (ışıklı), ön yüz (degrade + parlama).
  // sit = blok kulede duruyor: altına temas gölgesi düşer.
  function box(x, y, w, i, sit) {
    if (w <= 0) return;
    const h = hue(i),
      L = theme.l + (CFG.cb && i % 2 ? 8 : 0),
      hh = BH - 2,
      s = eq.shape === 'auto' ? sh : +eq.shape.slice(1),
      lite = CFG.lite,
      flatTop = s !== 6 && s !== 9,
      a = s === 1 ? hh / 2 : s === 2 ? 8 : s === 7 ? 10 : 0,
      b = s === 1 ? hh / 2 : s === 2 ? 8 : 0;
    // Temas gölgesi: alttaki bloğun/zeminin üstüne yumuşak koyu bant.
    if (sit && !lite) {
      ctx.fillStyle = 'rgba(0,0,0,.16)';
      ctx.beginPath();
      ctx.moveTo(x - 1, y + hh);
      ctx.lineTo(x + w + 1, y + hh);
      ctx.lineTo(x + w + EX + 2, y + hh - EY + 1);
      ctx.lineTo(x + w + EX + 2, y + hh + 3);
      ctx.lineTo(x - 1, y + hh + 4);
      ctx.closePath();
      ctx.fill();
    }
    // Derinlik: şeklin EX×EY boyunca kaydırılmış kopyaları tek yolda, tek dolguyla.
    const steps = lite ? 2 : EX;
    if (lite) ctx.fillStyle = hsl(h, 70, L - 22);
    else {
      const gs = ctx.createLinearGradient(0, y - EY, 0, y + hh);
      gs.addColorStop(0, hsl(h, 70, L - 14));
      gs.addColorStop(1, hsl(h, 72, L - 30));
      ctx.fillStyle = gs;
    }
    ctx.beginPath();
    for (let k = steps; k >= 1; k--) silPath(x + (EX * k) / steps, y - (EY * k) / steps, w, hh, s);
    ctx.fill();
    // Üst yüz: en aydınlık yüz.
    if (flatTop) {
      if (lite) ctx.fillStyle = hsl(h, 80, L + 10);
      else {
        const gt = ctx.createLinearGradient(0, y - EY, 0, y);
        gt.addColorStop(0, hsl(h, 85, L + 18));
        gt.addColorStop(1, hsl(h, 80, L + 9));
        ctx.fillStyle = gt;
      }
      ctx.beginPath();
      ctx.moveTo(x + a, y);
      ctx.lineTo(x + w - b, y);
      ctx.lineTo(x + w - b + EX, y - EY);
      ctx.lineTo(x + a + EX, y - EY);
      ctx.closePath();
      ctx.fill();
    }
    // Ön yüz: üstten alta hafif koyulaşan degrade, yastık gibi dolgun görünür.
    if (lite) ctx.fillStyle = hsl(h, 75, L);
    else {
      const gf = ctx.createLinearGradient(0, y, 0, y + hh);
      gf.addColorStop(0, hsl(h, 78, L + 7));
      gf.addColorStop(0.55, hsl(h, 75, L));
      gf.addColorStop(1, hsl(h, 75, L - 9));
      ctx.fillStyle = gf;
    }
    sil(x, y, w, hh, s);
    // Desenler (şekle göre).
    const d = hsl(h, 75, L - 12);
    ctx.fillStyle = d;
    if (s === 3) for (let k = x + 6; k < x + w - 8; k += 16) ctx.fillRect(k, y + 3, 6, hh - 6);
    else if (s === 4)
      for (let k = x + 10; k < x + w - 4; k += 18) {
        ctx.beginPath();
        ctx.arc(k, y + hh / 2, 3.5, 0, 6.3);
        ctx.fill();
      }
    else if (s === 5) {
      ctx.fillRect(x + 2, y + hh / 2 - 1, w - 4, 2);
      for (let k = x + 16; k < x + w - 2; k += 32) ctx.fillRect(k, y + 2, 2, hh / 2 - 3);
      for (let k = x + 32; k < x + w - 2; k += 32) ctx.fillRect(k, y + hh / 2 + 2, 2, hh / 2 - 4);
    } else if (s === 8) {
      ctx.strokeStyle = d;
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 1.5, y + 1.5, w - 3, hh - 3);
    } else {
      const m = s === 1 ? hh / 2 - 2 : s === 2 || s === 7 ? 10 : 2;
      ctx.globalAlpha *= 0.55;
      ctx.fillRect(x + m, y + hh - 6, Math.max(0, w - 2 * m), 4);
      ctx.globalAlpha /= 0.55;
    }
    // Parlama: ön yüzün üst kenarında ince ışık çizgisi + sol üstte küçük parıltı.
    if (w > 14 && flatTop) {
      ctx.fillStyle = 'rgba(255,255,255,.42)';
      ctx.fillRect(x + a + 3, y + 1.5, Math.max(0, w - a - b - 6), 2);
      if (!lite && w > 40) {
        ctx.fillStyle = 'rgba(255,255,255,.28)';
        ctx.beginPath();
        ctx.ellipse(x + a + 12, y + 7, 7, 2.6, 0, 0, 6.3);
        ctx.fill();
      }
    }
  }
  // Ana sayfa sahnesi: yüzen bir ada ve oyuncunun ilerledikçe yükselen kendi kulesi.
  function island(cx, y) {
    const rx = 112,
      ry = 15,
      lite = CFG.lite;
    const gc = ctx.createLinearGradient(0, y, 0, y + 80);
    gc.addColorStop(0, '#b98552');
    gc.addColorStop(1, '#6b4428');
    ctx.fillStyle = lite ? '#9a6a3e' : gc;
    ctx.beginPath();
    ctx.moveTo(cx - rx, y);
    ctx.bezierCurveTo(cx - rx + 8, y + 34, cx - 46, y + 62, cx - 8, y + 82);
    ctx.bezierCurveTo(cx + 26, y + 64, cx + rx - 6, y + 36, cx + rx, y);
    ctx.closePath();
    ctx.fill();
    if (!lite) {
      ctx.fillStyle = 'rgba(60,35,18,.35)';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.ellipse(cx - 70 + i * 28 + RN(i + 7) * 8, y + 22 + RN(i + 3) * 26, 9, 4, 0, 0, 6.3);
        ctx.fill();
      }
    }
    ctx.fillStyle = '#3f9e4d';
    ctx.beginPath();
    ctx.ellipse(cx, y + 6, rx, ry, 0, 0, 6.3);
    ctx.fill();
    const gg = ctx.createLinearGradient(0, y - ry, 0, y + ry);
    gg.addColorStop(0, '#a8ee86');
    gg.addColorStop(1, '#55bd5f');
    ctx.fillStyle = lite ? '#7fd36f' : gg;
    ctx.beginPath();
    ctx.ellipse(cx, y, rx, ry, 0, 0, 6.3);
    ctx.fill();
    if (!lite)
      for (let i = 0; i < 9; i++) {
        const a = RN(i + 40) * 6.28,
          px = cx + Math.cos(a) * rx * 0.82,
          py = y + Math.sin(a) * ry * 0.6;
        if (Math.abs(px - cx) < 70 && py < y + 4) continue;
        ctx.fillStyle = ['#fff', '#ffd84d', '#ff8cc6'][i % 3];
        ctx.beginPath();
        ctx.arc(px, py, 2.4, 0, 6.3);
        ctx.fill();
      }
  }
  function homeScene() {
    const cr = cv.getBoundingClientRect();
    if (!cr.width) return;
    const k = W / cr.width,
      pr = document.getElementById('hplay').getBoundingClientRect(),
      tb = Math.max(
        document.getElementById('htop').getBoundingClientRect().bottom,
        document.getElementById('hmt').getBoundingClientRect().bottom,
      ),
      baseY = (pr.top - cr.top) * k - 30,
      topY = (tb - cr.top) * k + 56,
      cx = W / 2,
      fit = Math.max(2, Math.floor((baseY - topY) / BH)),
      cnt = Math.min(fit, 3 + Math.floor((mx - 1) / 2), 14),
      bob = Math.sin(t * 1.6) * 2.5;
    island(cx, baseY + bob);
    let tw = 0;
    for (let i = 0; i < cnt; i++) {
      tw = 150 - (78 * i) / Math.max(1, cnt - 1);
      box(
        cx - tw / 2 - EX / 2 + Math.sin(i * 1.7) * 4,
        baseY + bob - (i + 1) * BH + 2,
        tw,
        i,
        true,
      );
    }
    const f = eq.mascot !== 'auto' ? eq.mascot : ANI[(lvl - 1) % ANI.length],
      hh = HATS.find((q) => q[0] === eq.hat),
      jj = Math.abs(Math.sin(t * 3)) * 8,
      hx = cx + Math.sin((cnt - 1) * 1.7) * 4,
      hy = baseY + bob - cnt * BH - EY / 2 - jj;
    txr(f, hx, hy, 36, '#000');
    if (hh) txr(hh[1].split(' ')[0], hx, hy - 30, 24, '#000');
  }
  function draw() {
    const sc = envI(),
      wd = SCN[sc];
    if (eq.theme === 'auto') {
      theme.b1 = wd[0];
      theme.b2 = wd[1];
      theme.ink = wd[2];
      theme.soft = wd[2] + 'aa';
    }
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, theme.b1);
    g.addColorStop(1, theme.b2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    if (eq.theme === 'auto') scn(sc);
    if (lvl % 10 === 0 && !CFG.lite && st !== 'won') {
      ctx.save();
      ctx.strokeStyle = theme.ink;
      ctx.globalAlpha = 0.18;
      ctx.lineWidth = 2;
      for (let i = 0; i < 9; i++) {
        const yy = (RN(i + 11) * H + t * 30) % H,
          xx = ((t * (120 + i * 20) + RN(i) * W) % (W + 80)) - 40;
        ctx.beginPath();
        ctx.moveTo(xx, yy);
        ctx.lineTo(xx + 40, yy);
        ctx.stroke();
      }
      ctx.restore();
    }
    if (SP && !CFG.lite) {
      for (let i = 0; i < 7; i++)
        tx(
          SP.e[i % SP.e.length],
          (RN(i + 70) * W + Math.sin(t + i) * 14 + W) % W,
          ((t * 22 * (0.5 + RN(i + 80)) + RN(i + 90) * H) % (H + 60)) - 30,
          22,
          '#000',
          0.45,
        );
    }
    ctx.save();
    if (shk > 0.1) ctx.translate((Math.random() - 0.5) * shk, (Math.random() - 0.5) * shk);
    if (hm) homeScene();
    else gnd(eq.ground, 10, gy() + cam - 2, W - 20, 90);
    if (!hm)
      blocks.forEach((b, i) =>
        box(
          b.x,
          gy() -
            (i + 1) * BH +
            cam +
            (i === blocks.length - 1 && t - lAt < 0.22
              ? Math.sin(((t - lAt) / 0.22) * Math.PI) * 3
              : 0),
          b.w,
          i,
          true,
        ),
      );
    if ((st === 'play' || st === 'ready') && !hm) {
      const bl = (mech() === 'blink' || mech() === 'all') && st === 'play' && t % 1.8 < 0.35 * mI();
      if (bl) ctx.globalAlpha = 0.3;
      box(cur.x, gy() - (n + 1) * BH + cam, cur.w, n);
      ctx.globalAlpha = 1;
      if ((mech() === 'gust' || mech() === 'all') && st === 'play' && (gustOn || gt < 0.9))
        txr(
          '💨',
          cur.x + cur.w / 2,
          gy() - (n + 1) * BH + cam - 12,
          22,
          '#000',
          gustOn ? 1 : 0.5 + 0.5 * Math.sin(t * 20),
        );
    }
    // Kopan parçalar kendi merkezleri etrafında dönerek düşer.
    debris.forEach((d) => {
      const hh = BH - 2;
      ctx.save();
      ctx.translate(d.x + d.w / 2, d.y + hh / 2);
      ctx.rotate(d.r || 0);
      box(-d.w / 2, -hh / 2, d.w, d.i);
      ctx.restore();
    });
    if (star && (st === 'play' || st === 'ready')) {
      const sy = gy() - (n + 3) * BH + cam + BH - 4,
        ty = gy() - n * BH + cam - 4;
      ctx.save();
      ctx.globalAlpha = 0.4;
      ctx.strokeStyle = theme.ink;
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      ctx.moveTo(star.x, sy + 6);
      ctx.lineTo(star.x, ty);
      ctx.stroke();
      ctx.restore();
      tx('⭐', star.x, sy + Math.sin(t * 4) * 3, 22, '#000');
    }
    if (bird && st === 'play') {
      const by = gy() - (n + 1) * BH + cam + BH - 2;
      ctx.save();
      ctx.translate(bird.x, by);
      if (bird.d > 0) ctx.scale(-1, 1);
      tx('🐦', 0, 0, 30, '#000');
      ctx.restore();
    }
    if (!hm) {
      const e = st === 'over' || st === 'won',
        tb = blocks[blocks.length - 1],
        jj =
          t - mAt < 0.35
            ? Math.sin(((t - mAt) / 0.35) * Math.PI) * 16
            : st === 'ready'
              ? Math.abs(Math.sin(t * 3)) * 5
              : 0,
        face =
          st === 'over'
            ? '😵'
            : st === 'won'
              ? '🎉'
              : eq.mascot !== 'auto'
                ? eq.mascot
                : ANI[(lvl - 1) % ANI.length];
      const hx = (e ? tb.x + tb.w / 2 : cur.x + cur.w / 2) + EX / 2,
        hy = (e ? gy() - blocks.length * BH : gy() - (n + 1) * BH) + cam - 3 - EY / 2 - jj;
      const fs = [22, 26, 30, 34][stg()];
      tx(face, hx, hy, fs, '#000');
      const hh = HATS.find((q) => q[0] === eq.hat);
      if (hh) tx(hh[1].split(' ')[0], hx, hy - fs + 6, 22, '#000');
      if (stg() === 3 && st !== 'over') tx('✨', hx + 22, hy - 6 + Math.sin(t * 5) * 3, 16, '#000');
    }
    parts.forEach((q) => {
      if (q.e) {
        txr(q.e, q.x, q.y, 16, '#000', Math.min(1, q.l * 2));
        return;
      }
      ctx.globalAlpha = Math.min(1, q.l * 2);
      ctx.fillStyle = 'hsl(' + q.h + ' 85% 60%)';
      ctx.fillRect(q.x, q.y, q.z || 5, q.z || 5);
    });
    ctx.globalAlpha = 1;
    rg.forEach((r) => {
      const k = (t - r.t) / 0.5;
      ctx.globalAlpha = Math.max(0, 1 - k);
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(r.x, r.y + cam, 20 + k * 60, 6 + k * 16, 0, 0, 6.3);
      ctx.stroke();
    });
    ctx.globalAlpha = 1;
    ctx.restore();
    if (st !== 'ready') tx(String(score), W / 2, 92, 56, theme.ink);
    if (st === 'play')
      tx(
        'Bölüm ' +
          lvl +
          ' · ' +
          (n > 1 ? n - 1 + '. kat' : 'Başla') +
          (lvl % 10 === 0 ? ' · 💨🐦 Boss' : ''),
        W / 2,
        118,
        15,
        theme.soft,
      );
    if (duo && st === 'play')
      txr(
        '🎮 ' + duo.n[duo.p] + ' · ' + LN('Tur ', 'Round ') + (duo.s[duo.p].length + 1) + '/3',
        W / 2,
        138,
        14,
        theme.soft,
      );
    if (st === 'play' && (shield > 0 || slowN > 0))
      tx('🛡️'.repeat(shield) + (slowN > 0 ? ' 🐢' : ''), W / 2, H - 22, 20, theme.ink);
    if (st === 'play' && t - bannerAt < 1.4)
      tx('Bölüm ' + lvl, W / 2, H * 0.3, 40, theme.ink, Math.min(1, (1.4 - (t - bannerAt)) * 2));
    if (tutOn()) tutDraw();
    else if (st === 'play' && capTx && t - capAt < 3.4 && !duo) capDraw();
    pops.forEach((p) => {
      const a = t - p.t;
      tx(p.s, W / 2, 178 - a * 30 + (p.o || 0), 22, theme.ink, 1 - a / 0.9);
    });
    rain.forEach((q) => {
      if (q.e) txr(q.e, q.x, q.y, 18, '#000');
      else {
        ctx.fillStyle = 'hsl(' + q.h + ' 85% 60%)';
        ctx.fillRect(q.x, q.y, 6, 9);
      }
    });
    if (t - rwAt < 1.6 && st !== 'won')
      tx(
        '🎉 Bölüm tamam!',
        W / 2,
        H * 0.3 + 44,
        24,
        theme.ink,
        Math.min(1, (1.6 - (t - rwAt)) * 2),
      );
    const pulse = 0.6 + 0.4 * Math.sin(t * 5);
    if (st === 'ready' && !hm) {
      tx('Tık Kule', W / 2, H * 0.25, 46, theme.ink);
      if (!duo)
        txr(
          '👋 ' + LN('Merhaba, ', 'Hello, ') + dn(me().n) + '!',
          W / 2,
          H * 0.25 - 54,
          16,
          theme.soft,
        );
      tx('Dokun ve bloğu bırak', W / 2, H * 0.25 + 36, 18, theme.soft);
      tx('500 bölüm, her bölümde 50 kat', W / 2, H * 0.25 + 62, 15, theme.soft, pulse);
      if (lvl >= mx && !duo)
        tx('🔒 Sonraki bölüm için bunu bitir', W / 2, H * 0.25 + 84, 13, theme.soft);
      if (duo)
        txr(
          '🎮 ' +
            LN('Sıra: ', 'Turn: ') +
            duo.n[duo.p] +
            ' · ' +
            LN('Tur ', 'Round ') +
            (duo.s[duo.p].length + 1) +
            '/3',
          W / 2,
          H * 0.25 + 112,
          18,
          theme.ink,
        );
      else if (SP) tx('🎉 ' + SP.n + '!', W / 2, H * 0.25 + 112, 16, theme.ink, pulse);
      if (best === 0) tx('👆', W / 2, H * 0.62 + Math.abs(Math.sin(t * 4)) * 16, 46, '#000');
    }
    if (st === 'over') {
      const py = H * 0.28;
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = theme.b1;
      rr(40, py, W - 80, 190, 18);
      ctx.globalAlpha = 1;
      if (duo) {
        const d = duo,
          lp = d.last[0];
        if (d.done) {
          const a = d.s[0].reduce((x, y) => x + y, 0),
            b = d.s[1].reduce((x, y) => x + y, 0);
          txr(
            a === b
              ? LN('Berabere! 🤝', 'Draw! 🤝')
              : '🏆 ' + d.n[a > b ? 0 : 1] + LN(' kazandı!', ' wins!'),
            W / 2,
            py + 46,
            a === b ? 30 : 20,
            theme.ink,
          );
          txr(d.n[0] + ': ' + a, W / 2, py + 84, 18, theme.ink);
          txr(d.n[1] + ': ' + b, W / 2, py + 110, 18, theme.ink);
          tx(
            'Tur puanları: ' + d.s[0].join('/') + '  –  ' + d.s[1].join('/'),
            W / 2,
            py + 136,
            12,
            theme.soft,
          );
          if (t - overAt > 0.6) tx('Düelloyu bitir: dokun', W / 2, py + 170, 16, theme.ink, pulse);
        } else {
          txr(d.n[lp] + LN(' bitirdi!', ' finished!'), W / 2, py + 50, 22, theme.ink);
          tx('Skor: ' + d.last[1], W / 2, py + 90, 24, theme.ink);
          txr(
            LN('Sıra: ', 'Turn: ') +
              d.n[d.p] +
              ' · ' +
              LN('Tur ', 'Round ') +
              (d.s[d.p].length + 1) +
              '/3',
            W / 2,
            py + 122,
            16,
            theme.soft,
          );
          if (t - overAt > 0.6) tx('Devam: dokun', W / 2, py + 160, 18, theme.ink, pulse);
        }
      } else {
        tx('Neredeyse! 💪', W / 2, py + 50, 32, theme.ink);
        tx('Skor: ' + score, W / 2, py + 90, 24, theme.ink);
        tx('Rekor: ' + best, W / 2, py + 120, 18, theme.soft);
        if (t - overAt > 0.6)
          tx('Bölümü baştan oyna: dokun', W / 2, py + 160, 18, theme.ink, pulse);
      }
    }
    if (st === 'won') {
      const py = H * 0.28;
      ctx.globalAlpha = 0.88;
      ctx.fillStyle = theme.b1;
      rr(40, py, W - 80, 190, 18);
      ctx.globalAlpha = 1;
      tx('Tebrikler!', W / 2, py + 55, 34, theme.ink);
      tx('500 bölümü bitirdin', W / 2, py + 95, 20, theme.ink);
      tx('Skor: ' + score, W / 2, py + 125, 18, theme.soft);
      if (t - overAt > 0.6) tx('Baştan başlamak için dokun', W / 2, py + 165, 16, theme.ink, pulse);
    }
  }
  let last = 0;
  const lv = document.getElementById('lv'),
    lt = document.getElementById('lt');
  let uv = null;
  function pick(d) {
    lvl = Math.max(1, Math.min(MAXL, mx, lvl + d));
    total = 0;
    st = 'ready';
    reset();
    save();
    document.activeElement.blur();
  }
  document.getElementById('pv').addEventListener('click', () => pick(-1));
  document.getElementById('nx').addEventListener('click', () => pick(1));
  document.getElementById('m10').addEventListener('click', () => pick(-10));
  document.getElementById('p10').addEventListener('click', () => pick(10));
  function ui() {
    if (trbar.style.display !== (tryB ? 'flex' : 'none'))
      trbar.style.display = tryB ? 'flex' : 'none';
    const v = st !== 'play',
      k = (v ? 1 : 0) + (duo ? 2 : 0) + (hm ? 4 : 0) + (pz ? 8 : 0);
    if (k !== uv) {
      uv = k;
      lv.style.display = v && !duo && !hm ? 'flex' : 'none';
      shb.style.display = pfb.style.display = v && !duo ? '' : 'none';
      dx.style.display = v && duo && !hm ? 'block' : 'none';
      pzb.style.display = !v && !pz && !duo ? 'flex' : 'none';
      home.style.display = hm ? 'flex' : 'none';
      document.body.classList.toggle('hm', hm);
      pauseEl.style.display = pz ? 'flex' : 'none';
      if (hm) renderHome();
    }
    const ms =
      hm || pz || shop.style.display === 'flex' || pf.style.display === 'flex' ? 'menu' : envI();
    if (ms !== mscene) {
      mscene = ms;
      mi = 0;
    }
    if (++fcn % 20 === 0) dots();
    if (hm && fcn % 15 === 0) {
      renderHome();
      dlyAuto();
    }
    if (CFG.rem && playMs > CFG.rem * 60 && st !== 'play' && rm.style.display !== 'block')
      rm.style.display = 'block';
    const g = '🪙 ' + gold + '  🏆 ' + tro;
    if (gd.textContent !== g) gd.textContent = g;
    gd.style.color = theme.ink;
    const s = '🗺️ Bölüm ' + lvl;
    if (lt.textContent !== s) lt.textContent = s;
  }
  function loop(ts) {
    const dt = Math.min(0.033, (ts - last) / 1000 || 0);
    last = ts;
    update(dt);
    draw();
    ui();
    requestAnimationFrame(loop);
  }
  document.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button,#shop,#pf,#lt,#rm,#ob,#try,#pause,#home,#hdly')) return;
    act();
  });
  addEventListener('keydown', (e) => {
    if (shop.style.display === 'flex' || pf.style.display === 'flex' || ob.style.display === 'flex')
      return;
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      act();
    }
  });
  sb.addEventListener('click', () => {
    sound = !sound;
    sb.textContent = sound ? '🔊' : '🔇';
    sb.blur();
  });
  addEventListener('resize', resize);
  try {
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', readTheme);
    new MutationObserver(readTheme).observe(root, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });
  } catch (e) {}

  const shb = document.getElementById('shb'),
    gd = document.getElementById('gd'),
    shop = document.getElementById('shop'),
    shl = document.getElementById('shl'),
    shg = document.getElementById('shg'),
    mb = document.getElementById('mus');
  let smode = 'shop';
  const SHAPES = [
    ['s0', 'Klasik', 200],
    ['s1', 'Yuvarlak', 300],
    ['s2', 'Sekizgen', 300],
    ['s3', 'Çizgili', 400],
    ['s4', 'Noktalı', 400],
    ['s5', 'Tuğla', 500],
    ['s6', 'Kale', 600],
    ['s7', 'Eğik', 700],
    ['s8', 'Çerçeve', 800],
    ['s9', 'Tırtıklı', 1000],
  ];
  const COLORS = [
    ['h45', 'Altın', 200],
    ['h200', 'Okyanus', 300],
    ['h330', 'Pembe', 300],
    ['h150', 'Zümrüt', 500],
    ['h270', 'Mor', 500],
    ['h0', 'Kırmızı', 600],
    ['rgb', 'RGB (renk değiştiren)', 1500],
  ];
  const THEMES = [
    ['candy', 'Şeker', 600, '#ffc8dd', '#bde0fe', '#5a3d6b', 68],
    ['night', 'Gece', 800, '#1b1b2f', '#0b0b16', '#f4efff', 62],
    ['sun', 'Gün batımı', 1000, '#ffd6a5', '#ff9aa2', '#4a2c40', 68],
    ['forest', 'Orman', 1000, '#d8f3dc', '#95d5b2', '#1b4332', 64],
    ['space', 'Uzay', 1500, '#240046', '#03071e', '#e0aaff', 62],
  ];
  const HATS = [
    ['ht0', '🎩 Silindir', 300],
    ['ht3', '🧢 Kep', 300],
    ['ht4', '🎀 Fiyonk', 400],
    ['ht5', '😎 Gözlük', 400],
    ['ht2', '🎓 Mezuniyet', 500],
    ['ht1', '👑 Taç', 800],
  ];
  const TRAILS = [
    ['tr0', '⭐ Yıldız tozu', 300],
    ['tr1', '❤️ Kalpler', 400],
    ['tr4', '❄️ Kar taneleri', 500],
    ['tr3', '🔥 Ateş', 700],
    ['tr2', '🌈 Gökkuşağı', 1000],
  ];
  const GROUNDS = [
    ['gr0', 'Çimen', 400],
    ['gr1', 'Kar', 500],
    ['gr3', 'Bulut', 600],
    ['gr2', 'Altın tuğla', 900],
    ['gr4', 'Neon', 1000],
  ];
  const CONFS = [
    ['cf1', '❤️ Kalp yağmuru', 300],
    ['cf2', '⭐ Yıldız yağmuru', 300],
    ['cf3', '🎈 Balon yağmuru', 400],
    ['cf4', '🌸 Çiçek yağmuru', 500],
  ];
  const CATS = [
      ['shape', 'Şekiller', SHAPES],
      ['color', 'Renkler', COLORS],
      ['theme', 'Temalar', THEMES],
      ['hat', 'Şapkalar', HATS],
      ['trail', 'Efektler', TRAILS],
      ['ground', 'Zeminler', GROUNDS],
      ['conf', 'Konfeti', CONFS],
    ],
    AUTO = {
      shape: 'Otomatik (bölüme göre)',
      color: 'Otomatik',
      theme: 'Varsayılan',
      hat: 'Yok',
      trail: 'Yok',
      ground: 'Varsayılan',
      conf: 'Varsayılan',
    };
  const SETS = [
    [
      'Uzay Seti',
      '🚀',
      [
        ['theme', 'space'],
        ['color', 'h270'],
        ['trail', 'tr0'],
        ['ground', 'gr4'],
      ],
    ],
    [
      'Orman Seti',
      '🌲',
      [
        ['theme', 'forest'],
        ['color', 'h150'],
        ['ground', 'gr0'],
        ['conf', 'cf4'],
      ],
    ],
    [
      'Kış Seti',
      '❄️',
      [
        ['ground', 'gr1'],
        ['trail', 'tr4'],
        ['color', 'h200'],
        ['hat', 'ht3'],
      ],
    ],
    [
      'Şeker Seti',
      '🍭',
      [
        ['theme', 'candy'],
        ['color', 'h330'],
        ['trail', 'tr1'],
        ['conf', 'cf1'],
      ],
    ],
  ];
  const RAR = (p) => (p <= 300 ? 0 : p <= 600 ? 1 : p <= 1000 ? 2 : 3),
    RRN = ['Sıradan', 'Nadir', 'Destansı', 'Efsanevi'],
    RC = ['#8fa3b8', '#3b82f6', '#a855f7', '#f59e0b'];
  const trSym = (v) => {
      const q = TRAILS.find((x) => x[0] === v);
      return q && v !== 'tr2' ? q[1].split(' ')[0] : null;
    },
    cfSym = (v) => {
      const q = CONFS.find((x) => x[0] === v);
      return q ? q[1].split(' ')[0] : null;
    };
  const itemOf = (k, id) => CATS.find((c) => c[0] === k)[2].find((x) => x[0] === id);
  function dealI() {
    const a = [];
    CATS.forEach(([k, t, l]) => l.forEach((x) => a.push([k, x])));
    let h = 0;
    for (const c of new Date().toLocaleDateString('sv')) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return a[h % a.length];
  }
  const priceOf = (x) => {
    const d = dealI();
    return d && d[1][0] === x[0] ? Math.round((x[2] * 0.7) / 10) * 10 : x[2];
  };
  function applyTheme() {
    const T = THEMES.find((x) => x[0] === eq.theme);
    ['--bg1', '--bg2', '--ink', '--soft', '--l'].forEach((k, i) =>
      T
        ? root.style.setProperty(k, [T[3], T[4], T[5], T[5] + 'aa', T[6] + '%'][i])
        : root.style.removeProperty(k),
    );
    readTheme();
  }
  function gnd(g, x, y, w, h) {
    const c = ctx;
    c.save();
    if (g === 'gr0') {
      c.fillStyle = '#6d4c2f';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#4caf50';
      c.fillRect(x, y - 4, w, 12);
      c.fillStyle = '#66bb6a';
      for (let k = x + 4; k < x + w - 4; k += 10) {
        c.beginPath();
        c.moveTo(k, y - 4);
        c.lineTo(k + 3, y - 10);
        c.lineTo(k + 6, y - 4);
        c.fill();
      }
    } else if (g === 'gr1') {
      c.fillStyle = '#dff3ff';
      c.fillRect(x, y, w, h);
      c.fillStyle = '#fff';
      c.fillRect(x, y - 3, w, 9);
      for (let k = x + 6; k < x + w; k += 14) {
        c.beginPath();
        c.arc(k, y + 6, 7, 0, 3.15);
        c.fill();
      }
    } else if (g === 'gr2') {
      const gr = c.createLinearGradient(0, y, 0, y + h);
      gr.addColorStop(0, '#ffe27a');
      gr.addColorStop(1, '#d19a1e');
      c.fillStyle = gr;
      c.fillRect(x, y - 3, w, h + 3);
      c.strokeStyle = '#a87412';
      c.lineWidth = 1.5;
      for (let r = 0; r < 2; r++) {
        const yy = y + 6 + r * 12;
        c.beginPath();
        c.moveTo(x, yy);
        c.lineTo(x + w, yy);
        c.stroke();
        for (let k = x + (r ? 0 : 12); k < x + w; k += 24) {
          c.beginPath();
          c.moveTo(k, yy);
          c.lineTo(k, yy + 12);
          c.stroke();
        }
      }
    } else if (g === 'gr3') {
      c.fillStyle = 'rgba(255,255,255,.88)';
      c.fillRect(x, y + 4, w, h);
      for (let k = x + 8; k < x + w; k += 18) {
        c.beginPath();
        c.arc(k, y + 5, 10 + (((k / 18) | 0) % 2) * 4, 0, 6.3);
        c.fill();
      }
    } else if (g === 'gr4') {
      c.fillStyle = '#12122a';
      c.fillRect(x, y, w, h);
      if (!CFG.lite) c.shadowBlur = 12;
      c.shadowColor = '#00f0ff';
      c.fillStyle = '#00f0ff';
      c.fillRect(x, y - 1, w, 3);
      c.shadowColor = '#ff2bd6';
      c.fillStyle = '#ff2bd6';
      c.fillRect(x, y + 11, w, 2);
    } else {
      c.fillStyle = theme.ink;
      c.globalAlpha = 0.14;
      c.fillRect(x, y, w, h);
      c.globalAlpha = 0.3;
      c.fillStyle = '#fff';
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x + w, y);
      c.lineTo(x + w + 7, y - 6);
      c.lineTo(x + 7, y - 6);
      c.closePath();
      c.fill();
    }
    c.restore();
  }
  function trailBurst(x, y) {
    if (eq.trail === 'auto') return;
    const ts = trSym(eq.trail),
      k = CFG.lite ? 3 : eq.trail === 'tr2' ? 14 : 7;
    for (let i = 0; i < k; i++)
      parts.push({
        x: x + (Math.random() - 0.5) * 50,
        y: y,
        vx: (Math.random() - 0.5) * 160,
        vy: -60 - Math.random() * 140,
        l: 0.8 + Math.random() * 0.5,
        h: i * (360 / k),
        e: ts,
        z: ts ? 0 : 8,
      });
  }
  function celebrate() {
    const k = CFG.lite ? 14 : 34,
      sy = cfSym(eq.conf);
    for (let i = 0; i < k; i++)
      rain.push({
        x: Math.random() * W,
        y: -20 - Math.random() * H * 0.5,
        vx: (Math.random() - 0.5) * 60,
        vy: 90 + Math.random() * 120,
        l: 3.2,
        h: Math.floor(Math.random() * 360),
        e: sy,
      });
  }
  const DEFEQ = {
    shape: 's0',
    color: 'h200',
    theme: 'auto',
    hat: 'auto',
    trail: 'auto',
    ground: 'auto',
    conf: 'auto',
    mascot: 'auto',
  };
  function pvDraw(c, kind, id) {
    const x = c.getContext('2d'),
      sv = [ctx, eq, theme, BH, sh, hb];
    try {
      const cur = kind === 'out',
        e = cur ? Object.assign({}, eq) : Object.assign({}, DEFEQ);
      if (cur) {
        if (e.shape === 'auto') e.shape = 's0';
        if (e.color === 'auto') e.color = 'h200';
      } else if (id !== 'auto') e[kind] = id;
      const T = THEMES.find((q) => q[0] === e.theme);
      ctx = x;
      eq = e;
      theme = {
        b1: T ? T[3] : '#ffe9f1',
        b2: T ? T[4] : '#d4e9ff',
        ink: T ? T[5] : '#3b2f4a',
        soft: T ? T[5] + 'aa' : '#3b2f4a99',
        l: T ? T[6] : 68,
      };
      BH = 26;
      sh = 0;
      hb = 200;
      const sc = c.width / 240;
      x.setTransform(sc, 0, 0, sc, 0, 0);
      x.clearRect(0, 0, 240, 130);
      const g = x.createLinearGradient(0, 0, 0, 130);
      g.addColorStop(0, theme.b1);
      g.addColorStop(1, theme.b2);
      x.fillStyle = g;
      x.fillRect(0, 0, 240, 130);
      x.fillStyle = '#fff';
      for (let i = 0; i < 5; i++) {
        x.globalAlpha = 0.14;
        x.beginPath();
        x.arc(RN(i + 3) * 240, RN(i + 9) * 130, 10 + RN(i) * 16, 0, 6.3);
        x.fill();
      }
      x.globalAlpha = 1;
      const sg = cur || kind === 'ground',
        by = sg ? 102 : 118;
      if (sg) gnd(e.ground, 10, by, 220, 28);
      const face = e.mascot !== 'auto' ? e.mascot : '🐻',
        hh = HATS.find((q) => q[0] === e.hat),
        hs = hh ? hh[1].split(' ')[0] : null;
      if (kind === 'hat') {
        box(70, by - 26, 100, 0);
        txr(face, 120, by - 29, 50, '#000');
        if (hs) txr(hs, 120, by - 73, 40, '#000');
      } else {
        const ws = [120, 104, 88];
        for (let k = 0; k < 3; k++) box((240 - ws[k]) / 2, by - (k + 1) * 26, ws[k], k);
        if (cur) {
          txr(face, 120, by - 81, 28, '#000');
          if (hs) txr(hs, 120, by - 103, 22, '#000');
        }
      }
      if (e.trail !== 'auto') {
        const ts = trSym(e.trail);
        for (let i = 0; i < 9; i++) {
          const px = 60 + RN(i + 20) * 120,
            py = by - 84 + RN(i + 30) * 50;
          if (ts) txr(ts, px, py, 15, '#000');
          else {
            x.fillStyle = 'hsl(' + i * 40 + ' 85% 60%)';
            x.fillRect(px, py, 6, 6);
          }
        }
      }
      if (e.conf !== 'auto' || kind === 'conf') {
        const cs = cfSym(e.conf);
        for (let i = 0; i < 14; i++) {
          const px = RN(i + 40) * 230 + 6,
            py = RN(i + 60) * 110 + 10;
          if (cs) txr(cs, px, py, 15, '#000');
          else {
            x.fillStyle = 'hsl(' + i * 37 + ' 85% 60%)';
            x.fillRect(px, py, 6, 9);
          }
        }
      }
    } finally {
      [ctx, eq, theme, BH, sh, hb] = sv;
      x.setTransform(1, 0, 0, 1, 0, 0);
    }
  }
  function card(k, x, mode) {
    const id = x[0],
      pr = priceOf(x),
      r = RAR(x[2]),
      ow = !!own[id],
      d = eq[k] === id,
      dl = dealI(),
      isD = dl && dl[1][0] === id && !ow;
    let b = '',
      bar = '';
    if (mode === 'shop') {
      if (ow) b = '<button disabled>Sende ✓</button>';
      else {
        b =
          '<button data-a="try" data-k="' +
          k +
          '" data-i="' +
          id +
          '">👁 Dene</button><button data-a="buy" data-k="' +
          k +
          '" data-i="' +
          id +
          '"' +
          (gold < pr ? ' disabled' : '') +
          '>🪙 ' +
          pr +
          '</button>';
        if (gold < pr)
          bar =
            '<div class="bar sm"><i style="width:' +
            Math.floor((gold / pr) * 100) +
            '%"></i></div>';
      }
    } else
      b =
        '<button data-a="eq" data-k="' +
        k +
        '" data-i="' +
        id +
        '"' +
        (d ? ' disabled' : '') +
        '>' +
        (d ? 'Seçili ✓' : 'Kullan') +
        '</button>';
    return (
      '<div class="cd" id="c-' +
      id +
      '" style="--rc:' +
      RC[r] +
      '">' +
      (id === 'auto' ? '' : '<span class="rb">' + RRN[r] + '</span>') +
      (isD ? '<span class="dl">-30%</span>' : '') +
      '<canvas width="360" height="195" data-pv="' +
      k +
      ':' +
      id +
      '"></canvas><div class="nm">' +
      x[1] +
      '</div>' +
      bar +
      '<div class="bt">' +
      b +
      '</div></div>'
    );
  }
  function shopFx() {
    for (let i = 0; i < 16; i++) {
      const q = document.createElement('span');
      q.textContent = ['🎉', '✨', '⭐', '🎊', '💖'][i % 5];
      q.className = 'fx';
      q.style.left = 5 + Math.random() * 90 + '%';
      q.style.animationDelay = Math.random() * 0.3 + 's';
      shop.appendChild(q);
      setTimeout(() => q.remove(), 1700);
    }
    [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => beep(f, 0.18, 'triangle', 0.1), i * 110),
    );
  }
  function endTry() {
    if (tryB) {
      eq[tryB.k] = tryB.prev;
      tryB = null;
      applyTheme();
    }
  }
  const trbar = document.getElementById('try'),
    trn = document.getElementById('trn'),
    trb = document.getElementById('trb'),
    trx = document.getElementById('trx');
  function tryOn(k, id) {
    endTry();
    const it = itemOf(k, id);
    tryB = { k: k, prev: eq[k], id: id };
    eq[k] = id;
    applyTheme();
    shop.style.display = 'none';
    trn.textContent = it[1];
    const pr = priceOf(it);
    trb.textContent = '🪙 ' + pr;
    trb.disabled = gold < pr;
    trb.dataset.i = id;
    trb.dataset.k = k;
  }
  trb.addEventListener('click', () => {
    if (!tryB) return;
    const k = tryB.k,
      it = itemOf(k, tryB.id),
      pr = priceOf(it);
    if (gold >= pr && !own[it[0]]) {
      gold -= pr;
      own[it[0]] = 1;
      eq[k] = it[0];
      tryB = null;
      save();
      applyTheme();
      beep(900, 0.15, 'triangle');
    }
  });
  trx.addEventListener('click', () => {
    endTry();
    smode = 'shop';
    shop.style.display = 'flex';
    renderShop();
  });
  function renderShop(nw) {
    const sy = shl.scrollTop;
    let h = '';
    shg.textContent = '🪙 ' + gold;
    document.getElementById('tb1').className = smode === 'shop' ? 'on' : '';
    document.getElementById('tb2').className = smode === 'inv' ? 'on' : '';
    document.getElementById('tb3').className = smode === 'alb' ? 'on' : '';
    if (smode === 'alb') {
      shg.textContent = '⭐ ' + Object.keys(stk).length + '/' + STK.length;
      shl.innerHTML =
        '<p>Bir bölümü bitirince yeni çıkartma kazanırsın. Kazandığına dokununca maskotun olur.</p><div class="bar"><i style="width:' +
        Math.floor((Object.keys(stk).length / STK.length) * 100) +
        '%"></i></div><button data-a="mas" data-i="auto"' +
        (eq.mascot === 'auto' ? ' class="on"' : '') +
        '>Otomatik maskot</button><div class="al">' +
        STK.map((e, i) =>
          stk[i]
            ? '<button data-a="mas" data-i="' +
              e +
              '"' +
              (eq.mascot === e ? ' class="on"' : '') +
              '>' +
              e +
              '</button>'
            : '<button disabled>❔</button>',
        ).join('') +
        '</div>';
      return;
    }
    if (smode === 'shop') {
      const dl = dealI();
      if (dl && !own[dl[1][0]])
        h += '<h3>⏰ Bugünün Fırsatı</h3><div class="sg2">' + card(dl[0], dl[1], 'shop') + '</div>';
      h +=
        '<h3>🎁 Setler</h3><div class="sg2">' +
        SETS.map((S, i) => {
          const its = S[2].map(([k, id]) => [k, itemOf(k, id)]),
            un = its.filter(([k, x]) => !own[x[0]]),
            tot = Math.round((un.reduce((a, [k, x]) => a + priceOf(x), 0) * 0.8) / 10) * 10;
          return (
            '<div class="cd set" style="--rc:#f59e0b"><div class="nm">' +
            S[1] +
            ' ' +
            S[0] +
            ' · ' +
            (4 - un.length) +
            '/4</div><div class="mini">' +
            its
              .map(
                ([k, x]) =>
                  '<canvas width="180" height="98" data-pv="' + k + ':' + x[0] + '"></canvas>',
              )
              .join('') +
            '</div><div class="bt">' +
            (un.length
              ? '<button data-a="setb" data-i="' +
                i +
                '"' +
                (gold < tot ? ' disabled' : '') +
                '>🪙 ' +
                tot +
                ' · -20%</button>'
              : '<button disabled>Sende ✓</button>') +
            '</div></div>'
          );
        }).join('') +
        '</div>';
    } else {
      h +=
        '<div class="cd out" style="--rc:var(--ink)"><canvas width="480" height="260" data-pv="out:cur"></canvas></div><h3>👗 Kombinlerim</h3>' +
        [0, 1, 2]
          .map(
            (i) =>
              '<div class="r"><span>Kombin ' +
              (i + 1) +
              (outf[i] ? ' ✓' : '') +
              '</span><span><button data-a="osv" data-i="' +
              i +
              '">💾 Kaydet</button> <button data-a="owr" data-i="' +
              i +
              '"' +
              (outf[i] ? '' : ' disabled') +
              '>👕 Giy</button></span></div>',
          )
          .join('');
    }
    CATS.forEach(([k, title, list]) => {
      const L =
        smode === 'inv' ? [['auto', AUTO[k], 0]].concat(list.filter((x) => own[x[0]])) : list;
      h +=
        '<h3>' +
        title +
        '</h3><div class="sg2">' +
        L.map((x) => card(k, x, smode)).join('') +
        '</div>';
    });
    shl.innerHTML = h;
    shl.querySelectorAll('canvas[data-pv]').forEach((c) => {
      const q = c.dataset.pv.split(':');
      pvDraw(c, q[0], q[1]);
    });
    shl.scrollTop = sy;
    if (nw) {
      const el = document.getElementById('c-' + nw);
      if (el) el.classList.add('pop');
    }
  }
  shb.addEventListener('click', () => {
    endTry();
    smode = 'shop';
    shop.style.display = 'flex';
    renderShop();
    shb.blur();
  });
  shop.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const a = b.dataset.a;
    let nw = null;
    if (b.id === 'shx') {
      shop.style.display = 'none';
      return;
    }
    if (b.id === 'tb1' || b.id === 'tb2' || b.id === 'tb3') {
      smode = { tb1: 'shop', tb2: 'inv', tb3: 'alb' }[b.id];
      shl.scrollTop = 0;
    } else if (a === 'mas') {
      eq.mascot = b.dataset.i;
      save();
    } else if (a === 'buy') {
      const it = itemOf(b.dataset.k, b.dataset.i),
        pr = it ? priceOf(it) : 0;
      if (it && !own[it[0]] && gold >= pr) {
        gold -= pr;
        own[it[0]] = 1;
        eq[b.dataset.k] = it[0];
        save();
        applyTheme();
        nw = it[0];
        shopFx();
      }
    } else if (a === 'try') {
      tryOn(b.dataset.k, b.dataset.i);
      return;
    } else if (a === 'setb') {
      const S = SETS[+b.dataset.i],
        its = S[2].map(([k, id]) => [k, itemOf(k, id)]),
        un = its.filter(([k, x]) => !own[x[0]]),
        tot = Math.round((un.reduce((q, [k, x]) => q + priceOf(x), 0) * 0.8) / 10) * 10;
      if (un.length && gold >= tot) {
        gold -= tot;
        its.forEach(([k, x]) => {
          own[x[0]] = 1;
          eq[k] = x[0];
        });
        save();
        applyTheme();
        shopFx();
      }
    } else if (a === 'osv') {
      const o = {};
      ['shape', 'color', 'theme', 'hat', 'trail', 'ground', 'conf'].forEach((k) => (o[k] = eq[k]));
      outf[+b.dataset.i] = o;
      save();
    } else if (a === 'owr') {
      const o = outf[+b.dataset.i];
      if (o) {
        Object.keys(o).forEach((k) => {
          if (o[k] === 'auto' || own[o[k]]) eq[k] = o[k];
        });
        save();
        applyTheme();
      }
    } else if (a === 'eq') {
      eq[b.dataset.k] = b.dataset.i;
      save();
      applyTheme();
    }
    renderShop(nw);
  });
  const PT = [0, 2, 4, 2, 5, 4, 2, 1, 0, 2, 4, 3, 5, 4, 2, 0],
    PEN = [0, 2, 4, 7, 9, 12];
  let mg = null,
    sgn = null,
    mgn = null,
    mscene = 'menu';
  function setVol() {
    if (sgn) {
      sgn.gain.value = (CFG.sv / 100) * 1.8;
      mgn.gain.value = (CFG.mv / 100) * 1.8;
    }
  }
  function A() {
    ac = ac || new (window.AudioContext || window.webkitAudioContext)();
    if (ac.state === 'suspended') ac.resume();
    if (!mg) {
      const cp = ac.createDynamicsCompressor();
      cp.threshold.value = -16;
      cp.knee.value = 20;
      cp.ratio.value = 5;
      cp.connect(ac.destination);
      mg = ac.createGain();
      mg.connect(cp);
      sgn = ac.createGain();
      sgn.connect(mg);
      mgn = ac.createGain();
      mgn.connect(mg);
      setVol();
    }
    return ac;
  }
  const MENU = {
    s: [0, 2, 4, 7, 9, 12],
    w: 'sine',
    b: 'triangle',
    r: 196,
    t: 430,
    v: 0.1,
    d: 1,
    p: [0, 2, 4, 2, 5, 3, 1, 4, 2, 0, 3, 5, 4, 2, 1, 0],
    bass: [0, 5, 3, 7],
  };
  const MS = [
    {
      s: [0, 2, 4, 7, 9, 12],
      w: 'triangle',
      b: 'sine',
      r: 262,
      t: 230,
      v: 0.11,
      d: 0.25,
      p: PT,
      bass: [0, 0, 5, 3],
    },
    {
      s: [0, 2, 3, 7, 9, 12],
      w: 'sine',
      b: 'triangle',
      r: 220,
      t: 300,
      v: 0.12,
      d: 0.5,
      p: [0, 3, 2, 4, 1, 3, 2, 0, 4, 3, 5, 3, 2, 1, 2, 0],
      bass: [0, 3, 5, 2],
      bell: 1,
    },
    {
      s: [0, 2, 3, 5, 7, 10],
      w: 'triangle',
      b: 'sine',
      r: 196,
      t: 340,
      v: 0.1,
      d: 0.45,
      p: [0, 2, 1, 3, 2, 4, 3, 1, 0, 2, 4, 2, 3, 1, 2, 0],
      bass: [0, 0, 3, 5],
      rain: 1,
    },
    {
      s: [0, 2, 4, 7, 9, 12],
      w: 'sine',
      b: 'sine',
      r: 392,
      t: 360,
      v: 0.1,
      d: 0.8,
      p: [0, 2, 4, 5, 4, 2, 0, 1, 3, 5, 3, 2, 4, 2, 1, 0],
      bass: [0, 0, 7, 5],
      bell: 1,
    },
    {
      s: [0, 2, 4, 5, 7, 9],
      w: 'sine',
      b: 'triangle',
      r: 330,
      t: 250,
      v: 0.11,
      d: 0.55,
      p: [4, 4, 4, 2, 4, 4, 4, 2, 4, 5, 0, 1, 2, 2, 2, 2],
      bass: [0, 0, 5, 0],
      bell: 1,
    },
    {
      s: [0, 1, 4, 5, 7, 8],
      w: 'square',
      b: 'triangle',
      r: 196,
      t: 260,
      v: 0.06,
      d: 0.18,
      p: [0, 1, 2, 1, 3, 2, 1, 0, 4, 3, 2, 1, 0, 2, 1, 0],
      bass: [0, 0, 1, 0],
    },
    {
      s: [0, 1, 3, 5, 6, 8],
      w: 'sawtooth',
      b: 'square',
      r: 110,
      t: 200,
      v: 0.05,
      d: 0.2,
      p: [0, 0, 2, 0, 3, 0, 2, 0, 1, 1, 3, 1, 4, 1, 3, 1],
      bass: [0, 0, 1, 0],
      perc: 1,
    },
    {
      s: [0, 3, 5, 7, 10, 12],
      w: 'square',
      b: 'sawtooth',
      r: 220,
      t: 210,
      v: 0.05,
      d: 0.16,
      p: PT,
      bass: [0, 3, 5, 3],
      perc: 1,
    },
    {
      s: [0, 2, 5, 7, 9, 14],
      w: 'sine',
      b: 'sine',
      r: 174,
      t: 420,
      v: 0.1,
      d: 1,
      p: [0, 2, 4, 1, 3, 5, 2, 4, 1, 3, 0, 2, 5, 3, 1, 4],
      bass: [0, 7, 5, 3],
      bell: 1,
    },
    {
      s: [0, 2, 4, 7, 9, 12],
      w: 'triangle',
      b: 'sine',
      r: 247,
      t: 280,
      v: 0.1,
      d: 0.6,
      p: [0, 1, 2, 3, 4, 3, 2, 1, 0, 2, 4, 5, 4, 2, 1, 0],
      bass: [0, 0, 5, 7],
    },
    {
      s: [0, 2, 4, 7, 9, 12],
      w: 'triangle',
      b: 'triangle',
      r: 294,
      t: 240,
      v: 0.11,
      d: 0.5,
      p: [0, 2, 4, 5, 4, 2, 4, 5, 4, 2, 0, 2, 4, 5, 4, 2],
      bass: [0, 5, 0, 7],
      bell: 1,
    },
  ];
  function mosc(a, k, w, f, v, d, dst) {
    const o = a.createOscillator(),
      g = a.createGain();
    o.type = w;
    o.frequency.value = f;
    g.gain.setValueAtTime(v, k);
    g.gain.exponentialRampToValueAtTime(0.0001, k + d);
    o.connect(g);
    g.connect(dst);
    o.start(k);
    o.stop(k + d + 0.05);
  }
  function mstep() {
    try {
      if (!CFG.mv) {
        mi++;
        return;
      }
      const a = A(),
        k = a.currentTime,
        m = mscene === 'menu',
        S = m ? MENU : MS[mscene] || MS[0],
        tr_ = m ? 0 : [0, 0, 2, 5][Math.min(3, Math.floor(n / 12))],
        r = S.r * Math.pow(2, m ? 0 : ((lvl - 1) % 12) / 24),
        p = S.p[mi % 16],
        f = r * Math.pow(2, (S.s[p % 6] + tr_) / 12);
      mosc(a, k, S.w, f, S.v, S.d, mgn);
      if (mi % 4 === 0)
        mosc(
          a,
          k,
          S.b,
          (r / 2) * Math.pow(2, (S.bass[(mi >> 2) % 4] + tr_) / 12),
          S.v * 1.5,
          0.95,
          mgn,
        );
      if (S.bell && mi % 4 === 2) mosc(a, k, 'sine', f * 2, S.v * 0.7, 1.1, mgn);
      if (S.perc && mi % 2 === 1) mosc(a, k, 'square', 6500 + RN(mi) * 2000, 0.018, 0.04, mgn);
      if (S.rain && mi % 2 === 0) mosc(a, k, 'sawtooth', 2600 + RN(mi) * 1400, 0.012, 0.05, mgn);
      mi++;
    } catch (e) {}
  }
  const mtempo = () => {
    const m = mscene === 'menu',
      S = m ? MENU : MS[mscene] || MS[0];
    return Math.max(150, S.t - (m ? 0 : n * 2));
  };
  function startMusic() {
    if (mus && !mt && !document.hidden) {
      try {
        A();
      } catch (e) {}
      mt = 1;
      (function L() {
        if (!mt) return;
        mstep();
        mt = setTimeout(L, mtempo());
      })();
    }
  }
  function stopMusic() {
    clearTimeout(mt);
    mt = 0;
  }
  mb.addEventListener('click', () => {
    mus = !mus;
    mb.style.opacity = mus ? 1 : 0.45;
    mus ? startMusic() : stopMusic();
    mb.blur();
  });
  document.addEventListener('visibilitychange', () =>
    document.hidden ? stopMusic() : startMusic(),
  );
  const ANI = ['🐻', '🐰', '🦊', '🐼', '🐸', '🐯', '🦄', '🐙'];
  const STK =
    '🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦆 🦉 🦄 🐝 🦋 🐞 🐢 🐙 🦀 🐬 🐳 🦈 🐘 🦒 🦓 🦔 🦫 🦥 🦦 🦘 🦜 🦚 🦩 🐊 🐌 🦖 🐲 🌵 🍄 🌻 🍎 🍓'.split(
      ' ',
    );

  function say(x) {
    if (!sound || !CFG.say) return;
    try {
      if (!('speechSynthesis' in window)) return;
      const u = new SpeechSynthesisUtterance(x);
      u.text = tr(x);
      u.lang = CFG.lang === 'en' ? 'en-US' : 'tr-TR';
      u.rate = 1.05;
      speechSynthesis.cancel();
      speechSynthesis.speak(u);
    } catch (e) {}
  }
  function burst(x, y) {
    for (let i = 0; i < (CFG.lite ? 5 : 16); i++)
      parts.push({
        x: x,
        y: y,
        vx: (Math.random() - 0.5) * 260,
        vy: -120 - Math.random() * 160,
        l: 0.7 + Math.random() * 0.4,
        h: Math.random() * 360,
      });
  }
  const LG = ['Çaylak', 'Bronz', 'Gümüş', 'Altın', 'Platin', 'Elmas', 'Şampiyon', 'Efsane'],
    LGI = ['🌱', '🥉', '🥈', '🥇', '💠', '💎', '👑', '🔥'];
  const pf = document.getElementById('pf'),
    pl = document.getElementById('pl'),
    pg = document.getElementById('pg'),
    pfb = document.getElementById('pfb');
  let pm = 'pro',
    spinning = false,
    rot = 0;
  const lgi = (t) => Math.min(LG.length - 1, Math.floor(t / 100)),
    me = () => PL.find((q) => q.id === pid);
  const PRZ = [
    [
      '🪙100',
      () => {
        gold += 100;
      },
    ],
    [
      '🪙300',
      () => {
        gold += 300;
      },
    ],
    [
      '🛡️',
      () => {
        shield = Math.min(3, shield + 1);
      },
    ],
    [
      '🎁',
      () => {
        const f = STK.map((e, i) => i).filter((i) => !stk[i]);
        if (f.length) stk[f[Math.floor(Math.random() * f.length)]] = 1;
        else gold += 150;
      },
    ],
    [
      '🪙200',
      () => {
        gold += 200;
      },
    ],
    [
      '🪙500',
      () => {
        gold += 500;
      },
    ],
    [
      '🎡+1',
      () => {
        stt.sp++;
      },
    ],
    [
      '🪙1000',
      () => {
        gold += 1000;
      },
    ],
  ];
  function lockUi() {
    ['nx', 'p10'].forEach((i) => {
      const b = document.getElementById(i);
      b.disabled = lvl >= mx;
      b.style.opacity = lvl >= mx ? 0.35 : 1;
    });
  }
  function renderPf() {
    if (spinning) return;
    {
      const w = document.getElementById('wm');
      if (w && pm !== 'spin') w.remove();
    }
    for (const k of TABS) document.getElementById('pt' + k).className = pm === k ? 'on' : '';
    {
      const at = document.getElementById('pt' + pm);
      if (at && at.scrollIntoView) at.scrollIntoView({ inline: 'center', block: 'nearest' });
    }
    pg.textContent = '🏆 ' + tro + '  ·  🎡 ' + stt.sp + ' çark hakkı';
    let h = '';
    if (pm === 'pro') {
      const m = me(),
        l = lgi(tro),
        LC = [
          '#8fa3b8',
          '#cd7f32',
          '#b8c4d0',
          '#ffd23f',
          '#6fe0e0',
          '#6ec6ff',
          '#b36bff',
          '#ff6b3d',
        ],
        ck = kingOf(lvl),
        en = CFG.lang === 'en',
        STT = [
          ['🗼', 'Kazanılan Bölüm', stt.w, '#60a5fa'],
          ['🏆', 'Kupa', tro, '#fbbf24'],
          ['⭐', 'En Yüksek Puan', best, '#f472b6'],
          ['🎯', 'Mükemmel Atış', stt.p, '#34d399'],
          ['🧱', 'Toplam Kat', stt.f, '#a78bfa'],
          ['🖼️', 'Çıkartma', Object.keys(stk).length + '/' + STK.length, '#fb923c'],
          ['🌟', 'Yıldız', stt.sr || 0, '#facc15'],
          ['🐣', 'Maskot', EV[stg()], '#2dd4bf'],
        ],
        nu = ACH.filter((q) => q[2]()).length;
      h =
        '<div class="pcd" style="--lc:' +
        LC[l] +
        '"><div class="pav"><button data-a="av" aria-label="Avatarı değiştir">' +
        m.a +
        '</button><span class="plb">' +
        LGI[l] +
        '</span></div><br><input id="pn" value="' +
        esc(m.n) +
        '" maxlength="12" aria-label="İsim"><div class="ptt">' +
        LG[l] +
        ' Kuleci</div><div class="bar"><i style="width:' +
        (tro % 100) +
        '%"></i></div><small>Sonraki lig: ' +
        LG[Math.min(LG.length - 1, l + 1)] +
        ' (' +
        tro +
        '/' +
        (Math.floor(tro / 100) + 1) * 100 +
        ' 🏆)</small></div>' +
        '<div class="pkd"><div>' +
        EMO[KING[ck][2]] +
        ' <b>' +
        KING[ck][en ? 1 : 0] +
        '</b></div><small>' +
        LN('Bölüm ', 'Level ') +
        lvl +
        ' / 500</small><div class="bar"><i style="width:' +
        lvl / 5 +
        '%"></i></div></div>' +
        '<div class="sg">' +
        STT.map(
          (c) =>
            '<div class="sc" style="--c:' +
            c[3] +
            '"><span>' +
            c[0] +
            '</span><b>' +
            c[2] +
            '</b><small>' +
            c[1] +
            '</small></div>',
        ).join('') +
        '</div>' +
        '<h3>🏅 ' +
        LN('Rozetler', 'Badges') +
        ' (' +
        nu +
        '/' +
        ACH.length +
        ')</h3><div class="pbd">' +
        ACH.map(
          (q) => '<span class="' + (q[2]() ? 'on' : '') + '">' + (q[2]() ? '🏅' : '🔒') + '</span>',
        ).join('') +
        '</div>';
    } else if (pm === 'rank') {
      h =
        '<h3>Sıralama (bu telefondaki profiller)</h3>' +
        PL.map((q) => [q, q.id === pid ? tro : +rd(q.id).t || 0])
          .sort((a, b) => b[1] - a[1])
          .map(
            (x, i) =>
              '<div class="r"><span>' +
              (i + 1) +
              '.' +
              ' ' +
              x[0].a +
              ' ' +
              escT(x[0].n) +
              (x[0].id === pid ? ' (sen)' : '') +
              '</span><b>' +
              LGI[lgi(x[1])] +
              ' ' +
              x[1] +
              ' 🏆</b></div>',
          )
          .join('');
    } else if (VIEWS[pm]) h = VIEWS[pm]();
    else if (pm === 'spin') {
      const WN = ['100', '300', 'Kalkan', 'Sürpriz', '200', '500', '+1 🎡', '1000'];
      h =
        '<h3 style="text-align:center;margin-bottom:0">🎡 ' +
        LN('Şans Çarkı', 'Wheel of Fortune') +
        '</h3><div id="ww"><div id="wr2">' +
        Array.from(
          { length: 16 },
          (_, i) =>
            '<i style="transform:rotate(' +
            i * 22.5 +
            'deg) translateY(-136px);animation-delay:' +
            (i % 2) * 0.5 +
            's"></i>',
        ).join('') +
        '</div><div id="wp">▼</div><div id="wh" style="transform:rotate(' +
        rot +
        'deg)">' +
        PRZ.map((q, i) => {
          const a = ((i * 45 + 22.5) * Math.PI) / 180;
          return (
            '<span style="left:' +
            (50 + 34 * Math.sin(a)) +
            '%;top:' +
            (50 - 34 * Math.cos(a)) +
            '%;transform:translate(-50%,-50%) rotate(' +
            (i * 45 + 22.5) +
            'deg)"><em>' +
            WE[i] +
            '</em><b>' +
            WN[i] +
            '</b></span>'
          );
        }).join('') +
        '<div id="whub">🎡</div></div></div><div style="text-align:center"><button data-a="spin" id="spb"' +
        (stt.sp < 1 ? ' disabled' : '') +
        '>' +
        LN('ÇEVİR', 'SPIN') +
        '<small>' +
        LN(stt.sp + ' hak', stt.sp + ' left') +
        '</small></button></div><p style="text-align:center"><small>Her yeni ligde çark hakkı kazanırsın.</small></p>';
    } else {
      h =
        '<h3>Profiller</h3>' +
        PL.map(
          (q) =>
            '<div class="r"><span>' +
            q.a +
            ' ' +
            escT(q.n) +
            '</span><span><button data-a="sel" data-i="' +
            q.id +
            '"' +
            (q.id === pid ? ' disabled>Seçili ✓' : '>Seç') +
            '</button> ' +
            (PL.length > 1
              ? '<button data-a="del" data-i="' +
                q.id +
                '">' +
                (delC === q.id ? 'Emin misin? Sil' : '🗑️') +
                '</button>'
              : '') +
            '</span></div>',
        ).join('') +
        '<p><button data-a="new"' +
        (PL.length >= 6 ? ' disabled' : '') +
        '>➕ Yeni profil</button></p><small>Profiller bu telefonda saklanır (en fazla 6).</small>';
    }
    pl.innerHTML = h;
    if (pm === 'map') {
      const c = pl.querySelector('.nd.cur,.nd.sel');
      if (c)
        pl.scrollTop = Math.max(
          0,
          c.getBoundingClientRect().top - pl.getBoundingClientRect().top + pl.scrollTop - 200,
        );
    }
  }
  const WE = ['🪙', '🪙', '🛡️', '🎁', '🪙', '🪙', '🎡', '🪙'],
    WP = [
      ['+100 altın', '+100 gold'],
      ['+300 altın', '+300 gold'],
      ['Kalkan +1', 'Shield +1'],
      ['Sürpriz çıkartma / altın', 'Surprise sticker / gold'],
      ['+200 altın', '+200 gold'],
      ['+500 altın', '+500 gold'],
      ['Bir çark hakkı daha', 'One more spin'],
      ['+1000 altın', '+1000 gold'],
    ];
  function winShow(i) {
    const d = document.createElement('div');
    d.id = 'wm';
    d.innerHTML =
      '<div class="wmc"><div class="wme">' +
      WE[i] +
      '</div><b>' +
      LN('Kazandın!', 'You won!') +
      '</b><span>' +
      WP[i][CFG.lang === 'en' ? 1 : 0] +
      '</span><button>' +
      LN('Tamam', 'OK') +
      '</button></div>';
    pf.appendChild(d);
    homeFx(pf);
    d.addEventListener('click', () => d.remove());
  }
  function spin() {
    if (spinning || stt.sp < 1) return;
    stt.sp--;
    spinning = true;
    const i = Math.floor(Math.random() * 8);
    rot = (Math.floor(rot / 360) + 5) * 360 + 360 - (i * 45 + 22.5);
    document.querySelector('[data-a=spin]').disabled = true;
    document.getElementById('wh').style.transform = 'rotate(' + rot + 'deg)';
    for (let k = 0; k < 28; k++)
      setTimeout(
        () => beep(520 + (k % 2) * 90, 0.03, 'square', 0.05),
        3200 * (1 - Math.pow(1 - k / 28, 2.2)),
      );
    setTimeout(() => {
      PRZ[i][1]();
      spinning = false;
      save();
      [523, 659, 784, 1047, 1319].forEach((f, q) =>
        setTimeout(() => beep(f, 0.2, 'triangle', 0.1), q * 90),
      );
      renderPf();
      winShow(i);
    }, 3300);
  }
  function swP() {
    svPL();
    loadP();
    applyTheme();
    st = 'ready';
    total = 0;
    reset();
    pm = 'pro';
  }
  pf.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || (b.parentElement && b.parentElement.id === 'bf')) return;
    const a = b.dataset.a,
      id = b.id;
    if (id === 'pfx') {
      pf.style.display = 'none';
      mapK = -1;
      return;
    }
    if (id && id.startsWith('pt')) {
      pm = id.slice(2);
      delC = null;
      if (pm === 'map') mapK = -1;
    } else if (a === 'av') {
      const AV = ANI.concat(STK.filter((x, i) => stk[i])),
        m = me();
      m.a = AV[(AV.indexOf(m.a) + 1) % AV.length];
      svPL();
    } else if (a === 'new' && PL.length < 6) {
      save();
      const q = {
        id: 'p' + Date.now().toString(36),
        n: LN('Oyuncu ', 'Player ') + (PL.length + 1),
        a: ANI[PL.length % ANI.length],
      };
      PL.push(q);
      pid = q.id;
      swP();
    } else if (a === 'sel' && b.dataset.i !== pid) {
      save();
      pid = b.dataset.i;
      swP();
    } else if (a === 'del') {
      const i = b.dataset.i;
      if (delC !== i) delC = i;
      else {
        delP(i);
        delC = null;
      }
    } else if (a === 'mk') {
      mapK = Math.max(0, Math.min(Math.floor((mx - 1) / 25), mapK + +b.dataset.i));
    } else if (a === 'rd') {
      storyShow(b.dataset.i === 'w' ? 'w' : +b.dataset.i);
      return;
    } else if (a === 'duo') {
      const g = (x) => (document.getElementById(x).value || '').trim().slice(0, 12);
      duo = {
        n: [g('d1') || LN('Oyuncu 1', 'Player 1'), g('d2') || LN('Oyuncu 2', 'Player 2')],
        s: [[], []],
        p: 0,
        last: [0, 0],
        done: 0,
      };
      shield = 1;
      total = 0;
      st = 'ready';
      reset();
      pf.style.display = 'none';
      return;
    } else if (a === 'spin') {
      spin();
      return;
    } else if (a === 'go') {
      lvl = +b.dataset.i;
      total = 0;
      st = 'ready';
      hm = false;
      mapK = -1;
      reset();
      save();
      pf.style.display = 'none';
      return;
    } else if (a === 'cfg') cyc(b.dataset.k);
    else if (a === 'cl') cl(+b.dataset.i);
    else if (a === 'bl') {
      balloons();
      return;
    } else if (a === 'ob') {
      pf.style.display = 'none';
      obShow(1);
      return;
    } else if (a === 'bk') {
      bk();
      return;
    } else if (a === 'rs') {
      rs();
      return;
    }
    renderPf();
  });
  pf.addEventListener('change', (e) => {
    if (e.target.id === 'pn') {
      me().n = e.target.value.trim().slice(0, 12) || LN('Oyuncu', 'Player');
      svPL();
    }
  });
  pfb.addEventListener('click', () => {
    endTry();
    pm = 'pro';
    pf.style.display = 'flex';
    renderPf();
    pfb.blur();
  });
  const TABS = ['pro', 'map', 'rank', 'spin', 'ball', 'task', 'ach', 'story', 'duo', 'set', 'who'];
  const SCL = [
    [0, 2, 4, 7, 9, 12],
    [0, 3, 5, 7, 10, 12],
    [0, 2, 4, 6, 7, 9],
    [0, 1, 5, 7, 8, 12],
  ];
  const ENV = [
      ['#8fd3ff', '#e8f7d4', '#25324a'],
      ['#9ad7a0', '#2d6a4f', '#f4fff2'],
      ['#7a8ea3', '#34465a', '#eef4ff'],
      ['#cfe8ff', '#f6fbff', '#16324f'],
      ['#0b1030', '#2b1b5a', '#fff7d6'],
      ['#ffd08a', '#f08a4b', '#4a2410'],
      ['#2a0707', '#b23a0a', '#fff1e6'],
      ['#3a1f6e', '#ff8fa3', '#ffffff'],
      ['#0a0020', '#2a0a4a', '#f4efff'],
      ['#8be0ff', '#0a6aa6', '#04243d'],
      ['#ffd6a5', '#ff9aa2', '#4a2c40'],
    ],
    SCN = ENV,
    SCN_N = [];
  const RN = (i) => {
    const x = Math.sin(i * 127.1) * 43758.5;
    return x - Math.floor(x);
  };
  const PY = (f) => cam * f;
  function cloud(x, y, s, a, c) {
    ctx.fillStyle = c || '#fff';
    ctx.globalAlpha = a;
    ctx.beginPath();
    ctx.arc(x, y, 14 * s, 0, 6.3);
    ctx.arc(x + 15 * s, y - 9 * s, 18 * s, 0, 6.3);
    ctx.arc(x + 34 * s, y, 14 * s, 0, 6.3);
    ctx.arc(x + 17 * s, y + 5 * s, 16 * s, 0, 6.3);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  function clouds(n, y0, sp, c, a, f, s0) {
    for (let i = 0; i < n; i++) {
      const s = (s0 || 1) * (0.7 + RN(i + 5) * 0.8),
        x = ((RN(i + 1) * (W + 160) + t * sp * (0.5 + RN(i + 9))) % (W + 160)) - 80;
      cloud(x, y0 + RN(i + 3) * 70 + PY(f), s, a, c);
    }
  }
  function ridge(c, base, amp, f, sp, seed, sharp) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(0, H + 20);
    const oy = PY(f);
    for (let x = 0; x <= W + 12; x += 12) {
      const v =
        Math.sin((x + t * sp) / (46 + seed * 11)) * 0.6 +
        Math.sin((x * 1.7 + seed * 37 + t * sp) / 31) * 0.4;
      ctx.lineTo(x, base + oy + (sharp ? -Math.abs(v) : v) * amp);
    }
    ctx.lineTo(W, H + 20);
    ctx.closePath();
    ctx.fill();
  }
  function pines(c, base, f, size, gap, snow) {
    const oy = PY(f);
    for (let x = -8; x < W + 24; x += gap) {
      const hh = size * (0.7 + RN(x * 0.31 + base) * 0.6),
        y = base + oy;
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.moveTo(x, y - hh);
      ctx.lineTo(x + hh * 0.3, y - hh * 0.55);
      ctx.lineTo(x + hh * 0.18, y - hh * 0.55);
      ctx.lineTo(x + hh * 0.38, y - hh * 0.2);
      ctx.lineTo(x + hh * 0.2, y - hh * 0.2);
      ctx.lineTo(x + hh * 0.45, y);
      ctx.lineTo(x - hh * 0.45, y);
      ctx.lineTo(x - hh * 0.2, y - hh * 0.2);
      ctx.lineTo(x - hh * 0.38, y - hh * 0.2);
      ctx.lineTo(x - hh * 0.18, y - hh * 0.55);
      ctx.lineTo(x - hh * 0.3, y - hh * 0.55);
      ctx.closePath();
      ctx.fill();
      if (snow) {
        ctx.fillStyle = 'rgba(255,255,255,.88)';
        ctx.beginPath();
        ctx.moveTo(x, y - hh);
        ctx.lineTo(x + hh * 0.15, y - hh * 0.7);
        ctx.lineTo(x - hh * 0.15, y - hh * 0.7);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  function flakes(n, sz, sp, a) {
    ctx.fillStyle = '#fff';
    ctx.globalAlpha = a;
    for (let i = 0; i < n; i++) {
      const x = (RN(i) * W + Math.sin(t * 0.8 + i) * 14 + W) % W,
        y = (RN(i + 50) * H + t * sp * (0.6 + RN(i + 7) * 0.8)) % H;
      ctx.beginPath();
      ctx.arc(x, y, sz * (0.6 + RN(i + 3) * 0.8), 0, 6.3);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  function rainDrops(n, len, sp, c, a) {
    ctx.strokeStyle = c;
    ctx.globalAlpha = a;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    for (let i = 0; i < n; i++) {
      const x = RN(i) * (W + 60) - 10,
        y = (RN(i + 40) * H + t * sp * (0.8 + RN(i + 7) * 0.4)) % H;
      ctx.moveTo(x, y);
      ctx.lineTo(x - len * 0.25, y + len);
    }
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  function embers(n, c) {
    ctx.fillStyle = c;
    for (let i = 0; i < n; i++) {
      const y = H - ((t * (30 + RN(i) * 50) + RN(i + 3) * H) % H),
        x = RN(i + 9) * W + Math.sin(t * 2 + i) * 12;
      ctx.globalAlpha = Math.min(1, (y / H) * 1.6) * 0.9;
      ctx.fillRect(x, y, 2.5, 2.5);
    }
    ctx.globalAlpha = 1;
  }
  function glow(x, y, r, c0, c1) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  function stars(n) {
    ctx.fillStyle = '#fff';
    for (let i = 0; i < n; i++) {
      ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * 2 + i));
      ctx.fillRect(RN(i) * W, (RN(i + 99) * H + cam * (0.04 + RN(i) * 0.06)) % H, 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  function skyline(c, base, f, hmax, wmin, seed, win, ant) {
    const oy = PY(f),
      pos = [];
    ctx.fillStyle = c;
    let x = -10,
      i = 0;
    while (x < W + 20) {
      const w = wmin + RN(i + seed) * 26,
        h = hmax * (0.35 + RN(i + seed + 30) * 0.65);
      ctx.fillRect(x, base + oy - h, w, h + 60);
      pos.push([x, base + oy - h, w, h]);
      x += w + RN(i + seed + 60) * 4;
      i++;
    }
    if (win) {
      ctx.fillStyle = '#ffd166';
      ctx.globalAlpha = 0.9;
      pos.forEach(([bx, by, bw, bh], j) => {
        for (let yy = by + 6; yy < by + bh - 4; yy += 12)
          for (let xx = bx + 4; xx < bx + bw - 5; xx += 9)
            if (Math.sin(t * 0.35 + j * 7 + xx * 3.1 + yy * 1.7) > -0.15)
              ctx.fillRect(xx, yy, 3.5, 5);
      });
      ctx.globalAlpha = 1;
    }
    if (ant)
      pos.forEach(([bx, by, bw], j) => {
        if (j % 4 === 0) {
          ctx.fillStyle = c;
          ctx.fillRect(bx + bw / 2 - 1, by - 16, 2, 16);
          if (Math.sin(t * 3 + j) > 0) {
            ctx.fillStyle = '#ff3b3b';
            ctx.fillRect(bx + bw / 2 - 2, by - 19, 4, 4);
          }
        }
      });
  }
  function scn(k) {
    if (CFG.lite) return;
    ctx.save();
    ctx.fillStyle = '#fff';
    for (let i = 0; i < 6; i++) {
      ctx.globalAlpha = 0.07 + 0.04 * Math.sin(t + i);
      ctx.beginPath();
      ctx.arc(
        RN(i + 40) * W,
        (((RN(i + 60) * H - t * (4 + RN(i) * 6) + cam * 0.1) % H) + H) % H,
        14 + RN(i + 7) * 22,
        0,
        6.3,
      );
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    if (k === 0) {
      glow(70, 120 + PY(0.03), 150, 'rgba(255,244,180,.95)', 'rgba(255,244,180,0)');
      ctx.fillStyle = '#fff6b0';
      ctx.beginPath();
      ctx.arc(70, 120 + PY(0.03), 28, 0, 6.3);
      ctx.fill();
      clouds(4, 40, 6, '#fff', 0.85, 0.04);
      ridge('#a6dca0', H - 190, 34, 0.05, 6, 1);
      ridge('#7cc67f', H - 130, 30, 0.1, 10, 2);
      ridge('#58ad62', H - 70, 26, 0.18, 16, 3);
      for (let i = 0; i < 18; i++) {
        ctx.fillStyle = ['#ff7aa8', '#ffd23f', '#fff', '#b388ff'][i % 4];
        ctx.beginPath();
        ctx.arc(RN(i) * W, H - 60 + RN(i + 7) * 50 + PY(0.18), 2.6, 0, 6.3);
        ctx.fill();
      }
      for (let i = 0; i < 3; i++)
        tx(
          '🦋',
          ((t * 20 * (1 + i * 0.3) + i * 120) % (W + 40)) - 20,
          H * 0.55 + Math.sin(t * 2 + i) * 30 + i * 40,
          18,
          '#000',
        );
    } else if (k === 1) {
      glow(W * 0.7, 40, 220, 'rgba(255,255,200,.35)', 'rgba(255,255,200,0)');
      ctx.fillStyle = 'rgba(255,255,220,.07)';
      for (let i = 0; i < 4; i++) {
        const x = 40 + i * 95 + Math.sin(t * 0.3 + i) * 12;
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x + 40, 0);
        ctx.lineTo(x - 50, H);
        ctx.lineTo(x - 110, H);
        ctx.closePath();
        ctx.fill();
      }
      pines('#3f8f5f', H - 210, 0.05, 110, 30);
      pines('#2a7048', H - 150, 0.1, 140, 38);
      pines('#16482e', H - 80, 0.18, 170, 50);
      for (let i = 0; i < 14; i++) {
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 3 + i);
        ctx.fillStyle = '#ffeb7a';
        ctx.beginPath();
        ctx.arc(RN(i) * W + Math.sin(t + i) * 8, H * 0.35 + RN(i + 5) * H * 0.5, 2.2, 0, 6.3);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (let i = 0; i < 3; i++)
        tx(
          '🍃',
          (RN(i + 4) * W + Math.sin(t + i) * 20 + W) % W,
          (t * 25 * (0.6 + RN(i)) + RN(i + 8) * H) % H,
          16,
          '#000',
        );
    } else if (k === 2) {
      clouds(5, 0, 10, '#3a4a5c', 0.95, 0.03, 1.7);
      clouds(4, 60, 14, '#4a5b6e', 0.9, 0.06, 1.4);
      ridge('#44566a', H - 160, 24, 0.06, 4, 4);
      ridge('#2e3e50', H - 100, 20, 0.12, 6, 5);
      ridge('#1f2d3b', H - 50, 16, 0.2, 8, 6);
      rainDrops(70, 18, 900, '#cfe3ff', 0.5);
      ctx.strokeStyle = 'rgba(200,225,255,.4)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 5; i++) {
        const ph = (t * 0.9 + i * 0.37) % 1;
        ctx.globalAlpha = 1 - ph;
        ctx.beginPath();
        ctx.ellipse(30 + i * 75, H - 18 + PY(0.2), 4 + ph * 18, 1.5 + ph * 5, 0, 0, 6.3);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
      const ph = t % 8;
      if (ph < 0.18) {
        ctx.fillStyle = 'rgba(255,255,255,' + 0.4 * (1 - ph / 0.18) + ')';
        ctx.fillRect(0, 0, W, H);
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(250, 0);
        ctx.lineTo(235, 60);
        ctx.lineTo(255, 70);
        ctx.lineTo(225, 150);
        ctx.stroke();
      }
    } else if (k === 3) {
      glow(260, 90, 170, 'rgba(255,255,255,.7)', 'rgba(255,255,255,0)');
      ridge('#eef6ff', H - 240, 70, 0.04, 2, 7, true);
      ridge('#bcd9f2', H - 195, 55, 0.07, 3, 8, true);
      pines('#4b8a72', H - 125, 0.12, 120, 34, true);
      ridge('#ffffff', H - 70, 22, 0.2, 0, 9);
      pines('#2d6a4f', H - 62, 0.2, 90, 52, true);
      flakes(26, 1.6, 40, 0.7);
      flakes(16, 3.2, 95, 0.95);
    } else if (k === 4) {
      stars(60);
      glow(290, 90, 90, 'rgba(255,250,220,.8)', 'rgba(255,250,220,0)');
      ctx.fillStyle = '#fff8dc';
      ctx.beginPath();
      ctx.arc(290, 90, 22, 0, 6.3);
      ctx.fill();
      for (let b = 0; b < 3; b++) {
        const ph = (t * 0.45 + b * 0.37) % 1,
          cy0 = Math.floor(t * 0.45 + b * 0.37),
          cx = 50 + ((b * 131 + cy0 * 57) % 260),
          cy = 70 + ((b * 77 + cy0 * 43) % 130),
          R = ph * 75;
        if (ph < 0.85) {
          ctx.globalAlpha = 1 - ph;
          ctx.strokeStyle = 'hsl(' + ((b * 110 + cy0 * 57) % 360) + ' 90% 65%)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          for (let a = 0; a < 14; a++) {
            const an = (a / 14) * 6.283;
            ctx.moveTo(cx + Math.cos(an) * R * 0.55, cy + Math.sin(an) * R * 0.55);
            ctx.lineTo(cx + Math.cos(an) * R, cy + Math.sin(an) * R);
          }
          ctx.stroke();
        }
      }
      ctx.globalAlpha = 1;
      ridge('#1d2b73', H - 170, 28, 0.05, 0, 10);
      ridge('#162058', H - 110, 24, 0.1, 0, 11);
      pines('#0e1a45', H - 70, 0.18, 110, 60);
      for (let i = 0; i < 26; i++) {
        ctx.fillStyle = 'hsl(' + ((i * 47) % 360) + ' 90% 65%)';
        ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 4 + i * 2);
        ctx.beginPath();
        ctx.arc(RN(i) * W, H - 70 + PY(0.18) - RN(i + 3) * 90, 2.3, 0, 6.3);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      flakes(30, 2, 40, 0.8);
    } else if (k === 5) {
      glow(250, 150 + PY(0.03), 230, 'rgba(255,240,170,.9)', 'rgba(255,240,170,0)');
      ctx.fillStyle = '#fff2b0';
      ctx.beginPath();
      ctx.arc(250, 150 + PY(0.03), 34, 0, 6.3);
      ctx.fill();
      ridge('#f4b66f', H - 200, 26, 0.05, 3, 12);
      ridge('#e29a55', H - 140, 30, 0.1, 6, 13);
      ridge('#c8803f', H - 80, 28, 0.18, 9, 14);
      ctx.fillStyle = '#2f7a3a';
      for (let i = 0; i < 4; i++) {
        const x = 40 + i * 95 + RN(i) * 20,
          y = H - 70 + PY(0.18) + 10,
          hh = 40 + RN(i + 3) * 24;
        ctx.fillRect(x - 4, y - hh, 8, hh);
        ctx.fillRect(x - 14, y - hh * 0.65, 5, hh * 0.3);
        ctx.fillRect(x - 14, y - hh * 0.65, 10, 4);
        ctx.fillRect(x + 9, y - hh * 0.8, 5, hh * 0.3);
        ctx.fillRect(x + 4, y - hh * 0.8, 10, 4);
      }
      ctx.strokeStyle = 'rgba(255,235,190,.35)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let i = 0; i < 18; i++) {
        const y = RN(i) * H,
          x = ((t * 140 * (1 + RN(i)) + RN(i + 5) * W) % (W + 80)) - 40;
        ctx.moveTo(x, y);
        ctx.lineTo(x + 30, y + 2);
      }
      ctx.stroke();
    } else if (k === 6) {
      glow(W / 2, H - 120 + PY(0.05), 300, 'rgba(255,120,30,.55)', 'rgba(255,120,30,0)');
      const vx = W * 0.35,
        oy = PY(0.06);
      ctx.fillStyle = '#1a0606';
      ctx.beginPath();
      ctx.moveTo(vx - 170, H + 10);
      ctx.lineTo(vx - 30, H - 210 + oy);
      ctx.lineTo(vx + 30, H - 210 + oy);
      ctx.lineTo(vx + 170, H + 10);
      ctx.fill();
      glow(vx, H - 212 + oy, 55, 'rgba(255,170,50,.95)', 'rgba(255,170,50,0)');
      ctx.strokeStyle = '#ff7a1a';
      ctx.lineWidth = 3;
      ctx.globalAlpha = 0.7 + 0.3 * Math.sin(t * 3);
      ctx.beginPath();
      ctx.moveTo(vx - 8, H - 208 + oy);
      ctx.lineTo(vx - 40, H - 120 + oy);
      ctx.lineTo(vx - 70, H - 40 + oy);
      ctx.moveTo(vx + 10, H - 208 + oy);
      ctx.lineTo(vx + 34, H - 130 + oy);
      ctx.lineTo(vx + 60, H - 60 + oy);
      ctx.stroke();
      ctx.globalAlpha = 1;
      clouds(3, 10, 8, '#2a1414', 0.7, 0.03, 1.8);
      ridge('#2a0a0a', H - 120, 30, 0.1, 0, 15, true);
      ridge('#150404', H - 60, 26, 0.18, 0, 16, true);
      ctx.fillStyle = 'rgba(255,106,0,' + (0.75 + 0.2 * Math.sin(t * 5)) + ')';
      ctx.beginPath();
      ctx.moveTo(0, H);
      for (let x = 0; x <= W + 10; x += 10)
        ctx.lineTo(x, H - 26 + PY(0.2) + Math.sin(x / 18 + t * 2) * 4);
      ctx.lineTo(W, H);
      ctx.fill();
      embers(40, '#ffb347');
    } else if (k === 7) {
      glow(W * 0.7, H * 0.45, 250, 'rgba(255,200,160,.5)', 'rgba(255,200,160,0)');
      ctx.fillStyle = '#fff0e0';
      ctx.beginPath();
      ctx.arc(70, 100, 24, 0, 6.3);
      ctx.fill();
      skyline('#4a2d85', H - 190, 0.05, 170, 22, 1, false, false);
      skyline('#2f1d63', H - 130, 0.1, 200, 26, 2, true, false);
      skyline('#1b1140', H - 60, 0.18, 240, 30, 3, true, true);
      for (let i = 0; i < 5; i++) {
        const x =
          ((((t * (50 + i * 18) * (i % 2 ? 1 : -1) + i * 90) % (W + 40)) + W + 40) % (W + 40)) - 20;
        ctx.fillStyle = i % 2 ? '#ffd166' : '#ff4d4d';
        ctx.fillRect(x, H - 16 + PY(0.2) + (i % 2) * 4, 6, 3);
      }
    } else if (k === 8) {
      stars(90);
      glow(90, H * 0.3, 200, 'rgba(160,90,255,.35)', 'rgba(160,90,255,0)');
      glow(290, H * 0.6, 220, 'rgba(40,200,220,.25)', 'rgba(40,200,220,0)');
      const py = 130 + PY(0.04),
        gr = ctx.createLinearGradient(256, py - 34, 324, py + 34);
      gr.addColorStop(0, '#ffb86b');
      gr.addColorStop(1, '#a0481c');
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(290, py, 34, 0, 6.3);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,230,190,.8)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.ellipse(290, py, 58, 13, -0.35, 0, 6.3);
      ctx.stroke();
      ctx.fillStyle = '#cfd2e6';
      ctx.beginPath();
      ctx.arc(60, 300 + PY(0.06), 12, 0, 6.3);
      ctx.fill();
      const ph = (t % 6) / 0.7;
      if (ph < 1) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 1 - ph;
        ctx.beginPath();
        ctx.moveTo(W * (1 - ph) + 10, 60 + ph * 80);
        ctx.lineTo(W * (1 - ph) + 60, 60 + ph * 80 - 22);
        ctx.stroke();
        ctx.globalAlpha = 1;
      }
      for (let i = 0; i < 3; i++) {
        ctx.fillStyle = '#5b5470';
        ctx.beginPath();
        ctx.arc(
          ((t * 8 * (1 + i * 0.4) + i * 130) % (W + 60)) - 30,
          H * 0.5 + i * 90 + PY(0.1),
          6 + i * 3,
          0,
          6.3,
        );
        ctx.fill();
      }
    } else if (k === 9) {
      glow(70, 90, 180, 'rgba(255,255,230,.8)', 'rgba(255,255,230,0)');
      ctx.fillStyle = '#fffbe0';
      ctx.beginPath();
      ctx.arc(70, 90, 26, 0, 6.3);
      ctx.fill();
      clouds(3, 20, 6, '#fff', 0.8, 0.03);
      ridge('#4ab8e8', H - 190, 10, 0.05, 40, 17);
      tx('⛵', 80 + Math.sin(t * 0.4) * 30, H - 190 + PY(0.05) + Math.sin(t * 2) * 2, 26, '#000');
      ridge('#2e97d4', H - 135, 12, 0.1, 55, 18);
      ridge('#1a76b3', H - 80, 14, 0.18, 70, 19);
      tx('🐟', ((t * 25) % (W + 60)) - 30, H - 110 + PY(0.1) + Math.sin(t * 3) * 5, 18, '#000');
      ctx.strokeStyle = 'rgba(255,255,255,.6)';
      ctx.lineWidth = 1.5;
      for (let i = 0; i < 12; i++) {
        ctx.beginPath();
        ctx.arc(
          RN(i) * W + Math.sin(t + i) * 8,
          H - ((t * 30 * (0.5 + RN(i + 7)) + RN(i + 3) * H) % H),
          2 + RN(i + 2) * 4,
          0,
          6.3,
        );
        ctx.stroke();
      }
    } else {
      glow(W / 2, H * 0.3, 330, 'rgba(255,240,200,.95)', 'rgba(255,240,200,0)');
      ctx.fillStyle = 'rgba(255,255,255,.1)';
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * 6.283 + t * 0.08;
        ctx.beginPath();
        ctx.moveTo(W / 2, H * 0.3);
        ctx.lineTo(W / 2 + Math.cos(a - 0.07) * 500, H * 0.3 + Math.sin(a - 0.07) * 500);
        ctx.lineTo(W / 2 + Math.cos(a + 0.07) * 500, H * 0.3 + Math.sin(a + 0.07) * 500);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#fff7d0';
      ctx.beginPath();
      ctx.arc(W / 2, H * 0.3, 34, 0, 6.3);
      ctx.fill();
      clouds(6, H - 300, 5, '#ffffff', 0.8, 0.05, 2);
      clouds(6, H - 210, 9, '#fff3e6', 0.85, 0.1, 2.4);
      clouds(7, H - 110, 14, '#ffe1d6', 0.92, 0.18, 2.8);
      for (let i = 0; i < 3; i++)
        tx(
          '🕊️',
          ((t * 30 * (1 + i * 0.2) + i * 140) % (W + 60)) - 30,
          H * 0.2 + i * 40 + Math.sin(t * 2 + i) * 8,
          20,
          '#000',
        );
      for (let i = 0; i < 8; i++)
        tx(
          '✨',
          RN(i) * W,
          RN(i + 9) * H * 0.7,
          12 + RN(i + 2) * 8,
          '#000',
          0.4 + 0.5 * Math.abs(Math.sin(t * 2 + i)),
        );
    }
    const vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, H * 0.8);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(1, 'rgba(0,0,0,.22)');
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();
  }
  const ACH = [
    ['İlk Adım', 'İlk bölümü bitir', () => stt.w >= 1],
    ['Bölüm Avcısı', '10 bölüm bitir', () => stt.w >= 10],
    ['Gezgin', '50 bölüm bitir', () => stt.w >= 50],
    ['Keskin Nişancı', '25 mükemmel atış', () => stt.p >= 25],
    ['Usta Nişancı', '250 mükemmel atış', () => stt.p >= 250],
    ['Kule Ustası', 'Toplam 1000 kat çık', () => stt.f >= 1000],
    ['Bronz Lig', '100 kupaya ulaş', () => tro >= 100],
    ['Platin Lig', '400 kupaya ulaş', () => tro >= 400],
    ['Koleksiyoncu', '10 çıkartma topla', () => Object.keys(stk).length >= 10],
    ['Zengin', '1000 altına ulaş', () => gold >= 1000],
    ['Azimli', '100 oyun oyna', () => stt.g >= 100],
    ['Yıldız Avcısı', '10 yıldız topla', () => (stt.sr || 0) >= 10],
    ['Büyük Maskot', '300 kupaya ulaş', () => tro >= 300],
  ];
  const VIEWS = {
    story: storyV,
    duo: duoV,
    map: mapV,
    ball: () =>
      '<h3>🎈 ' +
      LN('Balon Patlat', 'Pop the Balloons') +
      '</h3><p style="margin:2px 0 8px"><small>' +
      LN(
        'Her bölümü bitirince 1 hak kazanırsın. 12 saniyede balonları patlat: normal 10, ⭐ altın 30, 🌈 gökkuşağı 50 altın, ⏱ +2 saniye! Seri yaptıkça bonus gelir.',
        'Finish a level to earn 1 try. Pop balloons for 12 seconds: normal 10, ⭐ gold 30, 🌈 rainbow 50 gold, ⏱ +2 seconds! Chain pops for a bonus.',
      ) +
      '</small></p><div id="bf"><i class="cl" style="top:50px"></i><i class="cl" style="top:150px;animation-delay:-8s"></i><i class="cl" style="top:250px;animation-delay:-14s"></i><div id="bhud"><div id="btb"><i></i></div><b id="bs">0</b></div><div id="bc"></div><div id="bst"></div></div><p style="text-align:center"><button data-a="bl" id="blb"' +
      ((stt.bl || 0) < 1 ? ' disabled' : '') +
      '>🎈 ' +
      LN('Başla', 'Start') +
      '<small>' +
      LN((stt.bl || 0) + ' hak', (stt.bl || 0) + ' left') +
      '</small></button></p><p style="text-align:center"><small id="brk">' +
      LN('Rekor: ', 'Best: ') +
      (stt.bb || 0) +
      ' 🪙</small></p>',
    task: () => {
      const q = dqDay();
      return (
        '<h3>📅 Günlük Görevler</h3>' +
        [
          ['5 mükemmel atış yap', stt.p - q.p, 5, '🪙 150'],
          ['30 kat çık', stt.f - q.f, 30, '🪙 150'],
          ['1 bölüm bitir', stt.w - q.w, 1, '🎡 çark hakkı'],
        ]
          .map((x, i) => {
            const ok = x[1] >= x[2],
              c = (q.c >> i) & 1;
            return (
              '<div class="r"><span>' +
              x[0] +
              '<div class="bar" style="width:140px"><i style="width:' +
              Math.min(100, (x[1] / x[2]) * 100) +
              '%"></i></div><small>' +
              Math.min(x[1], x[2]) +
              '/' +
              x[2] +
              '</small></span><button data-a="cl" data-i="' +
              i +
              '"' +
              (ok && !c ? '>Al ' + x[3] : ' disabled>' + (c ? 'Alındı ✓' : x[3])) +
              '</button></div>'
            );
          })
          .join('') +
        (SP
          ? '<div class="r"><span>🎁 Özel gün hediyesi<br><small>' +
            SP.n +
            '</small></span><button data-a="cl" data-i="3"' +
            (stt.sg === new Date().toLocaleDateString('sv') + SP.id
              ? ' disabled>Alındı ✓'
              : '>Al 🪙 200') +
            '</button></div>'
          : '') +
        '<p><small>Görevler her gün yenilenir.</small></p>'
      );
    },
    ach: () =>
      '<h3>🏆 Başarımlar (' +
      ACH.filter((a) => a[2]()).length +
      '/' +
      ACH.length +
      ')</h3>' +
      ACH.map(
        (a) =>
          '<div class="r"><span>' +
          (a[2]() ? '✅' : '🔒') +
          ' <b>' +
          a[0] +
          '</b><br><small>' +
          a[1] +
          '</small></span></div>',
      ).join(''),
    set: () => {
      const o = (v) => (v ? 'Açık' : 'Kapalı');
      return (
        '<h3>⚙️ Ayarlar</h3>' +
        [
          ['vib', 'Titreşim', o(CFG.vib)],
          ['say', 'Sesli anlatım', o(CFG.say)],
          ['lite', 'Pil tasarrufu (sade görünüm)', o(CFG.lite)],
          ['dif', 'Zorluk', ['Kolay', 'Normal', 'Zor'][CFG.dif]],
          ['rem', 'Mola hatırlatma', CFG.rem ? CFG.rem + ' dk' : 'Kapalı'],
          ['mv', 'Müzik sesi', CFG.mv + '%'],
          ['sv', 'Efekt sesi', CFG.sv + '%'],
          ['cb', 'Renk körü modu', o(CFG.cb)],
          ['big', 'Büyük yazı', o(CFG.big)],
          ['lang', 'Dil / Language', CFG.lang === 'en' ? 'English' : 'Türkçe'],
        ]
          .map(
            (x) =>
              '<div class="r"><span>' +
              x[1] +
              '</span><button data-a="cfg" data-k="' +
              x[0] +
              '">' +
              x[2] +
              '</button></div>',
          )
          .join('') +
        '<h3>💾 İlerleme Yedeği</h3><textarea id="bkc" rows="4" style="width:100%;border-radius:12px;padding:8px;background:var(--bg2);color:var(--ink);border:0" placeholder="Yedek kodu burada çıkar ya da buraya yapıştır"></textarea><p><button data-a="bk">Yedek kodu oluştur</button> <button data-a="rs">Kodu yükle</button></p><small id="bkm">Yüklemek bu telefondaki kayıtların üzerine yazar.</small><p><button data-a="ob">👋 Karşılamayı tekrar göster</button></p>'
      );
    },
  };
  function cyc(k) {
    if (k === 'mv' || k === 'sv') {
      const L = [0, 25, 50, 75, 100];
      CFG[k] = L[(L.indexOf(CFG[k]) + 1) % 5];
      setVol();
      saveCfg();
      beep(660, 0.12, 'triangle');
      return;
    }
    if (k === 'lang') {
      CFG.lang = CFG.lang === 'en' ? 'tr' : 'en';
      saveCfg();
      location.reload();
      return;
    }
    if (k === 'vib' || k === 'say' || k === 'lite' || k === 'cb' || k === 'big')
      CFG[k] = CFG[k] ? 0 : 1;
    else if (k === 'dif') CFG.dif = (CFG.dif + 1) % 3;
    else {
      const L = [0, 15, 20, 30];
      CFG.rem = L[(L.indexOf(CFG.rem) + 1) % 4];
    }
    document.body.classList.toggle('big', !!CFG.big);
    playMs = 0;
    try {
      LS.setItem('tikkule_cfg', JSON.stringify(CFG));
    } catch (e) {}
  }
  function cl(i) {
    if (i === 3) {
      if (!SP) return;
      const k = new Date().toLocaleDateString('sv') + SP.id;
      if (stt.sg === k) return;
      stt.sg = k;
      gold += 200;
      save();
      return;
    }
    const q = stt.dq;
    if (!q || (q.c >> i) & 1) return;
    if (![stt.p - q.p >= 5, stt.f - q.f >= 30, stt.w - q.w >= 1][i]) return;
    q.c |= 1 << i;
    if (i < 2) gold += 150;
    else stt.sp++;
    save();
  }
  function bk() {
    save();
    const o = { l: PL, c: pid, d: {}, g: CFG };
    PL.forEach((q) => {
      o.d[q.id] = [rd(q.id), LS.getItem(K('best', q.id)), LS.getItem(K('lvl', q.id))];
    });
    document.getElementById('bkc').value = btoa(unescape(encodeURIComponent(JSON.stringify(o))));
    document.getElementById('bkm').textContent = 'Bu kodu kopyalayıp güvenli bir yere kaydet.';
  }
  function rs() {
    const m = document.getElementById('bkm');
    try {
      const o = JSON.parse(
        decodeURIComponent(escape(atob(document.getElementById('bkc').value.trim()))),
      );
      if (!o.l || !o.d) throw 0;
      o.l.forEach((q) => {
        const d = o.d[q.id];
        if (!d) return;
        LS.setItem(K('v2', q.id), JSON.stringify(d[0]));
        if (d[1] != null) LS.setItem(K('best', q.id), d[1]);
        if (d[2] != null) LS.setItem(K('lvl', q.id), d[2]);
      });
      LS.setItem('tikkule_pl', JSON.stringify({ l: o.l, c: o.c }));
      if (o.g) LS.setItem('tikkule_cfg', JSON.stringify(o.g));
      location.reload();
    } catch (e) {
      m.textContent = 'Kod geçersiz.';
    }
  }
  function balloons() {
    if (!(stt.bl > 0) || ballOn) return;
    stt.bl--;
    ballOn = true;
    save();
    let sc = 0,
      cb = 0,
      lp = 0,
      tl = 12,
      tk = 0;
    const btn = document.querySelector('[data-a=bl]');
    btn.disabled = true;
    const bs0 = document.getElementById('bst');
    if (bs0) bs0.style.display = 'none';
    const sp = () => {
      const F = document.getElementById('bf');
      if (!F) return;
      const r = Math.random(),
        ty = r < 0.05 ? 'c' : r < 0.12 ? 'r' : r < 0.24 ? 'g' : 'n',
        v = ty === 'n' ? 10 : ty === 'g' ? 30 : ty === 'r' ? 50 : 0,
        hu = Math.floor(Math.random() * 360),
        b = document.createElement('button');
      b.className = 'bl' + (ty === 'r' ? ' rb' : '');
      const c1 = ty === 'g' ? '#ffe066' : ty === 'c' ? '#7dd3fc' : 'hsl(' + hu + ' 85% 62%)',
        c2 = ty === 'g' ? '#e0a100' : ty === 'c' ? '#2b8bc4' : 'hsl(' + hu + ' 75% 42%)';
      b.style.cssText =
        'left:' +
        (2 + Math.random() * 80) +
        '%;--bc:' +
        c1 +
        ';--bd:' +
        c2 +
        ';transition-duration:' +
        (2.4 + Math.random() * 1.4) +
        's;animation-delay:-' +
        Math.random() +
        's';
      b.textContent = ty === 'g' ? '⭐' : ty === 'r' ? '🌈' : ty === 'c' ? '⏱' : '';
      F.appendChild(b);
      setTimeout(() => {
        b.style.bottom = '410px';
      }, 30);
      setTimeout(() => b.remove(), 4100);
      b.addEventListener('click', () => {
        const now = Date.now();
        cb = now - lp < 900 ? cb + 1 : 1;
        lp = now;
        let val = v + (cb >= 5 ? 5 : 0) + (cb >= 10 ? 5 : 0);
        if (ty === 'c') {
          tl = Math.min(20, tl + 2);
          val = 0;
        }
        sc += val;
        const R = b.getBoundingClientRect(),
          FR = F.getBoundingClientRect(),
          x = R.left - FR.left + R.width / 2,
          y = R.top - FR.top + R.height / 2;
        b.remove();
        const q = document.createElement('span');
        q.className = 'pp';
        q.style.left = x - 14 + 'px';
        q.style.top = y - 14 + 'px';
        q.textContent = ty === 'c' ? '+2s' : '+' + val;
        F.appendChild(q);
        setTimeout(() => q.remove(), 800);
        for (let i = 0; i < 7; i++) {
          const z = document.createElement('span'),
            an = (i / 7) * 6.283;
          z.className = 'pq';
          z.style.cssText =
            'left:' +
            x +
            'px;top:' +
            y +
            'px;background:' +
            c1 +
            ';--dx:' +
            Math.cos(an) * 34 +
            'px;--dy:' +
            Math.sin(an) * 34 +
            'px';
          F.appendChild(z);
          setTimeout(() => z.remove(), 600);
        }
        document.getElementById('bs').textContent = sc;
        const C = document.getElementById('bc');
        C.textContent = cb >= 3 ? '🔥 x' + cb : '';
        beep(480 + Math.min(cb, 12) * 45, 0.08, 'triangle', 0.08);
      });
    };
    const iv = setInterval(() => {
      const F = document.getElementById('bf');
      tk++;
      tl -= 0.1;
      if (F) {
        const bar = document.querySelector('#btb i');
        if (bar) bar.style.width = Math.max(0, (tl / 12) * 100) + '%';
        if (Math.random() < 0.55 + Math.min(0.3, tk / 400)) sp();
        if (tk % 3 === 0 && Math.random() < 0.5) sp();
      }
      if (tl <= 0 || !F) {
        clearInterval(iv);
        gold += sc;
        ballOn = false;
        stt.bb = Math.max(stt.bb || 0, sc);
        save();
        if (F) {
          F.querySelectorAll('.bl').forEach((x) => x.remove());
          const bs = document.getElementById('bst');
          bs.style.display = 'flex';
          const rk = document.getElementById('brk');
          if (rk) rk.textContent = LN('Rekor: ', 'Best: ') + stt.bb + ' 🪙';
          bs.innerHTML =
            '<div class="bres"><b>🎉 +' +
            sc +
            ' 🪙</b><span>' +
            LN('Rekor: ', 'Best: ') +
            stt.bb +
            '</span></div>';
          [523, 659, 784, 1047].forEach((f, i) =>
            setTimeout(() => beep(f, 0.18, 'triangle', 0.1), i * 100),
          );
          homeFx(F);
          const bb = document.querySelector('[data-a=bl]');
          if (bb) {
            bb.disabled = (stt.bl || 0) < 1;
            const sm = bb.querySelector('small');
            if (sm) sm.textContent = LN((stt.bl || 0) + ' hak', (stt.bl || 0) + ' left');
          }
        }
      }
    }, 100);
  }
  const rm = document.getElementById('rm');
  document.getElementById('rmb').addEventListener('click', () => {
    playMs = 0;
    rm.style.display = 'none';
  });
  lt.addEventListener('click', () => {
    pm = 'map';
    pf.style.display = 'flex';
    renderPf();
  });
  function note(i, ch) {
    if (!sound || !CFG.sv) return;
    try {
      const a = A(),
        k = a.currentTime,
        b = Math.min(3, Math.floor(n / 12)),
        r = 262 * Math.pow(2, ((lvl - 1) % 12) / 12),
        f = r * Math.pow(2, SCL[b][i % 6] / 12) * (i % 12 < 6 ? 1 : 2);
      (ch
        ? [
            [0, 0.2],
            [4, 0.11],
            [7, 0.11],
          ]
        : [[0, 0.2]]
      ).forEach(([s, v]) => mosc(a, k, 'sine', f * Math.pow(2, s / 12), v, 0.5, sgn));
    } catch (e) {}
  }
  const ob = document.getElementById('ob');
  let oa = ANI[0];
  const saveCfg = () => {
    try {
      LS.setItem('tikkule_cfg', JSON.stringify(CFG));
    } catch (e) {}
  };
  function obShow(n1) {
    ob.style.display = 'flex';
    ob.style.background = '';
    ob.style.color = '';
    oa = me().a;
    ob.innerHTML =
      n1 === 1
        ? '<button data-o="lang" style="align-self:flex-end;font-size:15px;min-height:40px">🌐 English / Türkçe</button><h2>Merhaba! 👋</h2><p>Adın ne?</p><input id="on" maxlength="12" placeholder="Adın" value="' +
          esc(me().n) +
          '" aria-label="Adın"><p>Maskotunu seç:</p><div id="oav">' +
          ANI.map(
            (e) =>
              '<button data-av="' +
              e +
              '"' +
              (e === oa ? ' class="on"' : '') +
              '>' +
              e +
              '</button>',
          ).join('') +
          '</div><button data-o="2">Devam ›</button>'
        : LN(
            '<h2>Nasıl oynanır? 🗼</h2><p>👆 Ekrana dokununca kayan blok durur.</p><p>🎯 Tam oturtursan <b>mükemmel atış</b> olur, arka arkaya yaparsan bonus kazanırsın.</p><p>🪙 Her 10. katta altın, her bölümde kupa kazanırsın.</p><p>🛡️ Kalkanın sana ikinci şans verir.</p><button data-o="go">Hadi başla! 🚀</button>',
            '<h2>How to play 🗼</h2><p>👆 Tap the screen to stop the sliding block.</p><p>🎯 Line it up exactly for a <b>perfect shot</b>; chain them for a bonus.</p><p>🪙 You earn gold every 10th floor and trophies for every level.</p><p>🛡️ Your shield gives you a second chance.</p><button data-o="go">Let\'s go! 🚀</button>',
          );
  }
  ob.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.av) {
      oa = b.dataset.av;
      ob.querySelectorAll('[data-av]').forEach((x) => (x.className = x === b ? 'on' : ''));
      return;
    }
    if (b.dataset.o === 'lang') {
      CFG.lang = CFG.lang === 'en' ? 'tr' : 'en';
      saveCfg();
      location.reload();
      return;
    }
    if (b.dataset.o === '2') {
      const m = me();
      m.n =
        document
          .getElementById('on')
          .value.replace(/\u200c/g, '')
          .trim()
          .slice(0, 12) || m.n;
      m.a = oa;
      svPL();
      obShow(2);
    } else if (b.dataset.o === 'go') {
      ob.style.display = 'none';
      CFG.ob = 1;
      saveCfg();
      storyShow(0);
    } else if (b.dataset.o === 'sc') {
      ob.style.display = 'none';
    }
  });
  if (!CFG.ob) {
    if (best > 0 || mx > 1 || LS.getItem('tikkule_pl')) {
      CFG.ob = 1;
      saveCfg();
    } else obShow(1);
  }
  const EV = ['Yavru', 'Genç', 'Büyük', 'Süper'],
    stg = () => (tro < 100 ? 0 : tro < 300 ? 1 : tro < 600 ? 2 : 3);
  const KING = [
      [
        'Çayır Krallığı',
        'Meadow Kingdom',
        0,
        'Küçük {m}’nin en iyi arkadaşı Baykuş Bilge, dünyanın en yüksek kulesinin tepesinde yaşıyor. {m} onu çok özledi! Yolculuk yemyeşil Çayır Krallığı’nda başlıyor. Haydi, ona yardım et! 🗼',
        'Little {m}’s best friend, Wise Owl, lives at the top of the tallest tower in the world. {m} misses the owl so much! The journey begins in the green Meadow Kingdom. Come on, help out! 🗼',
      ],
      [
        'Fısıltılı Orman',
        'Whispering Forest',
        1,
        'Ağaçlar fısıldıyor: “Devam et, {m}!” Kuşlar ve sincaplar kuleyi yükseltmene yardım ediyor. 🌲',
        'The trees whisper: “Keep going, {m}!” Birds and squirrels help you build the tower higher. 🌲',
      ],
      [
        'Yağmur Bulutları',
        'Rain Clouds',
        2,
        'Gökyüzü gri ama {m} yılmıyor. Her damla bloklarda şarkı söylüyor. Şimşek çakınca kule hafifçe titriyor! ⛈️',
        'The sky is gray but {m} won’t give up. Every raindrop sings on the blocks. When lightning flashes, the tower trembles a little! ⛈️',
      ],
      [
        'Kar Krallığı',
        'Snow Kingdom',
        3,
        'Her yer bembeyaz! Bir kar tilkisi {m}’ye sıcak çorba ikram etti. “Baykuş Bilge çok yukarıda,” dedi, “ama sen yapabilirsin!” ⛄',
        'Everything is white! A snow fox served {m} some hot soup. “Wise Owl is very high up,” it said, “but you can do it!” ⛄',
      ],
      [
        'Yılbaşı Diyarı',
        'New Year Land',
        4,
        'Gökyüzünde havai fişekler patlıyor, çam ağaçları ışıl ışıl! {m} bir dilek tuttu: “Baykuş’a ulaşayım!” 🎆',
        'Fireworks burst in the sky and the pine trees sparkle! {m} made a wish: “Let me reach the owl!” 🎆',
      ],
      [
        'Çöl Sultanlığı',
        'Desert Sultanate',
        5,
        'Güneş yakıyor ama {m} su şişesini aldı ve yola devam etti. Develer bir kervan olup ona eşlik ediyor. 🐪',
        'The sun is blazing, but {m} grabbed a water bottle and kept going. Camels form a caravan alongside. 🐪',
      ],
      [
        'Lav Krallığı',
        'Lava Kingdom',
        6,
        'Yerin altından lav fışkırıyor! Ama kule ateşe dayanıklı. {m}, kıvılcımların arasında cesurca ilerliyor. 🌋',
        'Lava bursts from under the ground! But the tower is fireproof. {m} bravely climbs among the sparks. 🌋',
      ],
      [
        'Neon Şehir',
        'Neon City',
        7,
        'Binalar ışıl ışıl, arabalar uçuşuyor. {m} şehrin en yüksek kulesine tırmanıyor, neon ışıklar yolunu aydınlatıyor. 🌃',
        'The buildings glow and cars zoom by. {m} climbs the city’s tallest tower while neon lights show the way. 🌃',
      ],
      [
        'Yıldız Diyarı',
        'Star Land',
        8,
        'Yerçekimi azaldı! {m} yıldızların arasında süzülüyor. Uzaktan Baykuş’un sesi geliyor: “Hu hu!” 🪐',
        'Gravity is fading! {m} floats among the stars. From far away comes the owl’s voice: “Hoot hoot!” 🪐',
      ],
      [
        'Okyanus Krallığı',
        'Ocean Kingdom',
        9,
        'Dalgalar kuleyi sallıyor, yunuslar alkış tutuyor. {m} denizin ortasında yükselerek ilerliyor. 🐬',
        'Waves rock the tower and dolphins clap. {m} keeps rising in the middle of the sea. 🐬',
      ],
      [
        'Papatya Vadisi',
        'Daisy Valley',
        0,
        'Çiçekler açmış, kelebekler uçuşuyor. {m} yolun yarısını geçti! Biraz gülümse, kule seni çağırıyor. 🌼',
        'Flowers are in bloom and butterflies flutter. {m} is past the halfway point! Smile a little, the tower is calling. 🌼',
      ],
      [
        'Gizemli Orman',
        'Mystic Forest',
        1,
        'Sis her yeri sardı. Işıldayan ateş böcekleri {m}’ye yol gösteriyor. Bu orman bir sır saklıyor... 🍄',
        'Mist covers everything. Glowing fireflies guide {m}. This forest is hiding a secret... 🍄',
      ],
      [
        'Fırtına Bölgesi',
        'Storm Region',
        2,
        'Rüzgâr uğulduyor, bulutlar kapkara. Ama {m} kuleyi sıkı tutuyor. Fırtına da geçer! 🌪️',
        'The wind howls and the clouds are pitch black. But {m} holds the tower tight. Storms pass too! 🌪️',
      ],
      [
        'Buz Sarayı',
        'Ice Palace',
        3,
        'Kristal buzdan bir saray! Duvarlar her şeyi yansıtıyor. {m} kendi yansımasını görüp gülümsedi. ❄️',
        'A palace of crystal ice! The walls reflect everything. {m} smiled at its own reflection. ❄️',
      ],
      [
        'Büyülü Kış Gecesi',
        'Enchanted Winter Night',
        4,
        'Kar taneleri yıldız gibi parlıyor, gökte renkli ışıklar dans ediyor. Bu gece her şey mümkün! ✨',
        'Snowflakes shine like stars and colorful lights dance in the sky. Tonight, anything is possible! ✨',
      ],
      [
        'Kızıl Kumullar',
        'Red Dunes',
        5,
        'Kızıl kumlar uçuşuyor, uzakta bir vaha parlıyor. {m} enerjisini topluyor ve yeniden tırmanıyor. 🏜️',
        'Red sands swirl and an oasis gleams in the distance. {m} gathers its energy and climbs again. 🏜️',
      ],
      [
        'Ateş Dağı',
        'Fire Mountain',
        6,
        'Dağın zirvesi alev alev! {m} ateşten korkmadan kuleyi yükseltiyor. Baykuş artık çok yakın! 🔥',
        'The mountain top is ablaze! {m} raises the tower without fear of fire. The owl is very close now! 🔥',
      ],
      [
        'Gökdelen Şehri',
        'Skyscraper City',
        7,
        'Bulutları delen gökdelenler! {m} onların arasından yıldızlara doğru tırmanıyor. 🏙️',
        'Skyscrapers pierce the clouds! {m} climbs between them toward the stars. 🏙️',
      ],
      [
        'Galaksi Sınırı',
        'Galaxy Edge',
        8,
        'Evrenin sınırı! Yıldızlar yanından süzülüp geçiyor. {m}’nin kalbi hızla çarpıyor. Çok az kaldı! 🌌',
        'The edge of the universe! Stars drift past. {m}’s heart is beating fast. Not much left! 🌌',
      ],
      [
        'Baykuş Bilge’nin Zirvesi',
        'Wise Owl’s Summit',
        10,
        'Tepede küçük bir ışık yanıyor: Baykuş Bilge’nin feneri! Son bölümler... {m}’nin kalbi hızla çarpıyor. 🦉',
        'A small light shines at the top: Wise Owl’s lantern! The final levels... {m}’s heart is racing. 🦉',
      ],
    ],
    FIN = [
      'TEBRİKLER! {m} kulenin tepesine ulaştı ve Baykuş Bilge’ye sımsıkı sarıldı. “Sen gerçek bir kule ustasısın!” dedi Baykuş. Macera burada bitti... ya da yeni bir başlangıç mı? 🎉',
      'CONGRATULATIONS! {m} reached the top of the tower and gave Wise Owl a big hug. “You are a true tower master!” said the owl. The adventure ends here... or is it a new beginning? 🎉',
    ],
    CAP = [
      [
        ['Güneş parlıyor, kule yükseliyor! ☀️', 'The sun is shining, the tower is rising! ☀️'],
        ['Papatyalar seni alkışlıyor 🌼', 'The daisies are cheering you on 🌼'],
        ['Kelebekler yolu gösteriyor 🦋', 'Butterflies are showing the way 🦋'],
        ['Hafif bir esinti seni itiyor 🍃', 'A gentle breeze is pushing you up 🍃'],
      ],
      [
        ['Yapraklar fısıldıyor: devam et! 🍃', 'The leaves whisper: keep going! 🍃'],
        ['Bir baykuş seni izliyor 🦉', 'An owl is watching you 🦉'],
        ['Ateş böcekleri yolunu aydınlatıyor ✨', 'Fireflies light up your path ✨'],
        ['Ormanın kalbi atıyor 🌲', 'The heart of the forest is beating 🌲'],
      ],
      [
        ['Damlalar bloklarda dans ediyor 💧', 'Raindrops dance on the blocks 💧'],
        ['Şemsiyeni unutma! ☂️', 'Don’t forget your umbrella! ☂️'],
        ['Gökyüzü gürlüyor, sen yılmıyorsun ⚡', 'The sky rumbles, but you don’t give up ⚡'],
        ['Kurbağalar şarkı söylüyor 🐸', 'The frogs are singing 🐸'],
      ],
      [
        ['Kar taneleri omzunda 🌨️', 'Snowflakes on your shoulders 🌨️'],
        ['Brrr! Ama kule sıcacık 🧣', 'Brrr! But the tower is cozy 🧣'],
        ['Kardan adam el sallıyor ⛄', 'A snowman is waving ⛄'],
        ['Buz gibi bir rüzgâr esiyor ❄️', 'An icy wind is blowing ❄️'],
      ],
      [
        ['Havai fişekler senin için patlıyor! 🎆', 'Fireworks are going off for you! 🎆'],
        ['Bir dilek tut! 🌟', 'Make a wish! 🌟'],
        ['Hediyeler kulenin dibinde 🎁', 'Presents are piled at the tower’s base 🎁'],
        ['Yeni yıl kuleyle daha güzel 🎄', 'The new year is better with a tower 🎄'],
      ],
      [
        ['Güneş yakıyor, sen durma! ☀️', 'The sun is blazing, don’t stop! ☀️'],
        ['Develer yanından geçiyor 🐪', 'Camels are passing by 🐪'],
        ['Kum fırtınası yaklaşıyor 🌬️', 'A sandstorm is coming 🌬️'],
        ['Uzaktaki vaha seni bekliyor 🌴', 'The oasis in the distance is waiting 🌴'],
      ],
      [
        ['Lav kaynıyor ama sen soğukkanlısın 🌋', 'The lava is boiling but you stay cool 🌋'],
        ['Kıvılcımlar uçuşuyor 🔥', 'Sparks are flying 🔥'],
        ['Yer sallanıyor, sakin ol! 🪨', 'The ground is shaking, stay calm! 🪨'],
        ['Ateşin üstünde yükseliyorsun 🔥', 'You are rising above the fire 🔥'],
      ],
      [
        ['Şehir ışıl ışıl! 🌃', 'The city is sparkling! 🌃'],
        ['Arabalar altından geçiyor 🚕', 'Cars are passing below 🚕'],
        ['Gökdelenler seni selamlıyor 🏙️', 'Skyscrapers are saluting you 🏙️'],
        ['Neon ışıklar yolunu gösteriyor 💡', 'Neon lights show your way 💡'],
      ],
      [
        ['Yerçekimi azalıyor… 🚀', 'Gravity is fading… 🚀'],
        ['Bir yıldız kaydı, dilek tut! 🌠', 'A shooting star! Make a wish! 🌠'],
        ['Gezegenler seni izliyor 🪐', 'The planets are watching you 🪐'],
        ['Ay’a el salla 🌙', 'Wave at the moon 🌙'],
      ],
      [
        ['Dalgalar kuleyi sallıyor 🌊', 'Waves are rocking the tower 🌊'],
        ['Bir yunus selam verdi 🐬', 'A dolphin said hello 🐬'],
        ['Balıklar etrafında dans ediyor 🐟', 'Fish are dancing around you 🐟'],
        ['Martılar çığlık atıyor 🕊️', 'Seagulls are calling 🕊️'],
      ],
      [
        ['Baykuş Bilge artık çok yakın! 🦉', 'Wise Owl is very close now! 🦉'],
        ['Bulutların üstündesin! ☁️', 'You are above the clouds! ☁️'],
        ['Güneş seni ısıtıyor 🌅', 'The sun is warming you 🌅'],
        ['Son hamleler, devam! 🏆', 'Final moves, keep going! 🏆'],
      ],
    ],
    DEC = [
      ['🌳', '🌼', '🌷', '🐑'],
      ['🌲', '🍄', '🦉', '🌿'],
      ['☔', '🌧️', '🐸', '🌱'],
      ['⛄', '🌲', '🏔️', '❄️'],
      ['🎄', '🎆', '🎁', '⭐'],
      ['🌵', '🐪', '🏜️', '☀️'],
      ['🌋', '🔥', '🪨', '💎'],
      ['🏢', '🌃', '🚕', '💡'],
      ['🪐', '⭐', '🛸', '☄️'],
      ['🐠', '🐚', '⛵', '🐙'],
      ['☁️', '🕊️', '🌈', '✨'],
    ],
    EMO = ['🌳', '🌲', '⛈️', '⛄', '🎆', '🐪', '🌋', '🌃', '🪐', '🐬', '🏔️'];
  const kingOf = (l) => Math.min(19, Math.floor((l - 1) / 25)),
    envI = () => KING[kingOf(lvl)][2];
  function storyShow(i) {
    const en = CFG.lang === 'en',
      face = eq.mascot !== 'auto' ? eq.mascot : ANI[(lvl - 1) % ANI.length];
    let nm, bd, E, em;
    if (i === 'w') {
      nm = LN('Zirvedesin!', 'You made it!');
      bd = FIN[en ? 1 : 0];
      E = ENV[10];
      em = '🏆';
    } else {
      const K = KING[i];
      nm = K[en ? 1 : 0];
      bd = K[en ? 4 : 3];
      E = ENV[K[2]];
      em = EMO[K[2]];
    }
    ob.style.display = 'flex';
    ob.style.background = 'linear-gradient(' + E[0] + ',' + E[1] + ')';
    ob.style.color = E[2];
    ob.innerHTML =
      '<div class="sc3"><div class="em">' +
      em +
      '</div><h2>' +
      nm +
      '</h2><div class="mas">' +
      face +
      '</div><p>' +
      bd.split('{m}').join(face) +
      '</p></div><button data-o="sc">' +
      LN('Devam', 'Continue') +
      '</button>';
  }
  function storyV() {
    const ck = Math.floor((mx - 1) / 25);
    let h =
      '<h3>📖 Hikâye</h3><p><small>Her yeni krallığa girince hikâyenin yeni bir sayfası açılır.</small></p>';
    for (let i = 0; i < 20; i++) {
      const K = KING[i];
      h +=
        i <= ck
          ? '<div class="r"><span>' +
            EMO[K[2]] +
            ' ' +
            K[CFG.lang === 'en' ? 1 : 0] +
            '</span><button data-a="rd" data-i="' +
            i +
            '">Oku</button></div>'
          : '<div class="r"><span>🔒 ' + LN('Krallık ', 'Kingdom ') + (i + 1) + '</span></div>';
    }
    if (stt.win)
      h +=
        '<div class="r"><span>🎉 ' +
        LN('Final', 'Finale') +
        '</span><button data-a="rd" data-i="w">Oku</button></div>';
    return h;
  }
  function pickCap() {
    const k = kingOf(lvl),
      K = KING[k],
      en = CFG.lang === 'en';
    if ((lvl - 1) % 25 === 0) return '🏰 ' + K[en ? 1 : 0];
    const M = MECH[K[2]];
    if ((lvl - 1) % 25 === 1 && MTIP[M]) return MTIP[M][en ? 1 : 0];
    if (lvl % 10 === 0)
      return LN('Boss bölümü! Kuşlara dikkat 🐦', 'Boss level! Watch out for birds 🐦');
    if (lvl % 10 === 1 && lvl > 1) {
      const q = Math.round(lvl / 5);
      return LN(
        '🦉 Baykuş Bilge’ye %' + q + ' yaklaştın!',
        '🦉 You are ' + q + '% of the way to Wise Owl!',
      );
    }
    return CAP[K[2]][(lvl + k) % 4][en ? 1 : 0];
  }
  function setCap() {
    capTx = pickCap();
    capAt = t;
  }
  const tutOn = () => !CFG.tu && lvl === 1 && mx === 1 && !duo && !hm && st === 'play' && n < 7;
  function tutDraw() {
    const top = blocks[blocks.length - 1],
      y = gy() - n * BH + cam,
      a = 0.6 + 0.4 * Math.sin(t * 5),
      near = Math.abs(cur.x - top.x) < 14;
    ctx.save();
    ctx.strokeStyle = theme.ink;
    ctx.globalAlpha = 0.45;
    ctx.setLineDash([5, 6]);
    ctx.lineWidth = 2;
    [top.x, top.x + top.w].forEach((x) => {
      ctx.beginPath();
      ctx.moveTo(x, y - BH * 3);
      ctx.lineTo(x, y);
      ctx.stroke();
    });
    ctx.restore();
    const m =
      n <= 2
        ? LN('Blok tam üstüne gelince dokun! 👆', 'Tap when the block is right above! 👆')
        : n <= 4
          ? LN('Kenarlar hizalıysa MÜKEMMEL! 🎯', 'Lined up edges = PERFECT! 🎯')
          : LN('Harika gidiyorsun! Devam 🚀', 'You’re doing great! Keep going 🚀');
    txr(m, W / 2, H * 0.3 + 34, 15, theme.ink, 1);
    if (near) txr(LN('ŞİMDİ!', 'NOW!'), W / 2, H * 0.3 + 60, 26, '#e11d48', a);
  }
  function capDraw() {
    const a = Math.max(0, Math.min(1, (3.4 - (t - capAt)) * 1.5, (t - capAt) * 4)),
      L = [''];
    capTx.split(' ').forEach((w) => {
      if (L[L.length - 1] && (L[L.length - 1] + ' ' + w).length > 32) L.push(w);
      else L[L.length - 1] = (L[L.length - 1] ? L[L.length - 1] + ' ' : '') + w;
    });
    ctx.save();
    ctx.globalAlpha = a * 0.55;
    ctx.fillStyle = theme.b1;
    rr(30, H * 0.3 + 78, W - 60, L.length * 20 + 14, 14);
    ctx.restore();
    L.forEach((l, i) => txr(l, W / 2, H * 0.3 + 103 + i * 20, 14, theme.ink, a));
  }
  function mapV() {
    const ck = Math.floor((mx - 1) / 25);
    if (mapK < 0 || mapK > ck) mapK = Math.min(ck, kingOf(lvl));
    const k = mapK,
      K = KING[k],
      E = ENV[K[2]],
      base = k * 25,
      en = CFG.lang === 'en',
      NH = 82,
      TOP = 74,
      HT = TOP + 24 * NH + 96,
      face = eq.mascot !== 'auto' ? eq.mascot : ANI[(lvl - 1) % ANI.length],
      pts = [];
    let h =
      '<div class="mph" style="background:linear-gradient(' +
      E[0] +
      ',' +
      E[1] +
      ');color:' +
      E[2] +
      '"><button data-a="mk" data-i="-1"' +
      (k <= 0 ? ' disabled' : '') +
      '>‹</button><div><b>' +
      EMO[K[2]] +
      ' ' +
      K[en ? 1 : 0] +
      '</b><br><small>' +
      LN('Krallık', 'Kingdom') +
      ' ' +
      (k + 1) +
      '/20 · ' +
      Math.max(0, Math.min(25, mx - 1 - base)) +
      '/25 ⭐</small></div><button data-a="mk" data-i="1"' +
      (k >= ck ? ' disabled' : '') +
      '>›</button></div>';
    for (let j = 0; j < 25; j++) {
      const sc = 1 - (0.38 * j) / 24;
      pts.push([50 + Math.sin(j * 0.95) * 29 * sc, TOP + (24 - j) * NH, sc]);
    }
    h +=
      '<div class="mp" style="background:linear-gradient(' +
      E[0] +
      ',' +
      E[1] +
      ')"><div class="mpi" style="height:' +
      HT +
      'px">';
    for (let i = 0; i < 18; i++) {
      const y = RN(k * 40 + i + 3) * (HT - 60) + 30,
        sc = 1 - 0.38 * (1 - (y - TOP) / (24 * NH)),
        left = i % 2 ? 6 + RN(k * 7 + i) * 14 : 80 + RN(k * 9 + i) * 14;
      h +=
        '<span class="dc" style="left:' +
        left +
        '%;top:' +
        Math.round(y) +
        'px;font-size:' +
        Math.round(26 * Math.max(0.55, sc)) +
        'px;opacity:' +
        (0.55 + 0.4 * sc).toFixed(2) +
        '">' +
        DEC[K[2]][i % 4] +
        '</span>';
    }
    h += '<svg viewBox="0 0 100 ' + HT + '" preserveAspectRatio="none">';
    for (let j = 0; j < 24; j++) {
      const a = pts[j],
        b = pts[j + 1],
        w = (34 * (a[2] + b[2])) / 2,
        done = base + j + 2 <= mx;
      h +=
        '<line x1="' +
        a[0].toFixed(1) +
        '" y1="' +
        a[1] +
        '" x2="' +
        b[0].toFixed(1) +
        '" y2="' +
        b[1] +
        '" stroke="#0004" stroke-width="' +
        (w + 6).toFixed(1) +
        '" stroke-linecap="round" style="vector-effect:non-scaling-stroke"/>';
    }
    for (let j = 0; j < 24; j++) {
      const a = pts[j],
        b = pts[j + 1],
        w = (34 * (a[2] + b[2])) / 2,
        done = base + j + 2 <= mx;
      h +=
        '<line x1="' +
        a[0].toFixed(1) +
        '" y1="' +
        a[1] +
        '" x2="' +
        b[0].toFixed(1) +
        '" y2="' +
        b[1] +
        '" stroke="' +
        (done ? '#ffe9a0' : '#ffffffcc') +
        '" stroke-width="' +
        w.toFixed(1) +
        '" stroke-linecap="round" style="vector-effect:non-scaling-stroke"/>';
    }
    h += '</svg>';
    for (let j = 0; j < 25; j++) {
      const L = base + j + 1,
        q = pts[j],
        cls =
          (L < mx ? 'done' : L === mx ? 'cur' : 'lock') +
          (L % 10 === 0 || j === 24 ? ' boss' : '') +
          (L === lvl ? ' sel' : '');
      h +=
        '<button class="nd ' +
        cls +
        '" data-a="go" data-i="' +
        L +
        '" style="--s:' +
        q[2].toFixed(2) +
        ';left:' +
        q[0].toFixed(1) +
        '%;top:' +
        q[1] +
        'px"' +
        (L > mx ? ' disabled' : '') +
        ' aria-label="' +
        LN('Bölüm ', 'Level ') +
        L +
        '">' +
        (L > mx ? '🔒' : j === 24 ? '🏰' : L % 10 === 0 ? '👑' : L) +
        (L < mx ? '<small>⭐</small>' : '') +
        '</button>';
      if (L === lvl)
        h +=
          '<span class="mk" style="left:' +
          q[0].toFixed(1) +
          '%;top:' +
          Math.round(q[1] - 30 * q[2]) +
          'px">' +
          face +
          '</span>';
    }
    return h + '</div></div>';
  }
  function duoV() {
    let a = PL[0] ? PL[0].n : LN('Oyuncu 1', 'Player 1'),
      b = PL[1] ? PL[1].n : LN('Oyuncu 2', 'Player 2');
    if (/^Oyuncu( \d+)?$/.test(a)) a = a.replace('Oyuncu', 'Player');
    if (/^Oyuncu( \d+)?$/.test(b)) b = b.replace('Oyuncu', 'Player');
    if (a === b) b = b + ' 2';
    return (
      '<h3>🎮 ' +
      LN('İki Kişilik Mod', 'Two-Player Mode') +
      '</h3><p>' +
      LN(
        'Aynı telefonda sırayla oynayın! Her oyuncu 3 tur oynar, toplam puanı yüksek olan kazanır. Seçili bölüm: ' +
          lvl +
          '. Altın ve kupa kazanılmaz.',
        'Take turns on the same phone! Each player plays 3 rounds and the higher total score wins. Selected level: ' +
          lvl +
          '. No gold or trophies are earned.',
      ) +
      '</p><p style="text-align:center"><input id="d1" maxlength="12" value="' +
      esc(a) +
      '" aria-label="' +
      LN('1. oyuncu', 'Player 1') +
      '"></p><p style="text-align:center"><input id="d2" maxlength="12" value="' +
      esc(b) +
      '" aria-label="' +
      LN('2. oyuncu', 'Player 2') +
      '"></p><p style="text-align:center"><button data-a="duo">▶ Başlat</button></p>'
    );
  }
  function duoEnd(fin) {
    const d = duo,
      sc = score + (fin ? 50 : 0);
    d.s[d.p].push(sc);
    d.last = [d.p, sc];
    if (d.p === 0) d.p = 1;
    else if (d.s[1].length >= 3) d.done = 1;
    else d.p = 0;
  }
  function giveSt() {
    const f = STK.map((e, i) => i).filter((i) => !stk[i]);
    if (f.length) {
      const i = f[Math.floor(Math.random() * f.length)];
      stk[i] = 1;
      pops.push({ s: 'Yeni çıkartma ' + STK[i], t: t, o: 56 });
    } else gold += 50;
  }
  function delP(id) {
    if (PL.length < 2) return;
    const was = id === pid;
    PL = PL.filter((q) => q.id !== id);
    ['best', 'lvl', 'v2'].forEach((k) => {
      try {
        LS.removeItem(K(k, id));
      } catch (e) {}
    });
    if (was) {
      pid = PL[0].id;
      svPL();
      loadP();
      applyTheme();
      st = 'ready';
      total = 0;
      reset();
    } else svPL();
  }
  const SPD = [
    [4, 23, 4, 23, '23 Nisan', '23 April', ['🇹🇷', '🎈', '🌷']],
    [5, 19, 5, 19, '19 Mayıs', '19 May', ['🇹🇷', '⚽', '🏃']],
    [8, 30, 8, 30, 'Zafer Bayramı', 'Victory Day', ['🇹🇷', '🎆']],
    [10, 28, 10, 29, 'Cumhuriyet Bayramı', 'Republic Day', ['🇹🇷', '🎉', '🎆']],
    [11, 24, 11, 24, 'Öğretmenler Günü', 'Teachers Day', ['🍎', '📚', '✏️']],
    [12, 28, 1, 2, 'Yeni Yıl', 'New Year', ['🎄', '❄️', '🎁']],
  ];
  function hij(d) {
    try {
      const q = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
        day: 'numeric',
        month: 'numeric',
      }).formatToParts(d);
      return [+q.find((x) => x.type === 'month').value, +q.find((x) => x.type === 'day').value];
    } catch (e) {
      return null;
    }
  }
  function spec() {
    const d = new Date(),
      c = (d.getMonth() + 1) * 100 + d.getDate();
    for (const x of SPD) {
      const a = x[0] * 100 + x[1],
        b = x[2] * 100 + x[3];
      if (a <= b ? c >= a && c <= b : c >= a || c <= b)
        return { n: LN(x[4], x[5]), e: x[6], id: 'd' + a };
    }
    const h = hij(d);
    if (h) {
      if (h[0] === 10 && h[1] <= 3)
        return { n: LN('Ramazan Bayramı', 'Eid al-Fitr'), e: ['🌙', '⭐', '🍬'], id: 'rb' };
      if (h[0] === 12 && h[1] >= 10 && h[1] <= 13)
        return { n: LN('Kurban Bayramı', 'Eid al-Adha'), e: ['🌙', '🐑', '🎁'], id: 'kb' };
    }
    return null;
  }
  const dx = document.getElementById('dx');
  dx.addEventListener('click', () => {
    duo = null;
    shield = 1;
    total = 0;
    st = 'ready';
    reset();
    dx.blur();
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) SP = spec();
  });
  document.body.classList.toggle('big', !!CFG.big);
  SP = spec();
  const home = document.getElementById('home'),
    pauseEl = document.getElementById('pause'),
    pzb = document.getElementById('pz'),
    hmd = document.getElementById('hmd');
  const DR = [50, 100, 150, 200, 300, 400, 1000];
  function dailyInfo() {
    const d = new Date(),
      td = d.toLocaleDateString('sv'),
      y = new Date(d.getTime() - 864e5).toLocaleDateString('sv'),
      cl = stt.dd === td,
      nx = cl ? stt.ds || 1 : stt.dd === y ? (stt.ds || 0) + 1 : 1;
    return { cl: cl, next: nx, idx: (nx - 1) % 7, td: td };
  }
  const $h = (id) => document.getElementById(id);
  const setT = (id, v) => {
    const e = $h(id);
    v = String(v);
    if (e && e.textContent !== v) e.textContent = v;
  };
  const kfmt = (v) => (v >= 100000 ? Math.floor(v / 1000) + LN('B', 'K') : String(v));
  // Günlük görevlerden tamamlanıp ödülü alınmamış olanların sayısı.
  function taskReady() {
    const q = dqDay();
    return [stt.p - q.p >= 5, stt.f - q.f >= 30, stt.w - q.w >= 1].filter(
      (ok, i) => ok && !((q.c >> i) & 1),
    ).length;
  }
  function untilMidnight() {
    const d = new Date(),
      m = new Date(d);
    m.setHours(24, 0, 0, 0);
    const z = Math.max(0, Math.floor((m - d) / 1000)),
      p2 = (x) => String(x).padStart(2, '0');
    return p2(Math.floor(z / 3600)) + ':' + p2(Math.floor(z / 60) % 60) + ':' + p2(z % 60);
  }
  function renderHome() {
    const f = eq.mascot !== 'auto' ? eq.mascot : ANI[(lvl - 1) % ANI.length],
      hh = HATS.find((q) => q[0] === eq.hat),
      di = dailyInfo(),
      l = lgi(tro),
      maxL = l >= LG.length - 1;
    setT('hmf', f);
    setT('hmh', hh ? hh[1].split(' ')[0] : '');
    setT('hlg', LGI[l]);
    setT('hgold', kfmt(gold));
    setT('htro', kfmt(tro));
    setT('hsh', shield);
    setT('hlgn', LG[l] + LN(' Ligi', ' League'));
    $h('hlbf').style.width = (maxL ? 100 : tro % 100) + '%';
    setT('hlbt', maxL ? 'MAX' : tro + ' / ' + (Math.floor(tro / 100) + 1) * 100 + ' 🏆');
    setT('hlv', LN('Bölüm ', 'Level ') + lvl);
    setT(
      'hsub',
      lvl % 10 === 0
        ? LN('👑 Boss bölümü!', '👑 Boss level!')
        : KING[kingOf(lvl)][CFG.lang === 'en' ? 1 : 0],
    );
    setT('hmpn', Math.min(mx, MAXL) + '/' + MAXL);
    setT('hacn', ACH.filter((q) => q[2]()).length + '/' + ACH.length);
    setT('hbsp', stt.sp > 0 ? stt.sp : '');
    setT('hbbl', stt.bl > 0 ? stt.bl : '');
    setT('hbtk', taskReady() || '');
    setT('hbdl', di.cl ? '' : '!');
    setT('hdlt', di.cl ? untilMidnight() : LN('Günlük', 'Daily'));
  }
  // Günlük giriş ödülü: ana sayfada günde bir kez kendiliğinden açılan pencere.
  const hdly = $h('hdly');
  let dlyShown = false;
  function renderDaily() {
    const di = dailyInfo();
    hmd.innerHTML =
      '<div class="dh">🔥 ' +
      LN(di.next + '. gün', 'Day ' + di.next) +
      '</div><div class="dd">' +
      DR.map(
        (v, i) =>
          '<span class="' +
          (i < di.idx || (di.cl && i === di.idx) ? 'dn' : i === di.idx ? 'dt' : '') +
          '">' +
          (i === 6 ? '🎁' : '🪙') +
          '<b>' +
          v +
          '</b></span>',
      ).join('') +
      '</div>' +
      (di.cl
        ? '<small>' + LN('Yarın tekrar gel! ✨', 'Come back tomorrow! ✨') + '</small>'
        : '<button data-h="claim">' + LN('Ödülü al', 'Claim reward') + '</button>');
  }
  function dlyOpen() {
    dlyShown = true;
    renderDaily();
    hdly.style.display = 'flex';
  }
  function dlyAuto() {
    if (
      dlyShown ||
      dailyInfo().cl ||
      ob.style.display === 'flex' ||
      pf.style.display === 'flex' ||
      shop.style.display === 'flex' ||
      document.getElementById('lpi')
    )
      return;
    dlyOpen();
  }
  hdly.addEventListener('click', (e) => {
    if (e.target === hdly || e.target.closest('[data-x]')) hdly.style.display = 'none';
  });
  function homeFx(par) {
    for (let i = 0; i < 14; i++) {
      const q = document.createElement('span');
      q.textContent = ['🎉', '✨', '⭐', '🪙', '💖'][i % 5];
      q.className = 'fx';
      q.style.left = 5 + Math.random() * 90 + '%';
      q.style.animationDelay = Math.random() * 0.3 + 's';
      par.appendChild(q);
      setTimeout(() => q.remove(), 1700);
    }
  }
  hmd.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const di = dailyInfo();
    if (di.cl) return;
    stt.dd = di.td;
    stt.ds = di.next;
    gold += DR[di.idx];
    if (di.idx === 6) giveSt();
    save();
    homeFx(hdly);
    [523, 659, 784, 1047].forEach((f, i) =>
      setTimeout(() => beep(f, 0.18, 'triangle', 0.1), i * 100),
    );
    renderDaily();
    renderHome();
  });
  $h('hmp').addEventListener('click', () => {
    hm = false;
    startMusic();
    uv = null;
  });
  // Ana sayfadaki tüm butonlar: data-h hangi ekranın açılacağını söyler.
  home.addEventListener('click', (e) => {
    const b = e.target.closest('[data-h]');
    if (!b) return;
    const h = b.dataset.h;
    if (h === 'home') return;
    if (h === 'shop' || h === 'alb') {
      shb.click();
      if (h === 'alb') $h('tb3').click();
      return;
    }
    if (h === 'daily') {
      dlyOpen();
      return;
    }
    pm = h;
    pf.style.display = 'flex';
    renderPf();
  });

  pzb.addEventListener('click', () => {
    if (st === 'play') {
      pz = true;
      uv = null;
    }
  });
  pauseEl.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const a = b.dataset.p;
    if (a === 'resume') {
      pz = false;
    } else if (a === 'restart') {
      pz = false;
      st = 'ready';
      reset();
    } else if (a === 'home') {
      pz = false;
      hm = true;
      st = 'ready';
      reset();
      save();
    } else if (a === 'set') {
      pm = 'set';
      pf.style.display = 'flex';
      renderPf();
      return;
    }
    uv = null;
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && st === 'play' && !pz) {
      pz = true;
      uv = null;
    }
  });
  document.addEventListener(
    'click',
    (e) => {
      if (e.target.closest && e.target.closest('button') && !e.target.closest('#hmp')) tick();
    },
    true,
  );
  function dots() {
    const di = dailyInfo();
    let can = false;
    CATS.forEach(([k, t, l]) =>
      l.forEach((x) => {
        if (!own[x[0]] && priceOf(x) <= gold) can = true;
      }),
    );
    shb.classList.toggle('dot', can);
    pfb.classList.toggle('dot', (stt.sp || 0) > 0 || !di.cl || (stt.bl || 0) > 0);
  }
  i18nStart();
  applyTheme();
  resize();
  reset();
  renderHome();
  requestAnimationFrame(loop);
})();
