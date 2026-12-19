/**
 * Classic Windows Hearts Engine (52-card deck, 4 players = You + 3 chosen friends)
 * Features:
 * - Alphabetical 10-person opponent roster reused from MAUMAU_ROSTER (pick 3)
 * - Classic 3-card passing cycle: Left -> Right -> Across -> Hold (repeat)
 * - 2♣ leads Trick 1; no penalty cards on Trick 1 unless forced
 * - Must follow led suit; Hearts cannot be led until broken unless forced
 * - Queen of Spades = 13 pts, Hearts = 1 pt each, Shoot the Moon (26 -> 0 / +26 others)
 * - Match plays to 100 pts (lowest score wins)
 * - 4-card cross trick table, winning-card highlight (1100ms pause), last-trick strip
 * - Full 6-language localization (DE, EN, ES, RU, SV, IT)
 */

const HEARTS_STORAGE_KEYS = {
  SELECTED_OPPONENTS: 'flakitaire_ht_selected_opponents',
  GAMES: 'flakitaire_ht_games',
  WINS: 'flakitaire_ht_wins'
};

const HT_AI_PLAY_DELAY_MS = 550;
const HT_TRICK_COMPLETE_DELAY_MS = 1100;
const HT_PASS_CYCLE = ['left', 'right', 'across', 'none'];
const HT_SUIT_ORDER = { clubs: 0, diamonds: 1, spades: 2, hearts: 3 };
const HT_TARGET_SCORE = 100;

