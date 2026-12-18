/**
 * Tilezy - Cozy Pastel Onet Game Logic
 * Dedicated Themes Page with 4-tile previews,
 * Relaxed No-Timer Mode, Magic Auto-Pair Booster,
 * and Cute Dancing Mascot + Confetti Level Complete Celebration!
 */

(() => {
  // Difficulty Configurations Baseline
  const DIFFICULTY_CONFIG = {
    easy: { name: 'Mudah' },
    medium: { name: 'Sedang' },
    hard: { name: 'Sulit' }
  };

  // Helper Level per Tingkat Kesulitan
  function getLevelForDifficulty(diff) {
    try {
      const saved = localStorage.getItem(`tilezy_level_${diff}`);
      if (saved) {
        const parsed = parseInt(saved, 10);
        if (!isNaN(parsed) && parsed >= 1) return parsed;
      }
    } catch (e) { }
    return 1;
  }

  function setLevelForDifficulty(diff, lvl) {
    try {
      localStorage.setItem(`tilezy_level_${diff}`, String(Math.max(1, lvl)));
    } catch (e) { }
  }

  // Metadata Pola Gravitasi Ubin
  const GRAVITY_INFO = {
    none: { icon: '', short: '', label: 'Diam', banner: '' },
    down: { icon: '⬇️', short: '⬇️ Turun', label: 'Ubin Turun', banner: '⬇️ Gravitasi: Ubin Jatuh ke Bawah!' },
    up: { icon: '⬆️', short: '⬆️ Naik', label: 'Ubin Naik', banner: '⬆️ Gravitasi: Ubin Mengapung ke Atas!' },
    left: { icon: '⬅️', short: '⬅️ Kiri', label: 'Geser Kiri', banner: '⬅️ Gravitasi: Ubin Geser ke Kiri!' },
    right: { icon: '➡️', short: '➡️ Kanan', label: 'Geser Kanan', banner: '➡️ Gravitasi: Ubin Geser ke Kanan!' },
    split_v: { icon: '↕️', short: '↕️ Belah V', label: 'Belah Atas-Bawah', banner: '↕️ Gravitasi: Atas Naik, Bawah Turun!' },
    split_h: { icon: '↔️', short: '↔️ Belah H', label: 'Belah Kiri-Kanan', banner: '↔️ Gravitasi: Kiri-Kanan Memisah!' }
  };

  // Progressive Level Scaling: Setiap naik level, game bertambah sulit!
  // (Papan bertambah luas, jenis ikon bertambah banyak, timer lebih ketat, dan pola gravitasi aktif!)
  function getLevelConfig(difficulty, level, isPortrait = true) {
    const lvl = Math.max(1, parseInt(level, 10) || 1);
    let r = 6;
    let c = 6;
    let types = 8;
    let time = 300;
    let gravity = 'none';

    if (difficulty === 'easy') {
      // MUDAH: Bertahap dari papan diam hingga pengenalan gravitasi
      if (lvl === 1) {
        r = 4; c = 6; types = 6; time = 300; gravity = 'none'; // 24 ubin (Level perkenalan mudah)
      } else if (lvl === 2) {
        r = 6; c = 6; types = 8; time = 260; gravity = 'none'; // 36 ubin
      } else if (lvl === 3) {
        r = 8; c = 6; types = 10; time = 230; gravity = 'down'; // 48 ubin + Turun
      } else if (lvl === 4) {
        r = 8; c = 7; types = 12; time = 210; gravity = 'up'; // 56 ubin + Naik
      } else if (lvl === 5) {
        r = 8; c = 8; types = 12; time = 190; gravity = 'left'; // 64 ubin + Kiri
      } else {
        r = 8; c = 8; // 64 ubin
        types = Math.min(14, 12 + Math.floor((lvl - 5) / 2));
        time = Math.max(120, 190 - (lvl - 5) * 10);
        const easyRot = ['right', 'split_v', 'split_h', 'down', 'up', 'left'];
        gravity = easyRot[(lvl - 6) % easyRot.length];
      }
    } else if (difficulty === 'medium') {
      // SEDANG: Menengah, lebih cepat mengenalkan variasi gravitasi
      if (lvl === 1) {
        r = 6; c = 6; types = 8; time = 280; gravity = 'none'; // 36 ubin
      } else if (lvl === 2) {
        r = 8; c = 6; types = 10; time = 250; gravity = 'down'; // 48 ubin + Turun
      } else if (lvl === 3) {
        r = 8; c = 7; types = 12; time = 230; gravity = 'left'; // 56 ubin + Kiri
      } else if (lvl === 4) {
        r = 8; c = 8; types = 14; time = 210; gravity = 'split_v'; // 64 ubin + Belah V
      } else {
        r = 10; c = 8; // 80 ubin
        types = Math.min(16, 14 + Math.floor((lvl - 5) / 2));
        time = Math.max(100, 190 - (lvl - 5) * 10);
        const medRot = ['split_h', 'up', 'right', 'down', 'left', 'split_v'];
        gravity = medRot[(lvl - 5) % medRot.length];
      }
    } else {
      // SULIT: Menantang sejak Level 1 langsung menggunakan pola gravitasi!
      if (lvl === 1) {
        r = 8; c = 6; types = 12; time = 260; gravity = 'down'; // 48 ubin + Turun
      } else if (lvl === 2) {
        r = 8; c = 8; types = 14; time = 240; gravity = 'up'; // 64 ubin + Naik
      } else if (lvl === 3) {
        r = 10; c = 8; types = 15; time = 220; gravity = 'split_v'; // 80 ubin + Belah V
      } else if (lvl === 4) {
        r = 12; c = 8; types = 16; time = 200; gravity = 'split_h'; // 96 ubin + Belah H
      } else {
        r = 12; c = 8; types = 16;
        time = Math.max(90, 200 - (lvl - 4) * 15);
        const hardRot = ['right', 'left', 'split_v', 'split_h', 'down', 'up'];
        gravity = hardRot[(lvl - 5) % hardRot.length];
      }
    }

    // Orientasi: Di layar landscape (PC / tablet mendatar), balik r & c agar lebar horizontal
    if (!isPortrait && r > c) {
      const temp = r;
      r = c;
      c = temp;
    }

    return { rows: r, cols: c, types: types, time: time, gravity: gravity };
  }

  // State
  let currentDifficulty = localStorage.getItem('tilezy_diff') || 'easy';
  let currentLevel = getLevelForDifficulty(currentDifficulty);
  let totalScore = parseInt(localStorage.getItem('tilezy_score') || '0', 10);
  let bestScores = {
    easy: parseInt(localStorage.getItem('tilezy_best_easy') || '0', 10),
    medium: parseInt(localStorage.getItem('tilezy_best_medium') || '0', 10),
    hard: parseInt(localStorage.getItem('tilezy_best_hard') || '0', 10)
  };

  let boosters = {
    hint: parseInt(localStorage.getItem('tilezy_hint_count') || '3', 10),
    shuffle: parseInt(localStorage.getItem('tilezy_shuffle_count') || '3', 10),
    magic: parseInt(localStorage.getItem('tilezy_magic_count') || '2', 10)
  };

  let activeTheme = localStorage.getItem('tilezy_theme') || 'animals';
  let isDarkMode = localStorage.getItem('tilezy_dark_mode') === 'true';
  let playerUsername = localStorage.getItem('tilezy_username') || '';

  // Game Engine & Timer State
  let engine = null;
  let selectedTile = null;
  let isProcessingMatch = false;
  let isPaused = false;
  let remainingTime = 300;
  let maxTime = 300;
  let timerInterval = null;
  let currentLevelScore = 0;
  let comboCount = 0;
  let maxComboInRound = 1;
  let lastMatchTime = 0;
  let tileSize = 44;
  let currentGridGap = 3;
  let previousView = 'home';

  // State Persistence: Simpan & Lanjutkan Langkah Terakhir
  const SAVE_GAME_KEY = 'tilezy_saved_game';

  function saveGameState() {
    if (!engine || !viewGame || !viewGame.classList.contains('active')) return;
    if (engine.isCleared()) {
      clearSavedGameState();
      return;
    }
    const state = {
      difficulty: currentDifficulty,
      level: currentLevel,
      levelScore: currentLevelScore,
      totalScore: totalScore,
      theme: activeTheme,
      rows: engine.rows,
      cols: engine.cols,
      numTypes: engine.numTypes,
      gravity: engine.gravity || 'none',
      board: engine.board,
      remainingTime: remainingTime,
      maxTime: maxTime,
      savedAt: Date.now()
    };
    try {
      localStorage.setItem(SAVE_GAME_KEY, JSON.stringify(state));
    } catch (e) {
      console.warn('Gagal menyimpan progres:', e);
    }
  }

  function getSavedGameState() {
    try {
      const raw = localStorage.getItem(SAVE_GAME_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && parsed.board && Array.isArray(parsed.board) && parsed.difficulty === currentDifficulty) {
        return parsed;
      }
    } catch (e) { }
    return null;
  }

  function clearSavedGameState() {
    try {
      localStorage.removeItem(SAVE_GAME_KEY);
    } catch (e) { }
  }

  // DOM Views
  const viewWelcome = document.getElementById('view-welcome');
  const viewHome = document.getElementById('view-home');
  const viewThemesPage = document.getElementById('view-themes-page');
  const viewGame = document.getElementById('view-game');

  // DOM Elements - Welcome Screen
  const btnToggleDarkWelcome = document.getElementById('btn-toggle-dark-welcome');
  const btnWelcomeBack = document.getElementById('btn-welcome-back');
  const btnWelcomeLogout = document.getElementById('btn-welcome-logout');
  const inputWelcomeUsername = document.getElementById('input-welcome-username');
  const welcomeUsernameHelper = document.getElementById('welcome-username-helper');
  const btnWelcomeSubmit = document.getElementById('btn-welcome-submit');

  // DOM Elements - Home
  const diffPills = document.querySelectorAll('.diff-pill');
  const btnHomePlay = document.getElementById('btn-home-play');
  const tabHome = document.getElementById('tab-home');
  const tabScore = document.getElementById('tab-score');
  const tabThemes = document.getElementById('tab-themes');
  const tabSettings = document.getElementById('tab-settings');
  const btnToggleDarkMode = document.getElementById('btn-toggle-dark-mode');

  // DOM Elements - Themes Page
  const btnBackThemes = document.getElementById('btn-back-themes');
  const themesPageGrid = document.getElementById('themes-page-grid');

  // DOM Elements - Game
  const btnBackHome = document.getElementById('btn-back-home');
  const levelDisplay = document.getElementById('level-display');
  const gravityBadge = document.getElementById('gravity-badge');
  const levelProgressFill = document.getElementById('level-progress-fill');
  const timeDisplay = document.getElementById('time-display');
  const remainingDisplay = document.getElementById('remaining-display');
  const scoreDisplay = document.getElementById('score-display');
  const btnGameReload = document.getElementById('btn-game-reload');
  const btnPause = document.getElementById('btn-pause');
  const boardArea = document.getElementById('board-area');
  const boardContainer = document.getElementById('board-container');
  const tileGrid = document.getElementById('tile-grid');
  const lineCanvas = document.getElementById('line-canvas');
  const canvasCtx = lineCanvas.getContext('2d');
  const floatLayer = document.getElementById('float-layer');

  // Booster Elements
  const hintCountEl = document.getElementById('hint-count');
  const shuffleCountEl = document.getElementById('shuffle-count');
  const magicCountEl = document.getElementById('magic-count');
  const btnHint = document.getElementById('btn-hint');
  const btnShuffle = document.getElementById('btn-shuffle');
  const btnMagicPair = document.getElementById('btn-magic-pair');
  const btnThemeQuick = document.getElementById('btn-theme-quick');
  const quickThemeIcon = document.getElementById('quick-theme-icon');

  // Modals
  const modalScore = document.getElementById('modal-score');
  const modalSettings = document.getElementById('modal-settings');
  const modalPause = document.getElementById('modal-pause');
  const modalWin = document.getElementById('modal-win');
  const modalGameOver = document.getElementById('modal-gameover');
  const modalLeaveConfirm = document.getElementById('modal-leave-confirm');
  const btnLeaveCancel = document.getElementById('btn-leave-cancel');
  const btnLeaveConfirm = document.getElementById('btn-leave-confirm');
  const gameoverRemaining = document.getElementById('gameover-remaining');
  const gameoverScore = document.getElementById('gameover-score');
  const btnGameoverHome = document.getElementById('btn-gameover-home');
  const btnGameoverRetry = document.getElementById('btn-gameover-retry');
  const toggleDarkModeSettings = document.getElementById('toggle-dark-mode-settings');

  // Profile Elements
  const btnOpenProfile = document.getElementById('btn-open-profile');
  const homeUsernameBadge = document.getElementById('home-username-badge');
  const scoreUsernameDisplay = document.getElementById('score-username-display');
  const btnEditUsernameScore = document.getElementById('btn-edit-username-score');
  const btnLogoutScore = document.getElementById('btn-logout-score');
  const btnEditUsernameSettings = document.getElementById('btn-edit-username-settings');
  const btnLogoutSettings = document.getElementById('btn-logout-settings');

  // Confetti Canvas
  const confettiCanvas = document.getElementById('confetti-canvas');
  const confettiCtx = confettiCanvas.getContext('2d');
  let confettiParticles = [];
  let confettiAnimId = null;

  // PWA Banner
  const pwaBanner = document.getElementById('pwa-install-banner');
  const btnTriggerInstall = document.getElementById('btn-trigger-install');
  const btnCloseInstall = document.getElementById('btn-close-install');
  let deferredInstallPrompt = null;
  let isInstallDismissed = sessionStorage.getItem('tilezy_pwa_dismissed') === 'true';
  const isPwaInstalled = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

  function showInstallBanner() {
    if (!pwaBanner || isPwaInstalled || isInstallDismissed) return;
    if (viewHome.classList.contains('active')) {
      pwaBanner.style.display = 'flex';
    }
  }

  // Initialize Tilezy
  function init() {
    // Check clean link parameter ?new=1 or ?reset=1
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('new') || urlParams.has('reset')) {
      resetAllGameData(false);
      playerUsername = '';
      localStorage.removeItem('tilezy_username');
    }

    applyDarkMode(isDarkMode);
    updateUsernameDisplay();
    setupDifficultySelector();
    setupTabNavigation();
    setupThemesPage();
    setupModals();
    setupWelcomeScreen();
    setupGameControls();
    updateBoosterBadges();
    setupPWA();
    setupPullToRefresh();
    setupSwipeToBack();
    setupOfflineDetection();

    // Tampilan awal: jika belum memiliki username, tampilkan view-welcome yang mandiri
    if (!playerUsername) {
      switchView('welcome', false);
    } else {
      switchView('home', false);
    }

    window.addEventListener('resize', handleResize);
  }

  function resetAllGameData(notify = true) {
    clearSavedGameState();
    localStorage.removeItem('tilezy_score');
    localStorage.removeItem('tilezy_best_easy');
    localStorage.removeItem('tilezy_best_medium');
    localStorage.removeItem('tilezy_best_hard');
    localStorage.removeItem('tilezy_level_easy');
    localStorage.removeItem('tilezy_level_medium');
    localStorage.removeItem('tilezy_level_hard');
    localStorage.removeItem('tilezy_hint_count');
    localStorage.removeItem('tilezy_shuffle_count');
    localStorage.removeItem('tilezy_magic_count');

    totalScore = 0;
    bestScores = { easy: 0, medium: 0, hard: 0 };
    boosters = { hint: 3, shuffle: 3, magic: 2 };
    currentLevel = 1;
    currentLevelScore = 0;

    updateBestScoresDisplay();
    updateBoosterBadges();
    updateDifficultyUI();

    if (notify) {
      alert('Progres permainan berhasil direset ke Level 1!');
    }
  }

  // Dark Mode Management
  function applyDarkMode(enable) {
    isDarkMode = enable;
    document.body.classList.toggle('dark-mode', isDarkMode);
    localStorage.setItem('tilezy_dark_mode', isDarkMode);

    const updateToggleBtn = (btn) => {
      if (!btn) return;
      const icon = btn.querySelector('.mode-icon');
      const text = btn.querySelector('.mode-text');
      if (icon) icon.textContent = isDarkMode ? '☀️' : '🌙';
      if (text) text.textContent = isDarkMode ? 'Light' : 'Dark';
    };

    updateToggleBtn(btnToggleDarkMode);
    updateToggleBtn(btnToggleDarkWelcome);

    if (toggleDarkModeSettings) {
      if (isDarkMode) {
        toggleDarkModeSettings.textContent = 'ON';
        toggleDarkModeSettings.classList.add('on');
      } else {
        toggleDarkModeSettings.textContent = 'OFF';
        toggleDarkModeSettings.classList.remove('on');
      }
    }
  }

  function toggleDarkMode() {
    applyDarkMode(!isDarkMode);
  }

  // Difficulty Selector Setup & Level Indicator
  function updateDifficultyUI() {
    diffPills.forEach(pill => {
      pill.classList.toggle('active', pill.dataset.diff === currentDifficulty);
    });
    const diffLabel = document.getElementById('diff-label');
    if (diffLabel) {
      const diffName = currentDifficulty === 'easy' ? 'Mudah' : (currentDifficulty === 'medium' ? 'Sedang' : 'Sulit');
      const cfg = getLevelConfig(currentDifficulty, currentLevel);
      const totalTiles = cfg.rows * cfg.cols;
      const gInfo = GRAVITY_INFO[cfg.gravity] || GRAVITY_INFO.none;
      const gravPart = cfg.gravity !== 'none' ? ` · ${gInfo.short}` : '';
      diffLabel.innerHTML = `Tingkat Kesulitan: <strong>${diffName} (Level ${currentLevel} · ${totalTiles} Ubin${gravPart})</strong>`;
    }
  }

  function setupDifficultySelector() {
    updateDifficultyUI();

    diffPills.forEach(pill => {
      pill.addEventListener('click', () => {
        soundController.playClick();
        currentDifficulty = pill.dataset.diff;
        localStorage.setItem('tilezy_diff', currentDifficulty);
        currentLevel = getLevelForDifficulty(currentDifficulty);
        updateDifficultyUI();
      });
    });
  }

  let currentActiveView = 'home';

  // View Switcher (welcome, home, themes, game) dengan dukungan History API
  function switchView(viewName, updateHistory = true) {
    const fromView = currentActiveView;
    currentActiveView = viewName;

    if (fromView === 'game' && viewName !== 'game') {
      stopTimer();
      saveGameState();
    }

    // Bersihkan status aktif dari semua view screen
    [viewWelcome, viewHome, viewThemesPage, viewGame].forEach(v => {
      if (v) v.classList.remove('active');
    });

    if (viewName === 'welcome') {
      if (pwaBanner) pwaBanner.style.display = 'none';
      if (viewWelcome) viewWelcome.classList.add('active');
      if (inputWelcomeUsername) {
        inputWelcomeUsername.value = playerUsername || '';
        inputWelcomeUsername.classList.remove('input-error');
        setTimeout(() => inputWelcomeUsername.focus(), 250);
      }
      if (welcomeUsernameHelper) {
        welcomeUsernameHelper.textContent = '3–16 karakter: huruf, angka, atau garis bawah (_).';
        welcomeUsernameHelper.classList.remove('error');
      }
      if (btnWelcomeBack) {
        btnWelcomeBack.style.display = playerUsername ? 'inline-flex' : 'none';
      }
      if (btnWelcomeLogout) {
        btnWelcomeLogout.style.display = playerUsername ? 'flex' : 'none';
      }
      if (updateHistory) {
        history.pushState({ view: 'welcome' }, '', '#welcome');
      }
    } else if (viewName === 'game') {
      if (pwaBanner) pwaBanner.style.display = 'none';
      previousView = fromView === 'themes' ? (previousView || 'home') : 'home';
      if (viewGame) viewGame.classList.add('active');
      startRound();
      if (updateHistory) {
        history.pushState({ view: 'game' }, '', '#game');
      }
    } else if (viewName === 'themes') {
      if (pwaBanner) pwaBanner.style.display = 'none';
      previousView = fromView === 'themes' ? (previousView || 'home') : fromView;
      renderThemesPage();
      if (viewThemesPage) viewThemesPage.classList.add('active');
      if (updateHistory) {
        history.pushState({ view: 'themes' }, '', '#themes');
      }
    } else {
      currentActiveView = 'home';
      if (viewHome) viewHome.classList.add('active');
      updateBestScoresDisplay();
      updateUsernameDisplay();
      updateDifficultyUI();
      setActiveTab(tabHome);
      showInstallBanner();
      if (updateHistory && window.location.hash) {
        history.pushState({ view: 'home' }, '', window.location.pathname);
      }
    }
  }

  // Konfirmasi Keluar Game (Are you sure want to leave?)
  function requestLeaveGame() {
    soundController.playClick();
    stopTimer();
    saveGameState();
    if (modalLeaveConfirm) {
      modalLeaveConfirm.classList.add('active');
    }
  }

  function cancelLeaveGame() {
    soundController.playClick();
    if (modalLeaveConfirm) {
      modalLeaveConfirm.classList.remove('active');
    }
    // Lanjutkan timer jika masih berada di arena game dan tidak pause
    if (currentActiveView === 'game' && !isPaused) {
      startTimer();
    }
  }

  function confirmLeaveGame() {
    soundController.playClick();
    if (modalLeaveConfirm) {
      modalLeaveConfirm.classList.remove('active');
    }
    stopTimer();
    saveGameState();
    switchView('home');
  }

  // Navigasi Kembali (Digunakan oleh tombol back, swipe gesture, & popstate)
  function navigateBack() {
    // 1. Jika modal konfirmasi keluar game sedang aktif, batalkan (No) dan lanjutkan timer
    if (modalLeaveConfirm && modalLeaveConfirm.classList.contains('active')) {
      cancelLeaveGame();
      return;
    }

    // 2. Jika ada modal lain yang aktif (Score, Settings, Pause, Win), tutup modalnya terlebih dahulu
    const activeModal = document.querySelector('.modal-overlay.active');
    if (activeModal) {
      soundController.playClick();
      activeModal.classList.remove('active');
      return;
    }

    // 3. Jika di arena game, tampilkan dialog konfirmasi keluar ("Are you sure want to leave?")
    if (currentActiveView === 'game') {
      requestLeaveGame();
      return;
    }

    soundController.playClick();

    // 4. Jika di tampilan welcome (dan pemain sudah punya nama sebelumnya), kembali ke home
    if (currentActiveView === 'welcome') {
      if (playerUsername) {
        switchView('home', false);
        if (window.location.hash) {
          history.replaceState({ view: 'home' }, '', window.location.pathname);
        }
      }
      return;
    }

    // 5. Jika di halaman tema, kembali ke halaman sebelumnya (Home atau Game)
    if (currentActiveView === 'themes') {
      const targetView = previousView || 'home';
      switchView(targetView, false);
      if (window.location.hash) {
        history.replaceState({ view: targetView }, '', targetView === 'home' ? window.location.pathname : '#' + targetView);
      }
      return;
    }
  }

  // Setup Tabs & Navigation
  function setupTabNavigation() {
    tabHome.addEventListener('click', () => {
      soundController.playClick();
      setActiveTab(tabHome);
    });

    tabScore.addEventListener('click', () => {
      soundController.playClick();
      updateBestScoresDisplay();
      modalScore.classList.add('active');
    });

    tabThemes.addEventListener('click', () => {
      soundController.playClick();
      previousView = 'home';
      switchView('themes');
    });

    tabSettings.addEventListener('click', () => {
      soundController.playClick();
      updateSettingsUI();
      modalSettings.classList.add('active');
    });

    btnHomePlay.addEventListener('click', () => {
      soundController.playClick();
      // Pastikan ada username default jika belum ada
      if (!playerUsername) {
        playerUsername = 'Pemain';
        try {
          localStorage.setItem('tilezy_username', playerUsername);
        } catch (e) { }
        updateUsernameDisplay();
      }
      // LANGSUNG MULAI GAME! Tidak akan pernah kembali ke layar pengisian nama
      switchView('game');
    });

    if (btnOpenProfile) {
      btnOpenProfile.addEventListener('click', () => {
        soundController.playClick();
        switchView('welcome');
      });
    }

    if (btnEditUsernameScore) {
      btnEditUsernameScore.addEventListener('click', () => {
        soundController.playClick();
        modalScore.classList.remove('active');
        switchView('welcome');
      });
    }

    if (btnLogoutScore) {
      btnLogoutScore.addEventListener('click', () => {
        handleLogout();
      });
    }

    if (btnEditUsernameSettings) {
      btnEditUsernameSettings.addEventListener('click', () => {
        soundController.playClick();
        modalSettings.classList.remove('active');
        switchView('welcome');
      });
    }

    if (btnLogoutSettings) {
      btnLogoutSettings.addEventListener('click', () => {
        handleLogout();
      });
    }

    btnBackHome.addEventListener('click', () => {
      requestLeaveGame();
    });

    btnToggleDarkMode.addEventListener('click', () => {
      soundController.playClick();
      toggleDarkMode();
    });

    toggleDarkModeSettings.addEventListener('click', () => {
      soundController.playClick();
      toggleDarkMode();
    });

    btnBackThemes.addEventListener('click', () => {
      navigateBack();
    });
  }

  // Mobile Pull-to-Refresh Gesture (Alami tanpa tombol & tanpa logo)
  function setupPullToRefresh() {
    let startY = 0;
    let isPulling = false;
    const homeContainer = document.querySelector('.home-container');
    if (!homeContainer) return;

    homeContainer.addEventListener('touchstart', (e) => {
      if (viewHome.classList.contains('active') && homeContainer.scrollTop <= 0) {
        startY = e.touches[0].pageY;
        isPulling = true;
      } else {
        isPulling = false;
      }
    }, { passive: true });

    homeContainer.addEventListener('touchmove', (e) => {
      if (!isPulling) return;
      const currentY = e.touches[0].pageY;
      const diffY = currentY - startY;
      if (diffY < 0) {
        isPulling = false;
      }
    }, { passive: true });

    homeContainer.addEventListener('touchend', (e) => {
      if (!isPulling) return;
      const endY = e.changedTouches[0].pageY;
      const diffY = endY - startY;
      isPulling = false;
      if (diffY > 80 && homeContainer.scrollTop <= 0 && viewHome.classList.contains('active')) {
        window.location.reload();
      }
    }, { passive: true });
  }

  // Setup Gesture Swipe-to-Back di Layar HP
  function setupSwipeToBack() {
    let touchStartX = 0;
    let touchStartY = 0;
    let touchStartTime = 0;
    let isSwiping = false;

    // Pasang listener di halaman Tema dan Game
    const targets = [viewThemesPage, viewGame];

    targets.forEach(target => {
      if (!target) return;

      target.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) {
          touchStartX = e.touches[0].clientX;
          touchStartY = e.touches[0].clientY;
          touchStartTime = Date.now();
          isSwiping = true;
        }
      }, { passive: true });

      target.addEventListener('touchmove', (e) => {
        if (!isSwiping) return;
        const currentX = e.touches[0].clientX;
        const currentY = e.touches[0].clientY;
        const diffX = currentX - touchStartX;
        const diffY = currentY - touchStartY;

        // Jika menggeser ke kiri atau dominan vertikal (scroll ke atas/bawah), batalkan swipe back
        if (diffX < -10 || Math.abs(diffY) > Math.abs(diffX) * 1.1) {
          isSwiping = false;
        }
      }, { passive: true });

      target.addEventListener('touchend', (e) => {
        if (!isSwiping) return;
        const touchEndX = e.changedTouches[0].clientX;
        const touchEndY = e.changedTouches[0].clientY;
        const diffX = touchEndX - touchStartX;
        const diffY = touchEndY - touchStartY;
        const duration = Date.now() - touchStartTime;
        isSwiping = false;

        // Gestur swipe ke kanan (geser dari kiri ke kanan minimal 50px dalam waktu wajar)
        if (diffX > 50 && Math.abs(diffX) > Math.abs(diffY) * 1.1 && duration < 500) {
          navigateBack();
        }
      }, { passive: true });
    });

    // Handle Browser Popstate (tombol back fisik HP atau swipe gesture sistem Android/iOS)
    window.addEventListener('popstate', (e) => {
      // Jika modal konfirmasi keluar game aktif, batalkan (No) dan lanjutkan timer
      if (modalLeaveConfirm && modalLeaveConfirm.classList.contains('active')) {
        cancelLeaveGame();
        history.pushState({ view: 'game' }, '', '#game');
        return;
      }

      const activeModal = document.querySelector('.modal-overlay.active');
      if (activeModal) {
        activeModal.classList.remove('active');
        history.pushState({ view: currentActiveView }, '', currentActiveView === 'home' ? window.location.pathname : '#' + currentActiveView);
        return;
      }

      // Jika pemain menekan back browser/HP di sesi game, tahan dan tampilkan dialog konfirmasi
      if (currentActiveView === 'game') {
        history.pushState({ view: 'game' }, '', '#game');
        requestLeaveGame();
        return;
      }

      const stateView = (e.state && e.state.view) || (window.location.hash ? window.location.hash.replace('#', '') : 'home');

      if (stateView === 'welcome') {
        switchView('welcome', false);
      } else if (stateView === 'themes') {
        switchView('themes', false);
      } else if (stateView === 'game') {
        switchView('game', false);
      } else {
        switchView('home', false);
      }
    });

    // Set initial history state
    if (!window.location.hash) {
      history.replaceState({ view: 'home' }, '', window.location.pathname);
    }
  }

  function setActiveTab(activeEl) {
    [tabHome, tabScore, tabThemes, tabSettings].forEach(tab => {
      tab.classList.toggle('active', tab === activeEl);
    });
  }

  // DEDICATED THEMES PAGE SETUP (5 Themes with 4 preview tiles each)
  function setupThemesPage() {
    if (quickThemeIcon) quickThemeIcon.textContent = THEMES[activeTheme]?.badge || '🍬';
    renderThemesPage();
  }

  function renderThemesPage() {
    themesPageGrid.innerHTML = '';

    for (const key in THEMES) {
      const theme = THEMES[key];
      const isAct = key === activeTheme;

      const card = document.createElement('div');
      card.className = `theme-card-box ${isAct ? 'active' : ''}`;
      card.dataset.theme = key;

      // First 4 icons as preview
      const previewSvgs = theme.icons.slice(0, 4).map(svg => `
        <div class="mini-preview-tile">
          ${svg}
        </div>
      `).join('');

      card.innerHTML = `
        <div class="theme-badge-name">
          <span style="font-size: 1.3rem;">${theme.badge}</span>
          <span>${theme.name}</span>
        </div>
        <div class="theme-preview-tiles">
          ${previewSvgs}
        </div>
        <div class="theme-select-indicator">
          ${isAct ? 'Dipilih ✓' : 'Pilih'}
        </div>
      `;

      card.addEventListener('click', () => {
        soundController.playClick();
        setTheme(key);
      });

      themesPageGrid.appendChild(card);
    }
  }

  function setTheme(newTheme) {
    if (!THEMES[newTheme]) return;
    activeTheme = newTheme;
    localStorage.setItem('tilezy_theme', activeTheme);
    if (quickThemeIcon) quickThemeIcon.textContent = THEMES[activeTheme].badge;

    renderThemesPage();

    if (viewGame.classList.contains('active')) {
      renderBoardDOM();
    }
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const remS = s % 60;
    return `${String(m).padStart(2, '0')}:${String(remS).padStart(2, '0')}`;
  }

  function updateTimerUI() {
    if (!timeDisplay) return;
    timeDisplay.textContent = formatTime(remainingTime);
    if (remainingTime <= 30 && remainingTime > 0) {
      timeDisplay.classList.add('urgent');
    } else {
      timeDisplay.classList.remove('urgent');
    }
  }

  function startTimer() {
    stopTimer();
    updateTimerUI();
    timerInterval = setInterval(() => {
      if (isPaused) return;
      if (remainingTime > 0) {
        remainingTime--;
        updateTimerUI();
        if (remainingTime === 30) {
          soundController.playWrong();
          soundController.vibrate([120, 60, 120]);
        }
        if (remainingTime % 5 === 0) {
          saveGameState();
        }
        if (remainingTime <= 0) {
          handleTimeUp();
        }
      }
    }, 1000);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function handleTimeUp() {
    stopTimer();
    soundController.playGameOver();
    soundController.vibrate([200, 100, 200, 100, 400]);

    if (modalGameOver) {
      const remainingCount = engine ? engine.getRemainingCount() : 0;
      if (gameoverRemaining) gameoverRemaining.textContent = `${remainingCount} Ubin`;
      if (gameoverScore) gameoverScore.textContent = currentLevelScore.toLocaleString();
      modalGameOver.classList.add('active');
    }
  }

  function updateProgressUI() {
    if (!engine || !levelProgressFill) return;
    const totalTiles = engine.rows * engine.cols;
    const remaining = engine.getRemainingCount();
    const cleared = totalTiles - remaining;
    const pct = Math.min(100, Math.max(0, Math.round((cleared / totalTiles) * 100)));

    levelProgressFill.style.width = `${pct}%`;

    const s1 = document.getElementById('star-notch-1');
    const s2 = document.getElementById('star-notch-2');
    const s3 = document.getElementById('star-notch-3');

    if (s1) s1.classList.toggle('active', pct >= 33);
    if (s2) s2.classList.toggle('active', pct >= 66);
    if (s3) s3.classList.toggle('active', pct >= 100);
  }

  function updateHeaderUI() {
    if (levelDisplay) {
      levelDisplay.textContent = `LEVEL ${currentLevel}`;
    }
    if (gravityBadge && engine) {
      const gMode = engine.gravity || 'none';
      const gInfo = GRAVITY_INFO[gMode] || GRAVITY_INFO.none;
      if (gMode !== 'none' && gInfo.short) {
        gravityBadge.textContent = gInfo.short;
        gravityBadge.title = gInfo.label;
        gravityBadge.style.display = 'inline-flex';
      } else {
        gravityBadge.style.display = 'none';
      }
    }
    if (scoreDisplay) {
      scoreDisplay.textContent = currentLevelScore.toLocaleString();
    }
    if (remainingDisplay && engine) {
      remainingDisplay.textContent = `${engine.getRemainingCount()} Ubin`;
    }
    updateTimerUI();
    updateProgressUI();
  }

  // Start round
  function startRound(forceNew = false) {
    const isPortrait = boardArea ? (boardArea.clientHeight >= boardArea.clientWidth) : (window.innerHeight > window.innerWidth);
    const saved = !forceNew ? getSavedGameState() : null;
    let activeGravity = 'none';
    let isFreshRound = true;

    if (saved && saved.board && Array.isArray(saved.board)) {
      // Pulihkan langkah terakhir yang tersimpan persis di mana pemain berhenti!
      currentLevel = saved.level || currentLevel;
      const cfg = getLevelConfig(currentDifficulty, currentLevel, isPortrait);
      activeGravity = saved.gravity || cfg.gravity || 'none';
      engine = new OnetEngine(saved.rows, saved.cols, saved.numTypes || cfg.types, activeGravity);
      engine.board = saved.board;
      currentLevelScore = saved.levelScore || 0;
      maxTime = saved.maxTime || cfg.time || 300;
      remainingTime = (typeof saved.remainingTime === 'number' && saved.remainingTime > 0) ? saved.remainingTime : maxTime;
      isFreshRound = false;
    } else {
      currentLevel = getLevelForDifficulty(currentDifficulty);
      const cfg = getLevelConfig(currentDifficulty, currentLevel, isPortrait);
      activeGravity = cfg.gravity || 'none';

      engine = new OnetEngine(cfg.rows, cfg.cols, cfg.types, activeGravity);
      currentLevelScore = 0;
      maxTime = cfg.time || 300;
      remainingTime = maxTime;
    }

    comboCount = 0;
    maxComboInRound = 1;
    lastMatchTime = 0;
    selectedTile = null;
    isProcessingMatch = false;
    isPaused = false;

    updateHeaderUI();
    calculateAndRenderGrid();
    saveGameState();
    startTimer();

    if (isFreshRound && activeGravity !== 'none') {
      const gInfo = GRAVITY_INFO[activeGravity];
      if (gInfo && gInfo.banner) {
        setTimeout(() => showComboBanner(gInfo.banner), 180);
      }
    }
  }

  // Responsive Grid Calculation (Menjamin seluruh ubin muat tanpa terpotong)
  function calculateAndRenderGrid() {
    if (!engine) return;

    const rCount = engine.rows;
    const cCount = engine.cols;

    // Sediakan ruang bernapas aman 28-36px untuk lintasan garis luar di sekeliling papan
    const availWidth = Math.max(180, boardArea.clientWidth - 32);
    const availHeight = Math.max(180, boardArea.clientHeight - 32);

    const gap = cCount >= 10 ? 2 : 3;
    currentGridGap = gap;

    // Hitung ukuran ubin yang pas tanpa overflow
    const sizeW = Math.floor((availWidth - (cCount - 1) * gap) / cCount);
    const sizeH = Math.floor((availHeight - (rCount - 1) * gap) / rCount);
    tileSize = Math.min(56, Math.max(20, Math.min(sizeW, sizeH)));

    tileGrid.style.gridTemplateColumns = `repeat(${cCount}, ${tileSize}px)`;
    tileGrid.style.gap = `${gap}px`;

    renderBoardDOM();
    updateCanvasSize();
  }

  function updateCanvasSize() {
    const rect = boardArea.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    lineCanvas.width = Math.round(rect.width * dpr);
    lineCanvas.height = Math.round(rect.height * dpr);
    lineCanvas.style.width = `${rect.width}px`;
    lineCanvas.style.height = `${rect.height}px`;
    canvasCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // Render DOM Tiles from Engine (dengan animasi geser halus saat gravitasi aktif)
  function renderBoardDOM(movements = []) {
    if (!engine) return;
    tileGrid.innerHTML = '';
    const theme = THEMES[activeTheme] || THEMES.animals || THEMES.fruits;
    const rCount = engine.rows;
    const cCount = engine.cols;

    for (let r = 1; r <= rCount; r++) {
      for (let c = 1; c <= cCount; c++) {
        const val = engine.board[r][c];
        const tile = document.createElement('div');
        tile.className = 'tile';
        tile.dataset.r = r;
        tile.dataset.c = c;
        tile.style.width = `${tileSize}px`;
        tile.style.height = `${tileSize}px`;

        if (val === 0) {
          tile.classList.add('empty');
        } else {
          const iconSvg = theme.icons[(val - 1) % theme.icons.length];
          tile.innerHTML = iconSvg;
        }

        tileGrid.appendChild(tile);
      }
    }

    if (movements && movements.length > 0) {
      const moveMap = new Map();
      movements.forEach(m => moveMap.set(`${m.toR},${m.toC}`, m));
      const step = tileSize + currentGridGap;
      const movedTargets = [];

      tileGrid.querySelectorAll('.tile:not(.empty)').forEach(el => {
        const m = moveMap.get(`${el.dataset.r},${el.dataset.c}`);
        if (m) {
          const dx = (m.fromC - m.toC) * step;
          const dy = (m.fromR - m.toR) * step;
          el.style.transition = 'none';
          el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
          movedTargets.push(el);
        }
      });

      if (movedTargets.length > 0) {
        void tileGrid.offsetWidth;
        movedTargets.forEach(el => {
          el.style.transition = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1)';
          el.style.transform = 'translate3d(0, 0, 0)';
        });
        setTimeout(() => {
          movedTargets.forEach(el => {
            if (el.isConnected) {
              el.style.transition = '';
              el.style.transform = '';
            }
          });
        }, 240);
      }
    }
  }

  function getTileEl(r, c) {
    return tileGrid.querySelector(`.tile[data-r="${r}"][data-c="${c}"]`);
  }

  // Tile Selection & Matching Logic
  function handleTileClick(r, c) {
    if (isPaused || isProcessingMatch) return;
    if (engine.board[r][c] === 0) return;

    soundController.playClick();
    clearHints();

    const clickedEl = getTileEl(r, c);
    if (clickedEl) {
      clickedEl.style.transition = '';
      clickedEl.style.transform = '';
    }

    if (!selectedTile) {
      selectedTile = { r, c };
      clickedEl.classList.add('selected');
      soundController.playSelect();
      return;
    }

    if (selectedTile.r === r && selectedTile.c === c) {
      clickedEl.classList.remove('selected');
      selectedTile = null;
      return;
    }

    const prevEl = getTileEl(selectedTile.r, selectedTile.c);

    // Jika memilih 2 ubin yang BERBEDA jenis: getarkan ubin & picu efek getar salah
    if (engine.board[r][c] !== engine.board[selectedTile.r][selectedTile.c]) {
      soundController.playWrong();
      soundController.vibrate([60, 40, 60]);

      if (prevEl) {
        prevEl.classList.remove('selected');
        prevEl.classList.add('shake');
      }
      clickedEl.classList.add('shake');

      setTimeout(() => {
        if (prevEl) prevEl.classList.remove('shake');
        clickedEl.classList.remove('shake');
      }, 380);

      selectedTile = null;
      return;
    }

    // Ubin sama jenis -> Cek Jalur Jalan Kosong
    const path = engine.findPath(selectedTile.r, selectedTile.c, r, c);

    if (path) {
      isProcessingMatch = true;
      clickedEl.classList.add('selected');
      executeMatch(selectedTile, { r, c }, path);
    } else {
      // Ubin sama jenis tetapi terhalang ubin lain
      soundController.playWrong();
      soundController.vibrate([60, 40, 60]);
      if (prevEl) prevEl.classList.add('shake');
      clickedEl.classList.add('shake');
      setTimeout(() => {
        if (prevEl) prevEl.classList.remove('shake');
        clickedEl.classList.remove('shake');
      }, 380);
    }
  }

  // Execute Match (NO GRAVITY - Empty space stays where it is!)
  function executeMatch(p1, p2, path) {
    const now = Date.now();
    if (now - lastMatchTime < 3500) {
      comboCount++;
    } else {
      comboCount = 1;
    }
    lastMatchTime = now;
    if (comboCount > maxComboInRound) {
      maxComboInRound = comboCount;
    }

    drawConnectingPath(path);
    soundController.playLine();
    soundController.playMatch(comboCount);
    soundController.vibrate(30);

    const basePts = 100;
    const comboPts = comboCount > 1 ? comboCount * 50 : 0;
    const earned = basePts + comboPts;
    currentLevelScore += earned;
    updateHeaderUI();

    const el1 = getTileEl(p1.r, p1.c);
    const el2 = getTileEl(p2.r, p2.c);
    if (el2) spawnFloatingScore(`+${earned}`, el2);
    if (comboCount > 1) showComboBanner(`COMBO x${comboCount}! ✨`);

    setTimeout(() => {
      if (el1) el1.classList.add('clearing');
      if (el2) el2.classList.add('clearing');
    }, 120);

    setTimeout(() => {
      const movements = engine.removePair(p1.r, p1.c, p2.r, p2.c);
      clearCanvas();
      selectedTile = null;

      renderBoardDOM(movements);
      isProcessingMatch = false;
      updateHeaderUI();

      if (engine.isCleared()) {
        handleLevelWin();
      } else if (!engine.hasValidMoves()) {
        handleDeadlock();
      } else {
        saveGameState();
      }
    }, 240);
  }

  // Penjajaran koordinat ortogonal (Menjamin 100% siku-siku 90° lurus sempurna tanpa miring atau melengkung)
  function alignOrthogonalCoords(pts, coords) {
    if (!pts || pts.length < 2) return coords;

    if (pts.length === 2) {
      // 0 belokan: garis lurus horizontal atau vertikal murni
      if (pts[0].r === pts[1].r) {
        coords[1].y = coords[0].y;
      } else if (pts[0].c === pts[1].c) {
        coords[1].x = coords[0].x;
      }
    } else if (pts.length === 3) {
      // 1 belokan: bentuk siku L murni (90° tajam dan tegas)
      if (pts[0].r === pts[1].r) {
        // H -> V
        coords[1].y = coords[0].y;
        coords[1].x = coords[2].x;
      } else {
        // V -> H
        coords[1].x = coords[0].x;
        coords[1].y = coords[2].y;
      }
    } else if (pts.length === 4) {
      // 2 belokan: bentuk siku Z atau U murni (dua sudut siku 90° tajam dan tegas)
      if (pts[0].r === pts[1].r) {
        // H -> V -> H
        coords[1].y = coords[0].y;
        coords[2].y = coords[3].y;
        coords[2].x = coords[1].x;
      } else {
        // V -> H -> V
        coords[1].x = coords[0].x;
        coords[2].x = coords[3].x;
        coords[2].y = coords[1].y;
      }
    } else {
      // Menjaga garis lurus ortogonal untuk setiap segmen
      for (let i = 0; i < pts.length - 1; i++) {
        if (pts[i].r === pts[i + 1].r) {
          coords[i + 1].y = coords[i].y;
        } else if (pts[i].c === pts[i + 1].c) {
          coords[i + 1].x = coords[i].x;
        }
      }
    }

    return coords;
  }

  // Draw connecting beam (Garis penghubung ubin menyala utuh, lurus siku-siku tajam tanpa melengkung)
  function drawConnectingPath(path) {
    clearCanvas();
    if (!path || path.length < 2) return;

    // Sederhanakan titik-titik jika ada segmen kolinear
    const simplified = [path[0]];
    for (let i = 1; i < path.length - 1; i++) {
      const prev = simplified[simplified.length - 1];
      const cur = path[i];
      const next = path[i + 1];
      if ((prev.r === cur.r && cur.r === next.r) || (prev.c === cur.c && cur.c === next.c)) {
        continue;
      }
      simplified.push(cur);
    }
    simplified.push(path[path.length - 1]);

    let coords = simplified.map(pt => getPixelCoordForGridCell(pt.r, pt.c));
    coords = alignOrthogonalCoords(simplified, coords);

    // 1. Lapisan luar bercahaya lembut (Outer Glow Halo)
    canvasCtx.save();
    canvasCtx.shadowColor = '#FFD66B';
    canvasCtx.shadowBlur = 6;
    canvasCtx.strokeStyle = '#FFE082';
    canvasCtx.lineWidth = 6;
    canvasCtx.lineCap = 'square';
    canvasCtx.lineJoin = 'miter';
    canvasCtx.miterLimit = 4;

    canvasCtx.beginPath();
    canvasCtx.moveTo(coords[0].x, coords[0].y);
    for (let i = 1; i < coords.length; i++) {
      canvasCtx.lineTo(coords[i].x, coords[i].y);
    }
    canvasCtx.stroke();
    canvasCtx.restore();

    // 2. Garis inti coral terang & lurus siku-siku (Vibrant Inner Core Beam)
    canvasCtx.save();
    canvasCtx.strokeStyle = '#FF5252';
    canvasCtx.lineWidth = 3;
    canvasCtx.lineCap = 'square';
    canvasCtx.lineJoin = 'miter';
    canvasCtx.miterLimit = 4;

    canvasCtx.beginPath();
    canvasCtx.moveTo(coords[0].x, coords[0].y);
    for (let i = 1; i < coords.length; i++) {
      canvasCtx.lineTo(coords[i].x, coords[i].y);
    }
    canvasCtx.stroke();
    canvasCtx.restore();
  }

  function clearCanvas() {
    canvasCtx.save();
    canvasCtx.setTransform(1, 0, 0, 1, 0, 0);
    canvasCtx.clearRect(0, 0, lineCanvas.width, lineCanvas.height);
    canvasCtx.restore();
  }

  function getPixelCoordForGridCell(r, c) {
    const isPortrait = boardArea ? (boardArea.clientHeight >= boardArea.clientWidth) : (window.innerHeight > window.innerWidth);
    const fallbackCfg = getLevelConfig(currentDifficulty, currentLevel, isPortrait);
    const rMax = engine ? engine.rows : fallbackCfg.rows;
    const cMax = engine ? engine.cols : fallbackCfg.cols;
    const canvasRect = lineCanvas.getBoundingClientRect();

    // Jika sel berada di dalam papan ubin (1 <= r <= rMax && 1 <= c <= cMax)
    if (r >= 1 && r <= rMax && c >= 1 && c <= cMax) {
      const tileEl = getTileEl(r, c);
      if (tileEl) {
        const tRect = tileEl.getBoundingClientRect();
        return {
          x: (tRect.left + tRect.width / 2) - canvasRect.left,
          y: (tRect.top + tRect.height / 2) - canvasRect.top
        };
      }
    }

    // Ambil batas koordinat ubin sudut pertama (1,1) dan terakhir (rMax, cMax)
    const firstTile = getTileEl(1, 1);
    const lastTile = getTileEl(rMax, cMax);

    let firstX = 24, firstY = 24, lastX = canvasRect.width - 24, lastY = canvasRect.height - 24;
    if (firstTile && lastTile) {
      const fRect = firstTile.getBoundingClientRect();
      const lRect = lastTile.getBoundingClientRect();
      firstX = (fRect.left + fRect.width / 2) - canvasRect.left;
      firstY = (fRect.top + fRect.height / 2) - canvasRect.top;
      lastX = (lRect.left + lRect.width / 2) - canvasRect.left;
      lastY = (lRect.top + lRect.height / 2) - canvasRect.top;
    }

    const halfTile = tileSize / 2;
    const leftEdge = firstX - halfTile;
    const rightEdge = lastX + halfTile;
    const topEdge = firstY - halfTile;
    const bottomEdge = lastY + halfTile;

    // Jarak lintasan luar (di luar sisi ubin, namun tetap di dalam canvas & layar)
    const laneDistX = Math.max(8, Math.min(18, Math.round((leftEdge - 4) * 0.75)));
    const laneDistY = Math.max(10, Math.min(22, Math.round((topEdge - 4) * 0.85)));

    let x = 0;
    let y = 0;

    // Hitung koordinat X
    if (c === 0) {
      // Lintasan luar sebelah kiri
      x = Math.max(5, leftEdge - laneDistX);
    } else if (c > cMax) {
      // Lintasan luar sebelah kanan
      x = Math.min(canvasRect.width - 5, rightEdge + laneDistX);
    } else {
      // Sejajar kolom c
      const colTile = getTileEl(1, c) || getTileEl(Math.min(rMax, Math.max(1, r)), c);
      if (colTile) {
        const tRect = colTile.getBoundingClientRect();
        x = (tRect.left + tRect.width / 2) - canvasRect.left;
      } else {
        const step = (lastX - firstX) / Math.max(1, cMax - 1);
        x = firstX + (c - 1) * step;
      }
    }

    // Hitung koordinat Y
    if (r === 0) {
      // Lintasan luar sebelah atas
      y = Math.max(5, topEdge - laneDistY);
    } else if (r > rMax) {
      // Lintasan luar sebelah bawah
      y = Math.min(canvasRect.height - 5, bottomEdge + laneDistY);
    } else {
      // Sejajar baris r
      const rowTile = getTileEl(r, 1) || getTileEl(r, Math.min(cMax, Math.max(1, c)));
      if (rowTile) {
        const tRect = rowTile.getBoundingClientRect();
        y = (tRect.top + tRect.height / 2) - canvasRect.top;
      } else {
        const step = (lastY - firstY) / Math.max(1, rMax - 1);
        y = firstY + (r - 1) * step;
      }
    }

    return { x, y };
  }

  function spawnFloatingScore(text, targetEl) {
    const rect = targetEl.getBoundingClientRect();
    const containerRect = boardContainer.getBoundingClientRect();

    const floatEl = document.createElement('div');
    floatEl.className = 'floating-score';
    floatEl.textContent = text;
    floatEl.style.left = `${(rect.left + rect.width / 2) - containerRect.left}px`;
    floatEl.style.top = `${(rect.top + rect.height / 2) - containerRect.top}px`;

    floatLayer.appendChild(floatEl);
    setTimeout(() => floatEl.remove(), 800);
  }

  function showComboBanner(text) {
    const banner = document.createElement('div');
    banner.className = 'combo-banner';
    banner.textContent = text;
    floatLayer.appendChild(banner);
    setTimeout(() => banner.remove(), 950);
  }

  function handleDeadlock() {
    showComboBanner('🔀 Mengacak Ubin...');
    soundController.playShuffle();
    setTimeout(() => {
      engine.shuffle();
      renderBoardDOM();
    }, 600);
  }

  // CUTE LEVEL WIN CELEBRATION (Dancing Mascot + Confetti Shower)
  function handleLevelWin() {
    stopTimer();
    clearSavedGameState();
    soundController.playWin();

    const timeBonus = Math.max(0, remainingTime) * 10;
    currentLevelScore += timeBonus;

    totalScore += currentLevelScore;
    if (currentLevelScore > bestScores[currentDifficulty]) {
      bestScores[currentDifficulty] = currentLevelScore;
      localStorage.setItem(`tilezy_best_${currentDifficulty}`, currentLevelScore);
    }
    localStorage.setItem('tilezy_score', totalScore);

    // Populate win modal stats
    document.getElementById('win-score').textContent = `+${currentLevelScore.toLocaleString()}`;
    document.getElementById('win-combo').textContent = `x${maxComboInRound}`;
    document.getElementById('win-total').textContent = totalScore.toLocaleString();

    // 3 Golden Stars
    const starContainer = document.getElementById('win-stars');
    const starEls = starContainer.querySelectorAll('.star');
    starEls.forEach((el, idx) => {
      el.classList.remove('earned');
      setTimeout(() => el.classList.add('earned'), 200 + idx * 150);
    });

    // Launch Confetti Shower!
    startConfettiShower();

    const winTitle = modalWin.querySelector('.modal-title');
    if (winTitle) {
      winTitle.textContent = playerUsername ? `HEBAT, ${playerUsername}! 🎉` : 'HEBAT BANGET! 🎉';
    }

    const btnWinNext = document.getElementById('btn-win-next');
    if (btnWinNext) {
      const isPortrait = boardArea ? (boardArea.clientHeight >= boardArea.clientWidth) : (window.innerHeight > window.innerWidth);
      const nextCfg = getLevelConfig(currentDifficulty, currentLevel + 1, isPortrait);
      const gInfo = GRAVITY_INFO[nextCfg.gravity] || GRAVITY_INFO.none;
      const gIcon = nextCfg.gravity !== 'none' ? ` · ${gInfo.icon}` : '';
      btnWinNext.textContent = `Lanjut Level ${currentLevel + 1} (${nextCfg.rows * nextCfg.cols} Ubin${gIcon}) ▶`;
    }

    modalWin.classList.add('active');
  }

  // CONFETTI SHOWER GENERATOR
  function startConfettiShower() {
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
    confettiParticles = [];

    const colors = ['#FF8B7B', '#FFD66B', '#9CD9C8', '#B9ACF5', '#FFA96B'];
    for (let i = 0; i < 60; i++) {
      confettiParticles.push({
        x: Math.random() * confettiCanvas.width,
        y: Math.random() * -confettiCanvas.height,
        w: 8 + Math.random() * 8,
        h: 12 + Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        vx: (Math.random() - 0.5) * 3,
        vy: 3 + Math.random() * 4,
        rot: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 8
      });
    }

    if (confettiAnimId) cancelAnimationFrame(confettiAnimId);
    let frames = 0;

    function renderConfetti() {
      frames++;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

      confettiParticles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        p.rot += p.rotSpeed;

        confettiCtx.save();
        confettiCtx.translate(p.x, p.y);
        confettiCtx.rotate((p.rot * Math.PI) / 180);
        confettiCtx.fillStyle = p.color;
        confettiCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        confettiCtx.restore();
      });

      if (frames < 200) {
        confettiAnimId = requestAnimationFrame(renderConfetti);
      } else {
        confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
      }
    }

    renderConfetti();
  }

  // Boosters
  function useHint() {
    if (isPaused || isProcessingMatch) return;
    if (boosters.hint <= 0) {
      showComboBanner('Bantuan Habis!');
      return;
    }

    const hintMove = engine.getHint();
    if (!hintMove) {
      showComboBanner('Tidak ada langkah!');
      return;
    }

    boosters.hint--;
    updateBoosterBadges();
    soundController.playHint();

    clearHints();
    const el1 = getTileEl(hintMove.p1.r, hintMove.p1.c);
    const el2 = getTileEl(hintMove.p2.r, hintMove.p2.c);

    if (el1) el1.classList.add('hinted');
    if (el2) el2.classList.add('hinted');

    drawConnectingPath(hintMove.path);
    setTimeout(clearCanvas, 1200);
  }

  function useShuffle() {
    if (isPaused || isProcessingMatch) return;
    if (boosters.shuffle <= 0) {
      showComboBanner('Acak Habis!');
      return;
    }

    boosters.shuffle--;
    updateBoosterBadges();
    soundController.playShuffle();

    clearHints();
    if (selectedTile) {
      const prevEl = getTileEl(selectedTile.r, selectedTile.c);
      if (prevEl) prevEl.classList.remove('selected');
      selectedTile = null;
    }

    engine.shuffle();
    renderBoardDOM();
    showComboBanner('Papan Diacak! 🔀');
    saveGameState();
  }

  // Magic Auto-Match Booster (matches 1 pair instantly!)
  function useMagicPair() {
    if (isPaused || isProcessingMatch) return;
    if (boosters.magic <= 0) {
      showComboBanner('Sihir Habis!');
      return;
    }

    const move = engine.getHint();
    if (!move) {
      showComboBanner('Tidak ada langkah!');
      return;
    }

    boosters.magic--;
    updateBoosterBadges();
    showComboBanner('🪄 Sihir Memasangkan!');

    clearHints();
    if (selectedTile) {
      const prevEl = getTileEl(selectedTile.r, selectedTile.c);
      if (prevEl) prevEl.classList.remove('selected');
      selectedTile = null;
    }

    isProcessingMatch = true;
    executeMatch(move.p1, move.p2, move.path);
  }

  function clearHints() {
    tileGrid.querySelectorAll('.tile.hinted').forEach(el => el.classList.remove('hinted'));
  }

  function updateBoosterBadges() {
    hintCountEl.textContent = boosters.hint;
    shuffleCountEl.textContent = boosters.shuffle;
    magicCountEl.textContent = boosters.magic;

    localStorage.setItem('tilezy_hint_count', boosters.hint);
    localStorage.setItem('tilezy_shuffle_count', boosters.shuffle);
    localStorage.setItem('tilezy_magic_count', boosters.magic);

    btnHint.disabled = boosters.hint <= 0;
    btnShuffle.disabled = boosters.shuffle <= 0;
    btnMagicPair.disabled = boosters.magic <= 0;
  }

  function updateBestScoresDisplay() {
    document.getElementById('best-easy').textContent = bestScores.easy.toLocaleString();
    document.getElementById('best-medium').textContent = bestScores.medium.toLocaleString();
    document.getElementById('best-hard').textContent = bestScores.hard.toLocaleString();
    if (scoreUsernameDisplay) {
      scoreUsernameDisplay.textContent = playerUsername || 'Belum ada';
    }
  }

  // ========================================================
  // WELCOME SCREEN & USERNAME LOGIC (TAMPILAN AWAL MANDIRI)
  // ========================================================
  let isSubmittingName = false;

  function handleWelcomeSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (isSubmittingName) return;
    isSubmittingName = true;
    setTimeout(() => { isSubmittingName = false; }, 300);

    let rawVal = (inputWelcomeUsername ? inputWelcomeUsername.value : '').trim();
    if (!rawVal) {
      rawVal = 'Pemain';
    }

    if (rawVal.length > 20) {
      rawVal = rawVal.substring(0, 20);
    }

    playerUsername = rawVal;
    try {
      localStorage.setItem('tilezy_username', playerUsername);
    } catch (err) {
      console.warn('LocalStorage save error:', err);
    }

    updateUsernameDisplay();

    try {
      if (typeof soundController.playChime === 'function') {
        soundController.playChime();
      } else {
        soundController.playClick();
      }
    } catch (err) { }

    // Masuk ke Menu Utama (view-home)
    switchView('home');
  }

  function updateUsernameDisplay() {
    const displayName = playerUsername ? playerUsername : 'Buat Nama';
    if (homeUsernameBadge) {
      homeUsernameBadge.textContent = displayName;
    }
    if (scoreUsernameDisplay) {
      scoreUsernameDisplay.textContent = playerUsername || 'Belum ada';
    }
  }

  function setupWelcomeScreen() {
    const welcomeForm = document.getElementById('form-welcome-username');
    if (welcomeForm) {
      welcomeForm.addEventListener('submit', (e) => {
        handleWelcomeSubmit(e);
      });
    }

    if (btnWelcomeSubmit) {
      btnWelcomeSubmit.addEventListener('click', (e) => {
        handleWelcomeSubmit(e);
      });
      btnWelcomeSubmit.addEventListener('touchend', (e) => {
        handleWelcomeSubmit(e);
      }, { passive: true });
    }

    if (inputWelcomeUsername) {
      inputWelcomeUsername.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          handleWelcomeSubmit(e);
        }
      });
    }

    if (btnToggleDarkWelcome) {
      btnToggleDarkWelcome.addEventListener('click', () => {
        soundController.playClick();
        toggleDarkMode();
      });
    }

    if (btnWelcomeBack) {
      btnWelcomeBack.addEventListener('click', () => {
        soundController.playClick();
        if (playerUsername) {
          switchView('home');
        }
      });
    }

    if (btnWelcomeLogout) {
      btnWelcomeLogout.addEventListener('click', () => {
        handleLogout();
      });
    }
  }

  // Logout / Keluar Profil
  function handleLogout() {
    soundController.playClick();
    const nameToLogout = playerUsername || 'Pemain';
    if (confirm(`Apakah Anda yakin ingin keluar dari profil "${nameToLogout}"?`)) {
      playerUsername = '';
      try {
        localStorage.removeItem('tilezy_username');
      } catch (e) { }

      updateUsernameDisplay();

      // Tutup semua modal jika ada yang terbuka
      if (modalSettings) modalSettings.classList.remove('active');
      if (modalScore) modalScore.classList.remove('active');

      // Kembali ke layar welcome untuk buat nama baru
      switchView('welcome');

      if (inputWelcomeUsername) {
        inputWelcomeUsername.value = '';
        setTimeout(() => inputWelcomeUsername.focus(), 250);
      }
    }
  }

  function updateSettingsUI() {
    const sfxBtn = document.getElementById('toggle-sfx');
    const musicBtn = document.getElementById('toggle-music');
    sfxBtn.textContent = soundController.soundEnabled ? 'ON' : 'OFF';
    sfxBtn.classList.toggle('on', soundController.soundEnabled);
    musicBtn.textContent = soundController.musicEnabled ? 'ON' : 'OFF';
    musicBtn.classList.toggle('on', soundController.musicEnabled);
    toggleDarkModeSettings.textContent = isDarkMode ? 'ON' : 'OFF';
    toggleDarkModeSettings.classList.toggle('on', isDarkMode);
  }

  // Controls & Modals Setup
  function setupGameControls() {
    tileGrid.addEventListener('click', (e) => {
      const tile = e.target.closest('.tile');
      if (tile && !tile.classList.contains('empty')) {
        const r = parseInt(tile.dataset.r, 10);
        const c = parseInt(tile.dataset.c, 10);
        handleTileClick(r, c);
      }
    });

    btnHint.addEventListener('click', useHint);
    btnShuffle.addEventListener('click', useShuffle);
    btnMagicPair.addEventListener('click', useMagicPair);

    if (btnThemeQuick) {
      btnThemeQuick.addEventListener('click', () => {
        soundController.playClick();
        previousView = 'game';
        switchView('themes');
      });
    }

    if (btnLeaveCancel) {
      btnLeaveCancel.addEventListener('click', cancelLeaveGame);
    }

    if (btnLeaveConfirm) {
      btnLeaveConfirm.addEventListener('click', confirmLeaveGame);
    }

    if (modalLeaveConfirm) {
      modalLeaveConfirm.addEventListener('click', (e) => {
        if (e.target === modalLeaveConfirm) {
          cancelLeaveGame();
        }
      });
    }

    if (btnGameReload) {
      btnGameReload.addEventListener('click', () => {
        soundController.playClick();
        if (confirm(`Mulai ulang Level ${currentLevel} dari awal?`)) {
          stopTimer();
          clearSavedGameState();
          startRound(true);
        }
      });
    }

    if (btnGameoverRetry) {
      btnGameoverRetry.addEventListener('click', () => {
        soundController.playClick();
        if (modalGameOver) modalGameOver.classList.remove('active');
        clearSavedGameState();
        startRound(true);
      });
    }

    if (btnGameoverHome) {
      btnGameoverHome.addEventListener('click', () => {
        soundController.playClick();
        if (modalGameOver) modalGameOver.classList.remove('active');
        clearSavedGameState();
        switchView('home');
      });
    }

    if (btnPause) {
      btnPause.addEventListener('click', () => {
        soundController.playClick();
        isPaused = true;
        stopTimer();
        if (modalPause) modalPause.classList.add('active');
      });
    }

    const btnResume = document.getElementById('btn-resume');
    if (btnResume) {
      btnResume.addEventListener('click', () => {
        soundController.playClick();
        isPaused = false;
        startTimer();
        if (modalPause) modalPause.classList.remove('active');
      });
    }

    const btnPauseRestart = document.getElementById('btn-pause-restart');
    if (btnPauseRestart) {
      btnPauseRestart.addEventListener('click', () => {
        soundController.playClick();
        if (modalPause) modalPause.classList.remove('active');
        clearSavedGameState();
        startRound(true);
      });
    }

    const btnPauseHome = document.getElementById('btn-pause-home');
    if (btnPauseHome) {
      btnPauseHome.addEventListener('click', () => {
        soundController.playClick();
        if (modalPause) modalPause.classList.remove('active');
        saveGameState();
        switchView('home');
      });
    }

    document.getElementById('btn-win-replay').addEventListener('click', () => {
      soundController.playClick();
      modalWin.classList.remove('active');
      clearSavedGameState();
      startRound(true);
    });

    document.getElementById('btn-win-next').addEventListener('click', () => {
      soundController.playClick();
      modalWin.classList.remove('active');
      clearSavedGameState();
      currentLevel++;
      setLevelForDifficulty(currentDifficulty, currentLevel);
      startRound(true);
    });
  }

  function setupModals() {
    document.getElementById('btn-close-score').addEventListener('click', () => {
      soundController.playClick();
      modalScore.classList.remove('active');
      setActiveTab(tabHome);
    });

    document.getElementById('btn-close-settings').addEventListener('click', () => {
      soundController.playClick();
      modalSettings.classList.remove('active');
      setActiveTab(tabHome);
    });

    const btnResetData = document.getElementById('btn-reset-data');
    if (btnResetData) {
      btnResetData.addEventListener('click', () => {
        soundController.playClick();
        if (confirm('Apakah Anda yakin ingin mereset semua skor dan memulai ulang dari Level 1?')) {
          resetAllGameData(true);
          modalSettings.classList.remove('active');
          setActiveTab(tabHome);
        }
      });
    }

    document.getElementById('toggle-sfx').addEventListener('click', (e) => {
      const enabled = soundController.toggleSound();
      e.target.textContent = enabled ? 'ON' : 'OFF';
      e.target.classList.toggle('on', enabled);
      soundController.playClick();
    });

    document.getElementById('toggle-music').addEventListener('click', (e) => {
      const enabled = soundController.toggleMusic();
      e.target.textContent = enabled ? 'ON' : 'OFF';
      e.target.classList.toggle('on', enabled);
      soundController.playClick();
    });
  }

  function handleResize() {
    if (viewGame.classList.contains('active')) {
      calculateAndRenderGrid();
    }
  }

  // PWA setup dengan deteksi pembaruan otomatis
  function setupPWA() {
    if ('serviceWorker' in navigator) {
      let isRefreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!isRefreshing) {
          isRefreshing = true;
          window.location.reload();
        }
      });

      window.addEventListener('load', () => {
        navigator.serviceWorker.register('sw.js?v=4.4')
          .then(reg => {
            reg.update();
            console.log('Tilezy PWA Ready v4.4 (100% Offline)!');
          })
          .catch(err => console.log('SW error:', err));
      });

      // Periksa update setiap kali pemain kembali ke aplikasi, dan simpan progres saat backgrounded
      document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
          stopTimer();
          saveGameState();
        } else {
          if (viewGame && viewGame.classList.contains('active') && !isPaused && (!modalLeaveConfirm || !modalLeaveConfirm.classList.contains('active'))) {
            startTimer();
          }
          if (navigator.serviceWorker && navigator.serviceWorker.controller) {
            navigator.serviceWorker.getRegistration().then(reg => {
              if (reg) reg.update();
            });
          }
        }
      });

      window.addEventListener('beforeunload', () => {
        saveGameState();
      });
    }

    // Tampilkan banner di Home jika belum diinstal / belum ditutup
    setTimeout(() => {
      showInstallBanner();
    }, 1000);

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredInstallPrompt = e;
      showInstallBanner();
    });

    window.addEventListener('appinstalled', () => {
      if (pwaBanner) pwaBanner.style.display = 'none';
      deferredInstallPrompt = null;
    });

    function triggerInstallFlow() {
      soundController.playClick();
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.then((choice) => {
          if (choice && choice.outcome === 'accepted') {
            console.log('Tilezy PWA install accepted');
          }
          deferredInstallPrompt = null;
          if (pwaBanner) pwaBanner.style.display = 'none';
        });
      } else {
        // Panduan jika browser belum memicu direct prompt (Safari iOS / Browser menu)
        const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
        if (isIOS) {
          alert('Untuk menginstal di iPhone/iPad:\n1. Ketuk tombol Bagikan (Share) 📤 di Safari\n2. Gulir ke bawah lalu pilih "Tambah ke Layar Utama" (Add to Home Screen)');
        } else {
          alert('Untuk menginstal Tilezy:\nBuka menu browser (titik tiga ⋮ di kanan atas) lalu pilih "Instal Aplikasi" atau "Tambahkan ke Layar Utama".');
        }
      }
    }

    if (btnTriggerInstall) {
      btnTriggerInstall.addEventListener('click', (e) => {
        e.stopPropagation();
        triggerInstallFlow();
      });
    }

    if (pwaBanner) {
      pwaBanner.addEventListener('click', (e) => {
        if (e.target.closest('#btn-close-install')) return;
        triggerInstallFlow();
      });
    }

    if (btnCloseInstall) {
      btnCloseInstall.addEventListener('click', (e) => {
        e.stopPropagation();
        soundController.playClick();
        if (pwaBanner) pwaBanner.style.display = 'none';
        isInstallDismissed = true;
        sessionStorage.setItem('tilezy_pwa_dismissed', 'true');
      });
    }
  }

  // Deteksi Status Online / Offline & Konfirmasi Data Aman
  function setupOfflineDetection() {
    const toast = document.getElementById('offline-toast');
    if (!toast) return;

    function handleStatusChange() {
      if (!navigator.onLine) {
        toast.textContent = '📶 Mode Offline · Skor & Data Tetap Aman!';
        toast.style.background = 'var(--plum)';
        toast.style.display = 'flex';
      } else {
        toast.textContent = '🟢 Kembali Online';
        toast.style.background = 'var(--mint-dark)';
        toast.style.display = 'flex';
        setTimeout(() => {
          if (navigator.onLine) toast.style.display = 'none';
        }, 2200);
      }
    }

    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);

    // Cek status saat pertama buka
    if (!navigator.onLine) {
      handleStatusChange();
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