const HEARTS_I18N = {
  de: {
    pageTitle: 'Klassisches Hearts - Schnaps Edition',
    title: 'Hearts',
    switcherName: 'Hearts',
    switcherDesc: 'Klassisches Windows-Kartenspiel (52 Karten)',
    statRound: 'RUNDE',
    statScore: 'PUNKTE',
    statTrick: 'STICH',
    opponentsBadgeNone: '👥 Gegner wählen',
    opponentsBadge: (names) => `👥 ${names.join(', ')}`,
    settingOpponents: 'Gegner (Hearts):',
    btnSelectOpponents: '👥 Gegner auswählen…',
    setupBadge: 'HEARTS',
    setupTitle: 'Gegner auswählen',
    setupSubtitle: (count) => `Wähle genau 3 Gegner (${count}/3 gewählt)`,
    setupRandom: '🎲 Zufällig',
    setupStart: 'Spiel starten',
    setupExactToast: 'Bitte wähle genau 3 Gegner.',
    setupMaxToast: 'Es sind genau 3 Gegner für Hearts erforderlich.',
    youName: 'Du',
    suitNames: { clubs: 'Kreuz', spades: 'Pik', hearts: 'Herz', diamonds: 'Karo' },
    passPrompt: {
      left: 'Wähle 3 Karten zum Weitergeben nach links',
      right: 'Wähle 3 Karten zum Weitergeben nach rechts',
      across: 'Wähle 3 Karten zum Weitergeben gegenüber'
    },
    passBtn: (count, dir) => {
      const arrows = { left: '← links', right: '→ rechts', across: '↑ gegenüber' };
      return `3 Karten ${arrows[dir] || ''} (${count}/3)`;
    },
    receivedToast: (names) => `Erhalten von ${names}!`,
    brokenBadge: '💔 Herz gebrochen',
    brokenToast: 'Herz wurde gebrochen!',
    queenSpadesToast: (name) => `${name} fängt die Pik-Dame (+13)!`,
    yourTurn: 'Du bist dran!',
    yourTurnLead2C: 'Lege Kreuz 2 (2♣) zum Start!',
    oppTurn: (name) => `${name} ist dran...`,
    trickWonToast: (name, pts) => pts > 0 ? `${name} nimmt den Stich (+${pts} Pkt.)` : `${name} nimmt den Stich`,
    lastTrickLabel: 'Letzter:',
    errLead2C: 'Den ersten Stich muss Kreuz 2 (2♣) beginnen!',
    errNoPtsFirstTrick: 'Im ersten Stich sind keine Herz oder Pik-Dame erlaubt!',
    errFollowSuit: (suit) => `Du musst ${suit} bedienen!`,
    errHeartsNotBroken: 'Herz darf erst angespielt werden, wenn es gebrochen ist!',
    legendHtml: '♥️ <strong>Hearts (52 Karten):</strong> <strong>♥</strong> = 1 Pkt. &middot; <strong>D♠</strong> = 13 Pkt. &middot; <strong>2♣</strong> beginnt &middot; Durchmarsch (alle 26) = 0 für dich, +26 für alle anderen &middot; Bis 100 Pkt.',
    roundBadge: 'RUNDE BEENDET',
    matchWinBadge: '🏆 SPIEL GEWONNEN!',
    matchLoseBadge: 'SPIEL BEENDET',
    roundTitle: (r) => `Wertung Runde ${r}`,
    matchWinTitle: 'Prost! Du gewinnst!',
    matchLoseTitle: (name) => `${name} gewinnt!`,
    roundDesc: 'Wenigste Punkte gewinnen bei Erreichen von 100.',
    moonDesc: (name) => `🌙 Durchmarsch von ${name}! Alle anderen erhalten +26 Punkte!`,
    matchDesc: (name, pts) => `${name} gewinnt die Partie mit ${pts} Punkten!`,
    thPlayer: 'Spieler',
    thRound: 'Runde',
    thTotal: 'Gesamt',
    btnNextRound: 'Nächste Runde',
    btnNewMatch: 'Neues Spiel',
    btnChangeOpponents: 'Gegner ändern'
  },
  en: {
    pageTitle: 'Classic Hearts - Schnaps Edition',
    title: 'Hearts',
    switcherName: 'Hearts',
    switcherDesc: 'Classic Windows trick-taking game (52 cards)',
    statRound: 'ROUND',
    statScore: 'SCORE',
    statTrick: 'TRICK',
    opponentsBadgeNone: '👥 Choose opponents',
    opponentsBadge: (names) => `👥 ${names.join(', ')}`,
    settingOpponents: 'Opponents (Hearts):',
    btnSelectOpponents: '👥 Select opponents…',
    setupBadge: 'HEARTS',
    setupTitle: 'Choose opponents',
    setupSubtitle: (count) => `Select exactly 3 opponents (${count}/3 selected)`,
    setupRandom: '🎲 Random',
    setupStart: 'Start game',
    setupExactToast: 'Please choose exactly 3 opponents.',
    setupMaxToast: 'Hearts requires exactly 3 opponents.',
    youName: 'You',
    suitNames: { clubs: 'Clubs', spades: 'Spades', hearts: 'Hearts', diamonds: 'Diamonds' },
    passPrompt: {
      left: 'Choose 3 cards to pass left',
      right: 'Choose 3 cards to pass right',
      across: 'Choose 3 cards to pass across'
    },
    passBtn: (count, dir) => {
      const arrows = { left: '← left', right: '→ right', across: '↑ across' };
      return `Pass 3 ${arrows[dir] || ''} (${count}/3)`;
    },
    receivedToast: (names) => `Received from ${names}!`,
    brokenBadge: '💔 Hearts broken',
    brokenToast: 'Hearts have been broken!',
    queenSpadesToast: (name) => `${name} takes the Queen of Spades (+13)!`,
    yourTurn: 'Your turn!',
    yourTurnLead2C: 'Lead with 2 of Clubs (2♣)!',
    oppTurn: (name) => `${name}'s turn...`,
    trickWonToast: (name, pts) => pts > 0 ? `${name} wins the trick (+${pts} pts)` : `${name} wins the trick`,
    lastTrickLabel: 'Last:',
    errLead2C: 'First trick must lead with 2 of Clubs (2♣)!',
    errNoPtsFirstTrick: 'No Hearts or Queen of Spades on the first trick!',
    errFollowSuit: (suit) => `You must follow suit (${suit})!`,
    errHeartsNotBroken: 'Hearts cannot be led until broken!',
    legendHtml: '♥️ <strong>Hearts (52 cards):</strong> <strong>♥</strong> = 1 pt &middot; <strong>Q♠</strong> = 13 pts &middot; <strong>2♣</strong> leads &middot; Shoot the Moon (26) = 0 for you, +26 for others &middot; To 100 pts',
    roundBadge: 'ROUND OVER',
    matchWinBadge: '🏆 MATCH WON!',
    matchLoseBadge: 'MATCH OVER',
    roundTitle: (r) => `Round ${r} Scores`,
    matchWinTitle: 'Cheers! You win!',
    matchLoseTitle: (name) => `${name} wins!`,
    roundDesc: 'Lowest score wins when someone reaches 100.',
    moonDesc: (name) => `🌙 ${name} Shot the Moon! Everyone else gets +26!`,
    matchDesc: (name, pts) => `${name} wins the match with ${pts} points!`,
    thPlayer: 'Player',
    thRound: 'Round',
    thTotal: 'Total',
    btnNextRound: 'Next round',
    btnNewMatch: 'New match',
    btnChangeOpponents: 'Change opponents'
  },
  es: {
    pageTitle: 'Hearts Clásico - Schnaps Edition',
    title: 'Hearts',
    switcherName: 'Hearts',
    switcherDesc: 'Clásico juego de bazas (52 cartas)',
    statRound: 'RONDA',
    statScore: 'PUNTOS',
    statTrick: 'BAZA',
    opponentsBadgeNone: '👥 Elegir rivales',
    opponentsBadge: (names) => `👥 ${names.join(', ')}`,
    settingOpponents: 'Rivales (Hearts):',
    btnSelectOpponents: '👥 Elegir rivales…',
    setupBadge: 'HEARTS',
    setupTitle: 'Elegir rivales',
    setupSubtitle: (count) => `Elige exactamente 3 rivales (${count}/3)`,
    setupRandom: '🎲 Aleatorio',
    setupStart: 'Empezar',
    setupExactToast: 'Elige exactamente 3 rivales.',
    setupMaxToast: 'Hearts requiere 3 rivales.',
    youName: 'Tú',
    suitNames: { clubs: 'Tréboles', spades: 'Picas', hearts: 'Corazones', diamonds: 'Diamantes' },
    passPrompt: { left: 'Elige 3 cartas para pasar a la izquierda', right: 'Elige 3 cartas para pasar a la derecha', across: 'Elige 3 cartas para pasar al frente' },
    passBtn: (count, dir) => `Pasar 3 (${count}/3)`,
    receivedToast: (names) => `Recibidas de ${names}`,
    brokenBadge: '💔 Corazones rotos',
    brokenToast: '¡Corazones rotos!',
    queenSpadesToast: (name) => `¡${name} se lleva la Reina de Picas (+13)!`,
    yourTurn: '¡Tu turno!',
    yourTurnLead2C: '¡Sal con el 2 de Tréboles!',
    oppTurn: (name) => `Turno de ${name}...`,
    trickWonToast: (name, pts) => pts > 0 ? `${name} gana la baza (+${pts})` : `${name} gana la baza`,
    lastTrickLabel: 'Últ.:',
    errLead2C: '¡La primera baza empieza con 2♣!',
    errNoPtsFirstTrick: '¡Sin puntos en la primera baza!',
    errFollowSuit: (suit) => `¡Debes seguir el palo (${suit})!`,
    errHeartsNotBroken: '¡Corazones aún no están rotos!',
    legendHtml: '♥️ <strong>Hearts (52 cartas):</strong> <strong>♥</strong> = 1 pt &middot; <strong>Q♠</strong> = 13 pts &middot; <strong>2♣</strong> inicia &middot; Pleno (26) = 0 para ti, +26 otros &middot; Hasta 100',
    roundBadge: 'RONDA TERMINADA',
    matchWinBadge: '🏆 ¡VICTORIA!',
    matchLoseBadge: 'PARTIDA TERMINADA',
    roundTitle: (r) => `Ronda ${r}`,
    matchWinTitle: '¡Salud! ¡Ganaste!',
    matchLoseTitle: (name) => `¡${name} gana!`,
    roundDesc: 'Gana la puntuación más baja al llegar a 100.',
    moonDesc: (name) => `🌙 ¡Pleno de ${name}! Todos los demás +26`,
    matchDesc: (name, pts) => `¡${name} gana con ${pts} puntos!`,
    thPlayer: 'Jugador', thRound: 'Ronda', thTotal: 'Total',
    btnNextRound: 'Siguiente ronda', btnNewMatch: 'Nueva partida', btnChangeOpponents: 'Cambiar rivales'
  },
  ru: {
    pageTitle: 'Классические Червы - Schnaps Edition',
    title: 'Hearts',
    switcherName: 'Hearts',
    switcherDesc: 'Классические Червы (52 карты)',
    statRound: 'РАУНД', statScore: 'ОЧКИ', statTrick: 'ВЗЯТКА',
    opponentsBadgeNone: '👥 Соперники',
    opponentsBadge: (names) => `👥 ${names.join(', ')}`,
    settingOpponents: 'Соперники (Hearts):',
    btnSelectOpponents: '👥 Выбрать соперников…',
    setupBadge: 'HEARTS', setupTitle: 'Выбор соперников',
    setupSubtitle: (count) => `Выберите ровно 3 соперников (${count}/3)`,
    setupRandom: '🎲 Случайно', setupStart: 'Начать игру',
    setupExactToast: 'Выберите ровно 3 соперников.', setupMaxToast: 'Нужно ровно 3 соперника.',
    youName: 'Вы',
    suitNames: { clubs: 'Трефы', spades: 'Пики', hearts: 'Черви', diamonds: 'Бубны' },
    passPrompt: { left: 'Передайте 3 карты влево', right: 'Передайте 3 карты вправо', across: 'Передайте 3 карты напротив' },
    passBtn: (count) => `Передать 3 (${count}/3)`,
    receivedToast: (names) => `Получено от ${names}`,
    brokenBadge: '💔 Черви разбиты', brokenToast: 'Черви разбиты!',
    queenSpadesToast: (name) => `${name} забирает Даму Пик (+13)!`,
    yourTurn: 'Ваш ход!', yourTurnLead2C: 'Ходите двойкой треф (2♣)!', oppTurn: (name) => `Ход: ${name}...`,
    trickWonToast: (name, pts) => pts > 0 ? `${name} берёт взятку (+${pts})` : `${name} берёт взятку`,
    lastTrickLabel: 'Пред.:',
    errLead2C: 'Первый ход — 2♣!', errNoPtsFirstTrick: 'В первой взятке нельзя штрафные карты!',
    errFollowSuit: (suit) => `Нужно ходить в масть (${suit})!`, errHeartsNotBroken: 'Черви ещё не разбиты!',
    legendHtml: '♥️ <strong>Hearts (52 карты):</strong> <strong>♥</strong> = 1 очк. &middot; <strong>Q♠</strong> = 13 очк. &middot; <strong>2♣</strong> начинает &middot; Все 26 = 0 вам, +26 остальным &middot; До 100',
    roundBadge: 'РАУНД ОКОНЧЕН', matchWinBadge: '🏆 ПОБЕДА!', matchLoseBadge: 'ИГРА ОКОНЧЕНА',
    roundTitle: (r) => `Раунд ${r}`, matchWinTitle: 'Ура! Победа!', matchLoseTitle: (name) => `${name} побеждает!`,
    roundDesc: 'Побеждает игрок с наименьшим счётом при достижении 100.',
    moonDesc: (name) => `🌙 ${name} собрал все 26! Остальным +26!`,
    matchDesc: (name, pts) => `${name} выигрывает со счётом ${pts}!`,
    thPlayer: 'Игрок', thRound: 'Раунд', thTotal: 'Всего',
    btnNextRound: 'Следующий раунд', btnNewMatch: 'Новая игра', btnChangeOpponents: 'Сменить соперников'
  },
  sv: {
    pageTitle: 'Klassisk Hjärter - Schnaps Edition',
    title: 'Hearts',
    switcherName: 'Hearts',
    switcherDesc: 'Klassiskt stickspel (52 kort)',
    statRound: 'RUNDA', statScore: 'POÄNG', statTrick: 'STICK',
    opponentsBadgeNone: '👥 Välj motståndare',
    opponentsBadge: (names) => `👥 ${names.join(', ')}`,
    settingOpponents: 'Motståndare (Hearts):',
    btnSelectOpponents: '👥 Välj motståndare…',
    setupBadge: 'HEARTS', setupTitle: 'Välj motståndare',
    setupSubtitle: (count) => `Välj exakt 3 motståndare (${count}/3)`,
    setupRandom: '🎲 Slumpa', setupStart: 'Starta spel',
    setupExactToast: 'Välj exakt 3 motståndare.', setupMaxToast: 'Hearts kräver 3 motståndare.',
    youName: 'Du',
    suitNames: { clubs: 'Klöver', spades: 'Spader', hearts: 'Hjärter', diamonds: 'Ruter' },
    passPrompt: { left: 'Välj 3 kort att skicka vänster', right: 'Välj 3 kort att skicka höger', across: 'Välj 3 kort att skicka tvärs över' },
    passBtn: (count) => `Skicka 3 (${count}/3)`,
    receivedToast: (names) => `Fick från ${names}`,
    brokenBadge: '💔 Hjärter brutet', brokenToast: 'Hjärter är brutet!',
    queenSpadesToast: (name) => `${name} får Spader Dam (+13)!`,
    yourTurn: 'Din tur!', yourTurnLead2C: 'Spela ut 2♣!', oppTurn: (name) => `${name}s tur...`,
    trickWonToast: (name, pts) => pts > 0 ? `${name} tar sticket (+${pts})` : `${name} tar sticket`,
    lastTrickLabel: 'Förra:',
    errLead2C: 'Första sticket måste börja med 2♣!', errNoPtsFirstTrick: 'Inga poängkort i första sticket!',
    errFollowSuit: (suit) => `Du måste följa färg (${suit})!`, errHeartsNotBroken: 'Hjärter är inte brutet ännu!',
    legendHtml: '♥️ <strong>Hearts (52 kort):</strong> <strong>♥</strong> = 1 p &middot; <strong>Q♠</strong> = 13 p &middot; <strong>2♣</strong> börjar &middot; Alla 26 = 0 till dig, +26 till andra &middot; Till 100 p',
    roundBadge: 'RUNDA SLUT', matchWinBadge: '🏆 VINST!', matchLoseBadge: 'SPELET SLUT',
    roundTitle: (r) => `Runda ${r}`, matchWinTitle: 'Skål! Du vann!', matchLoseTitle: (name) => `${name} vinner!`,
    roundDesc: 'Lägst poäng vinner när någon når 100.',
    moonDesc: (name) => `🌙 ${name} tog alla 26! Övriga får +26!`,
    matchDesc: (name, pts) => `${name} vinner med ${pts} poäng!`,
    thPlayer: 'Spelare', thRound: 'Runda', thTotal: 'Totalt',
    btnNextRound: 'Nästa runda', btnNewMatch: 'Nytt spel', btnChangeOpponents: 'Byt motståndare'
  },
  it: {
    pageTitle: 'Hearts Classico - Schnaps Edition',
    title: 'Hearts',
    switcherName: 'Hearts',
    switcherDesc: 'Classico gioco di prese (52 carte)',
    statRound: 'MANO', statScore: 'PUNTI', statTrick: 'PRESA',
    opponentsBadgeNone: '👥 Scegli avversari',
    opponentsBadge: (names) => `👥 ${names.join(', ')}`,
    settingOpponents: 'Avversari (Hearts):',
    btnSelectOpponents: '👥 Scegli avversari…',
    setupBadge: 'HEARTS', setupTitle: 'Scegli avversari',
    setupSubtitle: (count) => `Scegli esattamente 3 avversari (${count}/3)`,
    setupRandom: '🎲 Casuale', setupStart: 'Inizia partita',
    setupExactToast: 'Scegli esattamente 3 avversari.', setupMaxToast: 'Hearts richiede 3 avversari.',
    youName: 'Tu',
    suitNames: { clubs: 'Fiori', spades: 'Picche', hearts: 'Cuori', diamonds: 'Quadri' },
    passPrompt: { left: 'Scegli 3 carte da passare a sinistra', right: 'Scegli 3 carte da passare a destra', across: 'Scegli 3 carte da passare di fronte' },
    passBtn: (count) => `Passa 3 (${count}/3)`,
    receivedToast: (names) => `Ricevute da ${names}`,
    brokenBadge: '💔 Cuori rotti', brokenToast: 'Cuori rotti!',
    queenSpadesToast: (name) => `${name} prende la Donna di Picche (+13)!`,
    yourTurn: 'Tocca a te!', yourTurnLead2C: 'Inizia con il 2♣!', oppTurn: (name) => `Turno di ${name}...`,
    trickWonToast: (name, pts) => pts > 0 ? `${name} vince la presa (+${pts})` : `${name} vince la presa`,
    lastTrickLabel: 'Ult.:',
    errLead2C: 'La prima presa deve iniziare con 2♣!', errNoPtsFirstTrick: 'Nessun punto nella prima presa!',
    errFollowSuit: (suit) => `Devi rispondere a seme (${suit})!`, errHeartsNotBroken: 'I Cuori non sono ancora rotti!',
    legendHtml: '♥️ <strong>Hearts (52 carte):</strong> <strong>♥</strong> = 1 pt &middot; <strong>Q♠</strong> = 13 pt &middot; <strong>2♣</strong> inizia &middot; Cappotto (26) = 0 a te, +26 agli altri &middot; Fino a 100',
    roundBadge: 'MANO TERMINATA', matchWinBadge: '🏆 VITTORIA!', matchLoseBadge: 'PARTITA TERMINATA',
    roundTitle: (r) => `Mano ${r}`, matchWinTitle: 'Cin cin! Hai vinto!', matchLoseTitle: (name) => `${name} vince!`,
    roundDesc: 'Vince il punteggio più basso al raggiungimento di 100.',
    moonDesc: (name) => `🌙 Cappotto di ${name}! Tutti gli altri +26!`,
    matchDesc: (name, pts) => `${name} vince con ${pts} punti!`,
    thPlayer: 'Giocatore', thRound: 'Mano', thTotal: 'Totale',
    btnNextRound: 'Prossima mano', btnNewMatch: 'Nuova partita', btnChangeOpponents: 'Cambia avversari'
  }
};

class HeartsGame {
  constructor(solitaireApp) {
    this.host = solitaireApp;
    this.lang = (solitaireApp && solitaireApp.lang) || 'de';
    this.active = false;

    this.selectedOpponentIds = this.loadSelectedOpponents();
    this.draftOpponentIds = this.selectedOpponentIds.slice();
    this.players = [];
    this.roundNumber = 0; // 0-indexed internally (display = roundNumber + 1)
    this.trickNumber = 1;
    this.phase = 'setup'; // 'setup' | 'passing' | 'playing' | 'round_over' | 'match_over'
    this.passDirection = 'left';
    this.passSelectedIds = new Set();
    this.receivedIds = new Set();
    this.currentTrick = []; // [{ playerIdx, card }]
    this.lastTrick = null;  // { winnerIdx, entries: [{ playerIdx, card }] }
    this.trickWinnerIdx = -1;
    this.leaderIdx = 0;
    this.currentPlayerIdx = 0;
    this.heartsBroken = false;
    this.aiTimer = null;
    this.trickTimer = null;
    this.receivedTimer = null;
    this.lastPlayedCardId = null;

    this.initDOM();
    this.initEvents();
    this.renderRosterGrid();
    this.updateUIText();
  }

  get t() {
    return HEARTS_I18N[this.lang] || HEARTS_I18N.de;
  }

  getRoster() {
    return typeof MAUMAU_ROSTER !== 'undefined' ? MAUMAU_ROSTER : [];
  }

  getRosterMember(id) {
    return this.getRoster().find((r) => r.id === id) || null;
  }

  getAvatarSrc(member) {
    return member ? getResolvedCourtPortraitSrc(member.suit, member.rank) : '';
  }

  loadSelectedOpponents() {
    try {
      const raw = localStorage.getItem(HEARTS_STORAGE_KEYS.SELECTED_OPPONENTS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const validIds = new Set(this.getRoster().map((r) => r.id));
      const clean = parsed.filter((id, idx) => validIds.has(id) && parsed.indexOf(id) === idx);
      return clean.length === 3 ? clean : [];
    } catch (e) {
      return [];
    }
  }

  getSelectedNames() {
    return this.selectedOpponentIds
      .map((id) => this.getRosterMember(id))
      .filter(Boolean)
      .map((r) => r.name);
  }

  initDOM() {
    this.dom = {
      felt: document.getElementById('hearts-felt'),
      oppTop: document.getElementById('ht-opp-top'),
      oppLeft: document.getElementById('ht-opp-left'),
      oppRight: document.getElementById('ht-opp-right'),
      trickSlots: {
        top: document.getElementById('ht-trick-top'),
        left: document.getElementById('ht-trick-left'),
        right: document.getElementById('ht-trick-right'),
        bottom: document.getElementById('ht-trick-bottom')
      },
      brokenBadge: document.getElementById('ht-broken-badge'),
      turnBanner: document.getElementById('ht-turn-banner'),
      lastTrick: document.getElementById('ht-last-trick'),
      btnPassConfirm: document.getElementById('btn-ht-pass-confirm'),
      hand: document.getElementById('ht-player-hand'),
      roundVal: document.getElementById('ht-round-val'),
      scoreVal: document.getElementById('ht-score-val'),
      trickVal: document.getElementById('ht-trick-val'),
      btnOpponents: document.getElementById('btn-hearts-opponents'),
      btnSettingsOpponents: document.getElementById('btn-settings-ht-opponents'),
      setupModal: document.getElementById('hearts-setup-modal'),
      setupSubtitle: document.getElementById('ht-setup-subtitle'),
      setupCloseX: document.getElementById('btn-ht-setup-x'),
      rosterGrid: document.getElementById('ht-roster-grid'),
      btnSetupRandom: document.getElementById('btn-ht-setup-random'),
      btnSetupStart: document.getElementById('btn-ht-setup-start'),
      roundModal: document.getElementById('hearts-round-modal'),
      roundBadge: document.getElementById('ht-round-badge'),
      roundTitle: document.getElementById('ht-round-title'),
      roundDesc: document.getElementById('ht-round-desc'),
      roundTable: document.getElementById('ht-round-table'),
      btnChangeOpponents: document.getElementById('btn-ht-change-opponents'),
      btnNextRound: document.getElementById('btn-ht-next-round')
    };
  }

  initEvents() {
    if (this.dom.btnPassConfirm) {
      this.dom.btnPassConfirm.addEventListener('click', () => this.confirmHumanPass());
    }
    if (this.dom.btnOpponents) {
      this.dom.btnOpponents.addEventListener('click', () => this.openSetupModal());
    }
    if (this.dom.btnSettingsOpponents) {
      this.dom.btnSettingsOpponents.addEventListener('click', () => {
        if (this.host && typeof this.host.closeSettingsModal === 'function') {
          this.host.closeSettingsModal();
        }
        this.openSetupModal();
      });
    }
    if (this.dom.btnChangeOpponents) {
      this.dom.btnChangeOpponents.addEventListener('click', () => {
        if (this.dom.roundModal) this.dom.roundModal.classList.add('hidden');
        this.openSetupModal();
      });
    }
    if (this.dom.btnNextRound) {
      this.dom.btnNextRound.addEventListener('click', () => {
        if (this.phase === 'match_over') {
          this.startNewMatch();
        } else {
          this.startNextRound();
        }
      });
    }
    if (this.dom.setupCloseX) {
      this.dom.setupCloseX.addEventListener('click', () => this.closeSetupModal());
    }
    if (this.dom.setupModal) {
      this.dom.setupModal.addEventListener('click', (e) => {
        if (e.target === this.dom.setupModal && this.players.length > 0) {
          this.closeSetupModal();
        }
      });
    }
    if (this.dom.btnSetupRandom) {
      this.dom.btnSetupRandom.addEventListener('click', () => {
        const picked = this.shuffle(this.getRoster()).slice(0, 3);
        this.draftOpponentIds = picked.map((r) => r.id);
        this.renderRosterGrid();
      });
    }
    if (this.dom.btnSetupStart) {
      this.dom.btnSetupStart.addEventListener('click', () => this.confirmOpponentSelection());
    }
  }

  openSetupModal() {
    this.draftOpponentIds = this.selectedOpponentIds.slice();
    this.renderRosterGrid();
    if (this.dom.setupCloseX) {
      this.dom.setupCloseX.classList.toggle('hidden', this.players.length === 0);
    }
    if (this.dom.setupModal) {
      this.dom.setupModal.classList.remove('hidden');
    }
  }

  closeSetupModal() {
    if (this.dom.setupModal) this.dom.setupModal.classList.add('hidden');
  }

  toggleDraftOpponent(id) {
    const idx = this.draftOpponentIds.indexOf(id);
    if (idx !== -1) {
      this.draftOpponentIds.splice(idx, 1);
    } else {
      if (this.draftOpponentIds.length >= 3) {
        this.notify(this.t.setupMaxToast);
        return;
      }
      this.draftOpponentIds.push(id);
    }
    this.renderRosterGrid();
  }

  confirmOpponentSelection() {
    if (this.draftOpponentIds.length !== 3) {
      this.notify(this.t.setupExactToast);
      return;
    }
    this.selectedOpponentIds = this.draftOpponentIds.slice();
    localStorage.setItem(HEARTS_STORAGE_KEYS.SELECTED_OPPONENTS, JSON.stringify(this.selectedOpponentIds));
    this.closeSetupModal();
    this.updateUIText();
    this.startNewMatch();
  }

  renderRosterGrid() {
    if (!this.dom.rosterGrid) return;
    this.dom.rosterGrid.innerHTML = '';
    this.getRoster().forEach((member) => {
      const isSelected = this.draftOpponentIds.includes(member.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `mm-roster-item${isSelected ? ' is-selected' : ''}`;
      btn.setAttribute('data-roster-id', member.id);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
      btn.innerHTML = `
        <img class="mm-avatar" src="${this.getAvatarSrc(member)}" alt="${escapeHtml(member.name)}" decoding="sync" loading="eager">
        <span class="mm-roster-name">${escapeHtml(member.name)}</span>
        <span class="mm-roster-check" aria-hidden="true">✓</span>
      `;
      btn.addEventListener('click', () => this.toggleDraftOpponent(member.id));
      this.dom.rosterGrid.appendChild(btn);
    });
    if (this.dom.setupSubtitle) {
      this.dom.setupSubtitle.textContent = this.t.setupSubtitle(this.draftOpponentIds.length);
    }
    if (this.dom.btnSetupStart) {
      this.dom.btnSetupStart.disabled = this.draftOpponentIds.length !== 3;
    }
  }

  activate() {
    this.active = true;
    this.updateUIText();
    if (this.selectedOpponentIds.length !== 3) {
      this.renderStats();
      this.openSetupModal();
      return;
    }
    if (this.players.length === 0) {
      this.startNewMatch();
    } else {
      this.render();
      if (this.phase === 'playing' && this.currentTrick.length < 4 && this.currentPlayerIdx !== 0) {
        this.scheduleAITurn();
      }
    }
  }

  deactivate() {
    this.active = false;
    this.clearTimers();
    if (this.dom.setupModal) this.dom.setupModal.classList.add('hidden');
    if (this.dom.roundModal) this.dom.roundModal.classList.add('hidden');
  }

  clearTimers() {
    if (this.aiTimer) { clearTimeout(this.aiTimer); this.aiTimer = null; }
    if (this.trickTimer) { clearTimeout(this.trickTimer); this.trickTimer = null; }
    if (this.receivedTimer) { clearTimeout(this.receivedTimer); this.receivedTimer = null; }
  }

  setLanguage(lang) {
    if (!HEARTS_I18N[lang]) return;
    this.lang = lang;
    const upd = (c) => {
      if (c.rank === 11) c.label = this.lang === 'de' ? 'B' : 'J';
      if (c.rank === 12) c.label = this.lang === 'de' ? 'D' : 'Q';
    };
    this.players.forEach((p) => {
      p.hand.forEach(upd);
      if (p.isHuman) p.name = this.t.youName;
    });
    this.currentTrick.forEach((e) => upd(e.card));
    if (this.lastTrick) this.lastTrick.entries.forEach((e) => upd(e.card));
    this.renderRosterGrid();
    this.updateUIText();
    if (this.active && this.players.length > 0) this.render();
  }

  updateUIText() {
    const t = this.t;
    const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    const setHtml = (id, val) => { const el = document.getElementById(id); if (el) el.innerHTML = val; };

    setTxt('switcher-name-hearts', t.switcherName);
    setTxt('switcher-desc-hearts', t.switcherDesc);
    if (this.active) {
      setTxt('title-main', t.title);
      document.title = t.pageTitle;
    }

    setTxt('label-ht-round', t.statRound);
    setTxt('label-ht-score', t.statScore);
    setTxt('label-ht-trick', t.statTrick);

    const names = this.getSelectedNames();
    if (this.dom.btnOpponents) {
      this.dom.btnOpponents.textContent = names.length === 3 ? t.opponentsBadge(names) : t.opponentsBadgeNone;
    }
    setTxt('label-setting-ht-opponents', t.settingOpponents);
    if (this.dom.btnSettingsOpponents) this.dom.btnSettingsOpponents.textContent = t.btnSelectOpponents;
    if (this.dom.btnChangeOpponents) this.dom.btnChangeOpponents.textContent = t.btnChangeOpponents;

    setTxt('ht-setup-badge', t.setupBadge);
    setTxt('ht-setup-title', t.setupTitle);
    if (this.dom.setupSubtitle) this.dom.setupSubtitle.textContent = t.setupSubtitle(this.draftOpponentIds.length);
    if (this.dom.btnSetupRandom) this.dom.btnSetupRandom.textContent = t.setupRandom;
    if (this.dom.btnSetupStart) this.dom.btnSetupStart.textContent = t.setupStart;
    if (this.dom.brokenBadge) this.dom.brokenBadge.textContent = t.brokenBadge;
    setHtml('ht-legend-text', t.legendHtml);
  }

  shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i]; copy[i] = copy[j]; copy[j] = tmp;
    }
    return copy;
  }

  buildDeck() {
    const deck = [];
    const ranks = [
      { rank: 2, strength: 2, label: '2' },
      { rank: 3, strength: 3, label: '3' },
      { rank: 4, strength: 4, label: '4' },
      { rank: 5, strength: 5, label: '5' },
      { rank: 6, strength: 6, label: '6' },
      { rank: 7, strength: 7, label: '7' },
      { rank: 8, strength: 8, label: '8' },
      { rank: 9, strength: 9, label: '9' },
      { rank: 10, strength: 10, label: '10' },
      { rank: 11, strength: 11, label: this.lang === 'de' ? 'B' : 'J' },
      { rank: 12, strength: 12, label: this.lang === 'de' ? 'D' : 'Q' },
      { rank: 13, strength: 13, label: 'K' },
      { rank: 1, strength: 14, label: 'A' }
    ];
    SUITS.forEach((s) => {
      ranks.forEach((r) => {
        deck.push({
          id: `ht_${s.name}_${r.rank}`,
          suit: s.name,
          color: s.color,
          rank: r.rank,
          strength: r.strength,
          label: r.label,
          faceUp: true
        });
      });
    });
    return this.shuffle(deck);
  }

  sortHand(hand) {
    hand.sort((a, b) => {
      const sDiff = HT_SUIT_ORDER[a.suit] - HT_SUIT_ORDER[b.suit];
      return sDiff !== 0 ? sDiff : a.strength - b.strength;
    });
  }

  notify(text) {
    if (this.host && typeof this.host.showToast === 'function') {
      this.host.showToast(text, 2400);
    }
  }

  startNewMatch() {
    if (this.selectedOpponentIds.length !== 3) {
      this.openSetupModal();
      return;
    }
    this.clearTimers();
    const members = this.selectedOpponentIds.map((id) => this.getRosterMember(id)).filter(Boolean);
    // Seat order clockwise: 0 = Human (bottom), 1 = Left, 2 = Top, 3 = Right
    this.players = [
      { id: 'human', name: this.t.youName, isHuman: true, seat: 'bottom', roster: null, hand: [], roundPts: 0, totalScore: 0 },
      { id: `ai-${members[0].id}`, name: members[0].name, isHuman: false, seat: 'left', roster: members[0], hand: [], roundPts: 0, totalScore: 0 },
      { id: `ai-${members[1].id}`, name: members[1].name, isHuman: false, seat: 'top', roster: members[1], hand: [], roundPts: 0, totalScore: 0 },
      { id: `ai-${members[2].id}`, name: members[2].name, isHuman: false, seat: 'right', roster: members[2], hand: [], roundPts: 0, totalScore: 0 }
    ];
    this.roundNumber = 0;
    this.dealRound();
  }

  startNextRound() {
    this.clearTimers();
    this.roundNumber++;
    this.dealRound();
  }

  dealRound() {
    this.clearTimers();
    if (this.dom.roundModal) this.dom.roundModal.classList.add('hidden');
    this.trickNumber = 1;
    this.currentTrick = [];
    this.lastTrick = null;
    this.trickWinnerIdx = -1;
    this.heartsBroken = false;
    this.passSelectedIds.clear();
    this.receivedIds.clear();
    this.lastPlayedCardId = null;

    const deck = this.buildDeck();
    this.players.forEach((p) => {
      p.hand = [];
      p.roundPts = 0;
    });
    for (let i = 0; i < 52; i++) {
      this.players[i % 4].hand.push(deck[i]);
    }
    this.players.forEach((p) => this.sortHand(p.hand));

    this.passDirection = HT_PASS_CYCLE[this.roundNumber % 4];
    if (this.host && this.host.sound) this.host.sound.playSweep();

    if (this.passDirection === 'none') {
      this.beginPlayingPhase();
    } else {
      this.phase = 'passing';
      this.render();
    }
  }

  getPassTargetIdx(fromIdx, dir) {
    if (dir === 'left') return (fromIdx + 1) % 4;
    if (dir === 'right') return (fromIdx + 3) % 4;
    if (dir === 'across') return (fromIdx + 2) % 4;
    return fromIdx;
  }

  getPassSourceIdx(toIdx, dir) {
    if (dir === 'left') return (toIdx + 3) % 4;
    if (dir === 'right') return (toIdx + 1) % 4;
    if (dir === 'across') return (toIdx + 2) % 4;
    return toIdx;
  }

  chooseAIPassCards(hand) {
    const scored = hand.map((c) => {
      let score = c.strength;
      if (c.suit === 'spades' && c.rank === 12) score += 100; // Queen of Spades
      else if (c.suit === 'spades' && c.strength >= 13) score += 45; // A♠, K♠
      else if (c.suit === 'hearts') score += 20 + c.strength;
      return { card: c, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, 3).map((x) => x.card);
  }

  togglePassCard(cardId) {
    if (this.phase !== 'passing') return;
    if (this.passSelectedIds.has(cardId)) {
      this.passSelectedIds.delete(cardId);
    } else {
      if (this.passSelectedIds.size >= 3) return;
      this.passSelectedIds.add(cardId);
    }
    if (this.host && this.host.sound) this.host.sound.playFlip();
    this.renderControls();
    this.renderHand();
  }

  confirmHumanPass() {
    if (this.phase !== 'passing' || this.passSelectedIds.size !== 3) return;
    const humanCards = this.players[0].hand.filter((c) => this.passSelectedIds.has(c.id));
    this.executePass(humanCards);
  }

  executePass(humanCards) {
    const outgoing = [humanCards];
    for (let i = 1; i < 4; i++) {
      outgoing.push(this.chooseAIPassCards(this.players[i].hand));
    }

    // Remove outgoing cards
    for (let i = 0; i < 4; i++) {
      const ids = new Set(outgoing[i].map((c) => c.id));
      this.players[i].hand = this.players[i].hand.filter((c) => !ids.has(c.id));
    }

    // Deliver to targets
    this.receivedIds.clear();
    for (let i = 0; i < 4; i++) {
      const targetIdx = this.getPassTargetIdx(i, this.passDirection);
      this.players[targetIdx].hand.push(...outgoing[i]);
      if (targetIdx === 0) {
        outgoing[i].forEach((c) => this.receivedIds.add(c.id));
      }
    }
    this.players.forEach((p) => this.sortHand(p.hand));
    this.passSelectedIds.clear();

    const giver = this.players[this.getPassSourceIdx(0, this.passDirection)];
    this.notify(this.t.receivedToast(giver.name));
    if (this.host && this.host.sound) this.host.sound.playPlace();

    if (this.receivedTimer) clearTimeout(this.receivedTimer);
    this.receivedTimer = setTimeout(() => {
      this.receivedIds.clear();
      if (this.active) this.renderHand();
    }, 2400);

    this.beginPlayingPhase();
  }

  beginPlayingPhase() {
    this.phase = 'playing';
    this.trickNumber = 1;
    this.currentTrick = [];
    this.trickWinnerIdx = -1;
    const starterIdx = this.players.findIndex((p) => p.hand.some((c) => c.suit === 'clubs' && c.rank === 2));
    this.leaderIdx = starterIdx >= 0 ? starterIdx : 0;
    this.currentPlayerIdx = this.leaderIdx;
    this.render();
    if (this.currentPlayerIdx !== 0) {
      this.scheduleAITurn();
    }
  }

  isPenaltyCard(card) {
    return card.suit === 'hearts' || (card.suit === 'spades' && card.rank === 12);
  }

  getCardPoints(card) {
    if (card.suit === 'hearts') return 1;
    if (card.suit === 'spades' && card.rank === 12) return 13;
    return 0;
  }

  canPlayCard(playerIdx, card) {
    const player = this.players[playerIdx];
    if (!player) return false;
    const hand = player.hand;

    // Leading the trick
    if (this.currentTrick.length === 0) {
      if (this.trickNumber === 1) {
        return card.suit === 'clubs' && card.rank === 2;
      }
      if (card.suit === 'hearts' && !this.heartsBroken) {
        const onlyHearts = hand.every((c) => c.suit === 'hearts');
        return onlyHearts;
      }
      return true;
    }

    // Following suit
    const ledSuit = this.currentTrick[0].card.suit;
    const hasLedSuit = hand.some((c) => c.suit === ledSuit);
    if (hasLedSuit) {
      return card.suit === ledSuit;
    }

    // Cannot slough penalty cards on Trick 1 unless hand holds only penalty cards
    if (this.trickNumber === 1 && this.isPenaltyCard(card)) {
      return hand.every((c) => this.isPenaltyCard(c));
    }

    return true;
  }

  explainInvalidCard(card) {
    if (this.currentTrick.length === 0) {
      if (this.trickNumber === 1) return this.t.errLead2C;
      if (card.suit === 'hearts' && !this.heartsBroken) return this.t.errHeartsNotBroken;
    } else {
      const ledSuit = this.currentTrick[0].card.suit;
      const hasLedSuit = this.players[0].hand.some((c) => c.suit === ledSuit);
      if (hasLedSuit && card.suit !== ledSuit) return this.t.errFollowSuit(this.t.suitNames[ledSuit]);
      if (this.trickNumber === 1 && this.isPenaltyCard(card)) return this.t.errNoPtsFirstTrick;
    }
    return '';
  }

  getTrickWinnerIdx(trick) {
    if (!trick || trick.length === 0) return -1;
    const ledSuit = trick[0].card.suit;
    let best = trick[0];
    for (let i = 1; i < trick.length; i++) {
      if (trick[i].card.suit === ledSuit && trick[i].card.strength > best.card.strength) {
        best = trick[i];
      }
    }
    return best.playerIdx;
  }

  handleHumanCardClick(cardId) {
    if (this.phase === 'passing') {
      this.togglePassCard(cardId);
      return;
    }
    if (this.phase !== 'playing' || this.currentTrick.length >= 4 || this.currentPlayerIdx !== 0) return;
    const human = this.players[0];
    const card = human.hand.find((c) => c.id === cardId);
    if (!card) return;
    if (!this.canPlayCard(0, card)) {
      const msg = this.explainInvalidCard(card);
      if (msg) this.notify(msg);
      return;
    }
    this.receivedIds.clear();
    this.playCard(0, card);
  }

  playCard(playerIdx, card) {
    const player = this.players[playerIdx];
    const idx = player.hand.indexOf(card);
    if (idx === -1) return;
    player.hand.splice(idx, 1);

    this.currentTrick.push({ playerIdx, card });
    this.lastPlayedCardId = card.id;
    if (this.host && this.host.sound) this.host.sound.playPlace();

    if (card.suit === 'hearts' && !this.heartsBroken) {
      this.heartsBroken = true;
      this.notify(this.t.brokenToast);
    }

    if (this.currentTrick.length === 4) {
      const winnerIdx = this.getTrickWinnerIdx(this.currentTrick);
      this.trickWinnerIdx = winnerIdx;
      const pts = this.currentTrick.reduce((sum, e) => sum + this.getCardPoints(e.card), 0);
      const queenPlayed = this.currentTrick.some((e) => e.card.suit === 'spades' && e.card.rank === 12);
      if (queenPlayed) {
        this.notify(this.t.queenSpadesToast(this.players[winnerIdx].name));
        if (this.host && this.host.sound) this.host.sound.playFoundation();
      } else {
        this.notify(this.t.trickWonToast(this.players[winnerIdx].name, pts));
      }
      this.render();

      this.trickTimer = setTimeout(() => {
        this.trickTimer = null;
        if (!this.active) return;
        this.players[winnerIdx].roundPts += pts;
        this.lastTrick = { winnerIdx, entries: this.currentTrick.slice() };
        this.currentTrick = [];
        this.trickWinnerIdx = -1;
        this.leaderIdx = winnerIdx;
        this.currentPlayerIdx = winnerIdx;

        if (this.trickNumber >= 13) {
          this.finishRound();
        } else {
          this.trickNumber++;
          this.render();
          if (this.currentPlayerIdx !== 0) this.scheduleAITurn();
        }
      }, HT_TRICK_COMPLETE_DELAY_MS);
    } else {
      this.currentPlayerIdx = (playerIdx + 1) % 4;
      this.render();
      if (this.currentPlayerIdx !== 0) {
        this.scheduleAITurn();
      }
    }
  }

  chooseAICard(playerIdx) {
    const legal = this.players[playerIdx].hand.filter((c) => this.canPlayCard(playerIdx, c));
    if (legal.length === 1) return legal[0];

    // Leading
    if (this.currentTrick.length === 0) {
      const nonHighSpades = legal.filter((c) => !(c.suit === 'spades' && c.strength >= 12));
      const pool = nonHighSpades.length > 0 ? nonHighSpades : legal;
      pool.sort((a, b) => a.strength - b.strength);
      return pool[0];
    }

    const ledSuit = this.currentTrick[0].card.suit;
    const isVoid = legal[0].suit !== ledSuit;

    // Void: dump Queen of Spades first, then highest Heart, then A♠/K♠, then highest card
    if (isVoid) {
      const qs = legal.find((c) => c.suit === 'spades' && c.rank === 12);
      if (qs) return qs;
      const hearts = legal.filter((c) => c.suit === 'hearts').sort((a, b) => b.strength - a.strength);
      if (hearts.length > 0) return hearts[0];
      const highSpades = legal.filter((c) => c.suit === 'spades' && c.strength >= 13).sort((a, b) => b.strength - a.strength);
      if (highSpades.length > 0) return highSpades[0];
      return legal.slice().sort((a, b) => b.strength - a.strength)[0];
    }

    // Following suit: find current highest in led suit
    let curHigh = 0;
    this.currentTrick.forEach((e) => {
      if (e.card.suit === ledSuit && e.card.strength > curHigh) curHigh = e.card.strength;
    });
    const under = legal.filter((c) => c.strength < curHigh).sort((a, b) => b.strength - a.strength);
    const trickPts = this.currentTrick.reduce((s, e) => s + this.getCardPoints(e.card), 0);

    if (this.currentTrick.length === 3 && trickPts === 0) {
      // Safe last seat with zero points: shed highest non-Q♠ card
      const safe = legal.filter((c) => !(c.suit === 'spades' && c.rank === 12)).sort((a, b) => b.strength - a.strength);
      if (safe.length > 0) return safe[0];
    }

    if (under.length > 0) return under[0];
    // Must go over: avoid Q♠ if possible, else lowest winning card
    const nonQS = legal.filter((c) => !(c.suit === 'spades' && c.rank === 12)).sort((a, b) => a.strength - b.strength);
    return nonQS.length > 0 ? nonQS[0] : legal[0];
  }

  scheduleAITurn() {
    if (this.aiTimer) clearTimeout(this.aiTimer);
    if (!this.active || this.phase !== 'playing' || this.currentTrick.length >= 4 || this.currentPlayerIdx === 0) return;
    this.aiTimer = setTimeout(() => {
      this.aiTimer = null;
      if (!this.active || this.phase !== 'playing' || this.currentTrick.length >= 4 || this.currentPlayerIdx === 0) return;
      const card = this.chooseAICard(this.currentPlayerIdx);
      if (card) this.playCard(this.currentPlayerIdx, card);
    }, HT_AI_PLAY_DELAY_MS);
  }

  finishRound() {
    this.clearTimers();
    const moonShooter = this.players.find((p) => p.roundPts === 26);
    if (moonShooter) {
      this.players.forEach((p) => {
        p.roundPts = p === moonShooter ? 0 : 26;
      });
    }
    this.players.forEach((p) => {
      p.totalScore += p.roundPts;
    });

    const matchEnded = this.players.some((p) => p.totalScore >= HT_TARGET_SCORE);
    this.phase = matchEnded ? 'match_over' : 'round_over';
    this.render();

    const sorted = this.players.slice().sort((a, b) => a.totalScore - b.totalScore);
    const leader = sorted[0];

    if (matchEnded) {
      if (leader.isHuman) {
        if (this.host && this.host.sound) this.host.sound.playVictory();
        if (this.host && this.host.celebration) this.host.celebration.start();
      } else if (this.host && this.host.sound) {
        this.host.sound.playSweep();
      }
      if (this.dom.roundBadge) this.dom.roundBadge.textContent = leader.isHuman ? this.t.matchWinBadge : this.t.matchLoseBadge;
      if (this.dom.roundTitle) this.dom.roundTitle.textContent = leader.isHuman ? this.t.matchWinTitle : this.t.matchLoseTitle(leader.name);
      if (this.dom.roundDesc) this.dom.roundDesc.textContent = this.t.matchDesc(leader.name, leader.totalScore);
      if (this.dom.btnNextRound) this.dom.btnNextRound.textContent = this.t.btnNewMatch;
    } else {
      if (moonShooter && moonShooter.isHuman && this.host && this.host.sound) {
        this.host.sound.playVictory();
      }
      if (this.dom.roundBadge) this.dom.roundBadge.textContent = this.t.roundBadge;
      if (this.dom.roundTitle) this.dom.roundTitle.textContent = this.t.roundTitle(this.roundNumber + 1);
      if (this.dom.roundDesc) this.dom.roundDesc.textContent = moonShooter ? this.t.moonDesc(moonShooter.name) : this.t.roundDesc;
      if (this.dom.btnNextRound) this.dom.btnNextRound.textContent = this.t.btnNextRound;
    }

    if (this.dom.roundTable) {
      const rows = sorted.map((p) => {
        const avatar = p.roster ? `<img class="mm-avatar-xs" src="${this.getAvatarSrc(p.roster)}" alt="${escapeHtml(p.name)}">` : '';
        const isMoon = moonShooter && p === moonShooter;
        const isLead = p === leader;
        return `<tr class="${isMoon ? 'is-moon' : (isLead ? 'is-leader' : '')}">
          <td><span class="mm-standing-who">${avatar}<strong>${escapeHtml(p.name)}</strong></span></td>
          <td class="num">+${p.roundPts}</td>
          <td class="num"><strong>${p.totalScore}</strong></td>
        </tr>`;
      }).join('');
      this.dom.roundTable.innerHTML = `<table><thead><tr><th>${escapeHtml(this.t.thPlayer)}</th><th class="num">${escapeHtml(this.t.thRound)}</th><th class="num">${escapeHtml(this.t.thTotal)}</th></tr></thead><tbody>${rows}</tbody></table>`;
    }

    if (this.dom.roundModal) this.dom.roundModal.classList.remove('hidden');
  }

  createCardElement(card, extraClass = '') {
    const el = document.createElement('div');
    el.className = `card suit-${card.suit} face-up ${card.color}${card.rank >= 11 ? ' card-court' : ''}${extraClass ? ' ' + extraClass : ''}`;
    const cornerSuitSVG = getClassicSuitSVG(card.suit, 'corner');
    const suitLabel = this.t.suitNames[card.suit] || card.suit;
    const centerHTML = card.rank >= 11
      ? `<div class="card-court-portrait"><img class="card-portrait-img" src="${getResolvedCourtPortraitSrc(card.suit, card.rank)}" alt="${card.label} ${suitLabel}" decoding="sync" loading="eager" fetchpriority="high" draggable="false"></div>`
      : getPipsHTML(card.rank, card.suit);
    el.innerHTML = `
      <div class="card-corner top-left">
        <span class="card-rank">${card.label}</span>
        <span class="card-corner-suit">${cornerSuitSVG}</span>
      </div>
      ${centerHTML}
      <div class="card-corner bottom-right">
        <span class="card-rank">${card.label}</span>
        <span class="card-corner-suit">${cornerSuitSVG}</span>
      </div>
    `;
    return el;
  }

  render() {
    this.renderStats();
    this.renderOpponents();
    this.renderCenter();
    this.renderControls();
    this.renderHand();
  }

  renderStats() {
    if (this.dom.roundVal) this.dom.roundVal.textContent = String(this.roundNumber + 1);
    if (this.dom.scoreVal && this.players[0]) this.dom.scoreVal.textContent = String(this.players[0].totalScore);
    if (this.dom.trickVal) this.dom.trickVal.textContent = `${this.trickNumber}/13`;
  }

  renderOpponents() {
    const zones = { left: this.dom.oppLeft, top: this.dom.oppTop, right: this.dom.oppRight };
    Object.values(zones).forEach((z) => { if (z) z.innerHTML = ''; });

    this.players.slice(1).forEach((p, idx) => {
      const gIdx = idx + 1;
      const zone = zones[p.seat];
      if (!zone) return;
      const isActive = this.phase === 'playing' && this.currentTrick.length < 4 && this.currentPlayerIdx === gIdx;

      const wrap = document.createElement('div');
      wrap.className = `mm-opp-card${isActive ? ' is-active-turn' : ''}`;
      wrap.innerHTML = `
        <div class="mm-opp-badge">
          <img class="mm-avatar-sm" src="${this.getAvatarSrc(p.roster)}" alt="${escapeHtml(p.name)}">
          <span class="mm-opp-name">${escapeHtml(p.name)}</span>
          <span class="ht-opp-score" title="${escapeHtml(this.t.statScore)}">${p.totalScore}</span>
        </div>
        <div class="ht-opp-round-pts">${p.hand.length} ${this.lang === 'de' ? 'K.' : 'c.'} &middot; +${p.roundPts}</div>
      `;
      zone.appendChild(wrap);
    });
  }

  renderCenter() {
    Object.values(this.dom.trickSlots).forEach((s) => { if (s) s.innerHTML = ''; });
    this.currentTrick.forEach((entry) => {
      const seat = this.players[entry.playerIdx].seat;
      const slot = this.dom.trickSlots[seat];
      if (!slot) return;
      const isWinner = entry.playerIdx === this.trickWinnerIdx;
      const isJustPlayed = entry.card.id === this.lastPlayedCardId;
      const el = this.createCardElement(entry.card, `ht-trick-card${isWinner ? ' is-trick-winner' : ''}${isJustPlayed ? ' mm-just-played' : ''}`);
      slot.appendChild(el);
    });

    if (this.dom.brokenBadge) {
      this.dom.brokenBadge.classList.toggle('hidden', !this.heartsBroken);
    }

    if (this.dom.turnBanner && this.players.length > 0) {
      let msg = '';
      let highlight = false;
      if (this.phase === 'passing') {
        msg = this.t.passPrompt[this.passDirection] || '';
        highlight = true;
      } else if (this.phase === 'playing') {
        if (this.trickWinnerIdx >= 0) {
          const pts = this.currentTrick.reduce((s, e) => s + this.getCardPoints(e.card), 0);
          msg = this.t.trickWonToast(this.players[this.trickWinnerIdx].name, pts);
          highlight = this.trickWinnerIdx === 0;
        } else if (this.currentPlayerIdx === 0) {
          highlight = true;
          msg = (this.trickNumber === 1 && this.currentTrick.length === 0) ? this.t.yourTurnLead2C : this.t.yourTurn;
        } else {
          msg = this.t.oppTurn(this.players[this.currentPlayerIdx].name);
        }
      }
      this.dom.turnBanner.textContent = msg;
      this.dom.turnBanner.classList.toggle('is-your-turn', highlight);
    }

    // Last trick compact history
    if (this.dom.lastTrick) {
      if (!this.lastTrick) {
        this.dom.lastTrick.innerHTML = '';
        this.dom.lastTrick.classList.add('is-empty');
      } else {
        this.dom.lastTrick.classList.remove('is-empty');
        const suitSyms = { clubs: '♣', spades: '♠', hearts: '♥', diamonds: '♦' };
        const pills = this.lastTrick.entries.map((e) => {
          const p = this.players[e.playerIdx];
          const isWin = e.playerIdx === this.lastTrick.winnerIdx;
          const colorCls = e.card.color === 'red' ? 'is-red' : 'is-black';
          const av = p.roster
            ? `<img class="mm-avatar-xs" src="${this.getAvatarSrc(p.roster)}" alt="${escapeHtml(p.name)}">`
            : `<span class="mm-avatar-you">${escapeHtml(p.name.charAt(0))}</span>`;
          return `<span class="ht-last-pill${isWin ? ' is-winner' : ''}">${av}<span class="mm-hist-card ${colorCls}">${escapeHtml(e.card.label)}${suitSyms[e.card.suit] || ''}</span></span>`;
        }).join('');
        this.dom.lastTrick.innerHTML = `<span class="ht-last-label">${escapeHtml(this.t.lastTrickLabel)}</span>${pills}`;
      }
    }
  }

  renderControls() {
    if (!this.dom.btnPassConfirm) return;
    if (this.phase === 'passing') {
      this.dom.btnPassConfirm.classList.remove('hidden');
      this.dom.btnPassConfirm.textContent = this.t.passBtn(this.passSelectedIds.size, this.passDirection);
      this.dom.btnPassConfirm.disabled = this.passSelectedIds.size !== 3;
    } else {
      this.dom.btnPassConfirm.classList.add('hidden');
    }
  }

  renderHand() {
    if (!this.dom.hand) return;
    this.dom.hand.innerHTML = '';
    const human = this.players[0];
    if (!human || human.hand.length === 0) return;

    const count = human.hand.length;
    const containerW = this.dom.hand.clientWidth || Math.min(window.innerWidth - 20, 980);
    const isMobile = window.innerWidth <= 600;
    const cardW = isMobile
      ? Math.max(54, Math.min(68, Math.round(containerW * 0.16)))
      : Math.max(82, Math.min(110, Math.round(containerW * 0.105)));

    const maxStep = Math.round(cardW * 0.68);
    const minStep = isMobile ? 22 : 28;
    const usableW = Math.max(cardW, containerW - 12);
    const step = count <= 1 ? 0 : Math.max(minStep, Math.min(maxStep, Math.floor((usableW - cardW) / (count - 1))));
    const totalSpan = count > 1 ? (count - 1) * step + cardW : cardW;
    const startLeft = Math.max(0, Math.round((containerW - totalSpan) / 2));

    const isHumanPlayTurn = this.phase === 'playing' && this.currentTrick.length < 4 && this.currentPlayerIdx === 0;

    human.hand.forEach((card, idx) => {
      const classes = ['ht-hand-card'];
      if (this.phase === 'passing') {
        classes.push('is-playable');
        if (this.passSelectedIds.has(card.id)) classes.push('is-pass-selected');
      } else if (isHumanPlayTurn) {
        classes.push(this.canPlayCard(0, card) ? 'is-playable' : 'is-unplayable');
      }
      if (this.receivedIds.has(card.id)) classes.push('is-received');

      const el = this.createCardElement(card, classes.join(' '));
      el.style.width = `${cardW}px`;
      el.style.left = `${startLeft + idx * step}px`;
      el.style.zIndex = String(idx + 1);
      el.addEventListener('click', () => this.handleHumanCardClick(card.id));
      this.dom.hand.appendChild(el);
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('hearts-felt') && window.solitaireApp) {
    window.heartsApp = new HeartsGame(window.solitaireApp);
    if (window.solitaireApp.activeGame === 'hearts') {
      window.solitaireApp.switchGame('hearts', false);
    }
  }
});
