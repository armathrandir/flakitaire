/**
 * Classic German Mau Mau Engine (32-card Skat deck, 7-Ace, 1-3 AI opponents)
 * Integrates seamlessly with Flakitaire's card renderer, WebP portraits,
 * SVG suits, sound effects, celebration fireworks, and 6-language localization.
 */

const MAUMAU_STORAGE_KEYS = {
  OPPONENTS: 'flakitaire_mm_opponents',
  ROUNDS: 'flakitaire_mm_rounds',
  WINS: 'flakitaire_mm_wins'
};

const MAUMAU_I18N = {
  de: {
    pageTitle: 'Klassisches Mau Mau - Schnaps Edition',
    title: 'Mau Mau',
    switcherSolitaireName: 'Solitär',
    switcherSolitaireDesc: 'Klassisches Klondike (52 Karten)',
    switcherMauMauName: 'Mau Mau',
    switcherMauMauDesc: 'Klassisches Skatblatt (32 Karten)',
    switcherTitle: 'Spiel wechseln',
    statRounds: 'RUNDEN',
    statWins: 'SIEGE',
    statCards: 'KARTEN',
    drawPile: 'Stapel',
    discardPile: 'Ablage',
    btnDraw: 'Karte ziehen',
    btnDrawPenalty: (n) => `+${n} ziehen`,
    btnPass: 'Weiter',
    btnMau: 'Mau!',
    btnPlayAgain: 'Neue Runde',
    opponentsBadge: (n) => n === 1 ? '👥 1 Gegner' : `👥 ${n} Gegner`,
    settingOpponents: 'Gegner (Mau Mau):',
    optOpp: (n) => n === 1 ? '1 Gegner' : `${n} Gegner`,
    yourTurn: 'Du bist dran!',
    yourTurnDraw: 'Karte spielen oder Weiter',
    yourTurnPenalty: (n) => `7 legen oder +${n} ziehen!`,
    oppTurn: (name) => `${name} ist dran...`,
    youName: 'Du',
    oppNames: ['Frank', 'Jessi', 'Roland'],
    suitPickerBadge: 'BUBE GESPIELT',
    suitPickerTitle: 'Farbe wählen',
    suitNames: { clubs: 'Kreuz', spades: 'Pik', hearts: 'Herz', diamonds: 'Karo' },
    activeSuitLabel: (suit) => `Gewünscht: ${suit}`,
    penaltyBadge: (n) => `+${n} Strafkarten aktiv`,
    legendHtml: '🂡 <strong>Mau Mau (32 Karten):</strong> <strong>7</strong> = +2 ziehen &middot; <strong>8</strong> = Aussetzen &middot; <strong>B</strong> = Farbe wünschen &middot; Bei vorletzter Karte <strong>Mau!</strong> rufen',
    toastMauReady: 'Mau! gerufen!',
    toastForgotMau: (name) => name === 'Du' ? '"Mau!" vergessen! +2 Strafkarten!' : `${name} hat "Mau!" vergessen! +2 Strafkarten!`,
    toastCalledMau: (name) => `${name}: Mau!`,
    toastSkipped: (name) => `${name} setzt aus!`,
    toastPlusDraw: (name, n) => `${name} zieht ${n} Karten.`,
    toastWishSuit: (name, suit) => `${name} wünscht sich ${suit}!`,
    toastReshuffle: 'Ablagestapel neu gemischt!',
    toastNoJackOnJack: 'Bube auf Bube ist nicht erlaubt!',
    toastMustCounterSeven: (n) => `Lege eine 7 oder ziehe ${n} Karten!`,
    toastInvalidCard: 'Diese Karte passt nicht auf die Ablage.',
    winBadge: '🏆 RUNDE GEWONNEN!',
    loseBadge: 'RUNDE BEENDET',
    winTitle: 'Prost! Gewonnen!',
    loseTitle: (name) => `${name} gewinnt!`,
    winDesc: 'Du hast alle Karten zuerst abgelegt!',
    loseDesc: (name) => `${name} hat alle Karten zuerst abgelegt.`,
    standingCards: (n) => n === 1 ? '1 Karte' : `${n} Karten`,
    standingPts: (p) => `${p} Pkt.`,
    standingWinner: 'Sieger!'
  },
  en: {
    pageTitle: 'Classic Mau Mau - Schnaps Edition',
    title: 'Mau Mau',
    switcherSolitaireName: 'Solitaire',
    switcherSolitaireDesc: 'Classic Klondike (52 cards)',
    switcherMauMauName: 'Mau Mau',
    switcherMauMauDesc: 'Classic Skat deck (32 cards)',
    switcherTitle: 'Switch game',
    statRounds: 'ROUNDS',
    statWins: 'WINS',
    statCards: 'CARDS',
    drawPile: 'Deck',
    discardPile: 'Discard',
    btnDraw: 'Draw card',
    btnDrawPenalty: (n) => `Draw +${n}`,
    btnPass: 'Pass',
    btnMau: 'Mau!',
    btnPlayAgain: 'New round',
    opponentsBadge: (n) => n === 1 ? '👥 1 Opponent' : `👥 ${n} Opponents`,
    settingOpponents: 'Opponents (Mau Mau):',
    optOpp: (n) => n === 1 ? '1 Opponent' : `${n} Opponents`,
    yourTurn: 'Your turn!',
    yourTurnDraw: 'Play drawn card or pass',
    yourTurnPenalty: (n) => `Play a 7 or draw +${n}!`,
    oppTurn: (name) => `${name}'s turn...`,
    youName: 'You',
    oppNames: ['Frank', 'Jessi', 'Roland'],
    suitPickerBadge: 'JACK PLAYED',
    suitPickerTitle: 'Choose a suit',
    suitNames: { clubs: 'Clubs', spades: 'Spades', hearts: 'Hearts', diamonds: 'Diamonds' },
    activeSuitLabel: (suit) => `Suit: ${suit}`,
    penaltyBadge: (n) => `+${n} draw penalty active`,
    legendHtml: '🂡 <strong>Mau Mau (32 cards):</strong> <strong>7</strong> = draw +2 &middot; <strong>8</strong> = skip &middot; <strong>J</strong> = choose suit &middot; Call <strong>Mau!</strong> on last 2 cards',
    toastMauReady: 'Mau! called!',
    toastForgotMau: (name) => name === 'You' ? 'Forgot "Mau!" +2 penalty cards!' : `${name} forgot "Mau!" +2 cards!`,
    toastCalledMau: (name) => `${name}: Mau!`,
    toastSkipped: (name) => `${name} is skipped!`,
    toastPlusDraw: (name, n) => `${name} draws ${n} cards.`,
    toastWishSuit: (name, suit) => `${name} chooses ${suit}!`,
    toastReshuffle: 'Discard pile reshuffled!',
    toastNoJackOnJack: 'Jack on Jack is not allowed!',
    toastMustCounterSeven: (n) => `Play a 7 or draw ${n} cards!`,
    toastInvalidCard: 'This card cannot be played there.',
    winBadge: '🏆 ROUND WON!',
    loseBadge: 'ROUND OVER',
    winTitle: 'Cheers! You win!',
    loseTitle: (name) => `${name} wins!`,
    winDesc: 'You shed all your cards first!',
    loseDesc: (name) => `${name} shed all their cards first.`,
    standingCards: (n) => n === 1 ? '1 card' : `${n} cards`,
    standingPts: (p) => `${p} pts`,
    standingWinner: 'Winner!'
  },
  es: {
    pageTitle: 'Mau Mau Clásico - Schnaps Edition',
    title: 'Mau Mau',
    switcherSolitaireName: 'Solitario',
    switcherSolitaireDesc: 'Klondike clásico (52 cartas)',
    switcherMauMauName: 'Mau Mau',
    switcherMauMauDesc: 'Baraja Skat (32 cartas)',
    switcherTitle: 'Cambiar juego',
    statRounds: 'RONDAS',
    statWins: 'VICTORIAS',
    statCards: 'CARTAS',
    drawPile: 'Mazo',
    discardPile: 'Descarte',
    btnDraw: 'Robar carta',
    btnDrawPenalty: (n) => `Robar +${n}`,
    btnPass: 'Pasar',
    btnMau: '¡Mau!',
    btnPlayAgain: 'Nueva ronda',
    opponentsBadge: (n) => n === 1 ? '👥 1 Rival' : `👥 ${n} Rivales`,
    settingOpponents: 'Rivales (Mau Mau):',
    optOpp: (n) => n === 1 ? '1 Rival' : `${n} Rivales`,
    yourTurn: '¡Tu turno!',
    yourTurnDraw: 'Juega o pasa',
    yourTurnPenalty: (n) => `¡Juega un 7 o roba +${n}!`,
    oppTurn: (name) => `Turno de ${name}...`,
    youName: 'Tú',
    oppNames: ['Frank', 'Jessi', 'Roland'],
    suitPickerBadge: 'JOTA JUGADA',
    suitPickerTitle: 'Elige un palo',
    suitNames: { clubs: 'Tréboles', spades: 'Picas', hearts: 'Corazones', diamonds: 'Diamantes' },
    activeSuitLabel: (suit) => `Palo: ${suit}`,
    penaltyBadge: (n) => `+${n} penalización activa`,
    legendHtml: '🂡 <strong>Mau Mau (32 cartas):</strong> <strong>7</strong> = +2 &middot; <strong>8</strong> = saltar &middot; <strong>J</strong> = elegir palo &middot; Di <strong>¡Mau!</strong> con 2 cartas',
    toastMauReady: '¡Mau! cantado',
    toastForgotMau: (name) => name === 'Tú' ? '¡Olvidaste "Mau"! +2 cartas' : `¡${name} olvidó "Mau"! +2 cartas`,
    toastCalledMau: (name) => `${name}: ¡Mau!`,
    toastSkipped: (name) => `¡${name} pierde turno!`,
    toastPlusDraw: (name, n) => `${name} roba ${n} cartas.`,
    toastWishSuit: (name, suit) => `${name} elige ${suit}!`,
    toastReshuffle: '¡Mazo rebarajado!',
    toastNoJackOnJack: '¡No se permite J sobre J!',
    toastMustCounterSeven: (n) => `¡Pon un 7 o roba ${n} cartas!`,
    toastInvalidCard: 'Esa carta no coincide.',
    winBadge: '🏆 ¡RONDA GANADA!',
    loseBadge: 'RONDA TERMINADA',
    winTitle: '¡Salud! ¡Ganaste!',
    loseTitle: (name) => `¡${name} gana!`,
    winDesc: '¡Descartaste todas tus cartas primero!',
    loseDesc: (name) => `${name} se quedó sin cartas primero.`,
    standingCards: (n) => n === 1 ? '1 carta' : `${n} cartas`,
    standingPts: (p) => `${p} pts`,
    standingWinner: '¡Ganador!'
  },
  ru: {
    pageTitle: 'Классический Мау-Мау - Schnaps Edition',
    title: 'Мау-Мау',
    switcherSolitaireName: 'Пасьянс',
    switcherSolitaireDesc: 'Классическая Косынка (52 карты)',
    switcherMauMauName: 'Мау-Мау',
    switcherMauMauDesc: 'Колода Скат (32 карты)',
    switcherTitle: 'Сменить игру',
    statRounds: 'РАУНДЫ',
    statWins: 'ПОБЕДЫ',
    statCards: 'КАРТЫ',
    drawPile: 'Колода',
    discardPile: 'Сброс',
    btnDraw: 'Взять карту',
    btnDrawPenalty: (n) => `Взять +${n}`,
    btnPass: 'Пас',
    btnMau: 'Мау!',
    btnPlayAgain: 'Новый раунд',
    opponentsBadge: (n) => `👥 ${n} соперн.`,
    settingOpponents: 'Соперники (Мау-Мау):',
    optOpp: (n) => `${n} соперн.`,
    yourTurn: 'Ваш ход!',
    yourTurnDraw: 'Сыграйте карту или пас',
    yourTurnPenalty: (n) => `Сыграйте 7 или возьмите +${n}!`,
    oppTurn: (name) => `Ход: ${name}...`,
    youName: 'Вы',
    oppNames: ['Frank', 'Jessi', 'Roland'],
    suitPickerBadge: 'ВАЛЕТ',
    suitPickerTitle: 'Выберите масть',
    suitNames: { clubs: 'Трефы', spades: 'Пики', hearts: 'Черви', diamonds: 'Бубны' },
    activeSuitLabel: (suit) => `Масть: ${suit}`,
    penaltyBadge: (n) => `Штраф: +${n}`,
    legendHtml: '🂡 <strong>Мау-Мау (32 карты):</strong> <strong>7</strong> = +2 &middot; <strong>8</strong> = пропуск &middot; <strong>J</strong> = выбор масти &middot; На предпоследней карте жми <strong>Мау!</strong>',
    toastMauReady: 'Мау! объявлено!',
    toastForgotMau: (name) => name === 'Вы' ? 'Забыли «Мау!» +2 карты!' : `${name} забыл «Мау!» +2 карты!`,
    toastCalledMau: (name) => `${name}: Мау!`,
    toastSkipped: (name) => `${name} пропускает ход!`,
    toastPlusDraw: (name, n) => `${name} берёт ${n} карт.`,
    toastWishSuit: (name, suit) => `${name} выбирает ${suit}!`,
    toastReshuffle: 'Сброс перемешан!',
    toastNoJackOnJack: 'Валет на валета нельзя!',
    toastMustCounterSeven: (n) => `Положите 7 или возьмите ${n}!`,
    toastInvalidCard: 'Эту карту нельзя положить.',
    winBadge: '🏆 РАУНД ВЫИГРАН!',
    loseBadge: 'РАУНД ОКОНЧЕН',
    winTitle: 'Ура! Победа!',
    loseTitle: (name) => `${name} побеждает!`,
    winDesc: 'Вы первым сбросили все карты!',
    loseDesc: (name) => `${name} первым сбросил все карты.`,
    standingCards: (n) => `${n} карт.`,
    standingPts: (p) => `${p} очк.`,
    standingWinner: 'Победитель!'
  },
  sv: {
    pageTitle: 'Klassisk Mau Mau - Schnaps Edition',
    title: 'Mau Mau',
    switcherSolitaireName: 'Patiens',
    switcherSolitaireDesc: 'Klassisk Harpan (52 kort)',
    switcherMauMauName: 'Mau Mau',
    switcherMauMauDesc: 'Skat-kortlek (32 kort)',
    switcherTitle: 'Byt spel',
    statRounds: 'RUNDOR',
    statWins: 'VINSTER',
    statCards: 'KORT',
    drawPile: 'Hög',
    discardPile: 'Kasta',
    btnDraw: 'Dra kort',
    btnDrawPenalty: (n) => `Dra +${n}`,
    btnPass: 'Pass',
    btnMau: 'Mau!',
    btnPlayAgain: 'Ny runda',
    opponentsBadge: (n) => n === 1 ? '👥 1 Motståndare' : `👥 ${n} Motståndare`,
    settingOpponents: 'Motståndare (Mau Mau):',
    optOpp: (n) => n === 1 ? '1 Motståndare' : `${n} Motståndare`,
    yourTurn: 'Din tur!',
    yourTurnDraw: 'Spela eller passa',
    yourTurnPenalty: (n) => `Lägg en 7 eller dra +${n}!`,
    oppTurn: (name) => `${name}s tur...`,
    youName: 'Du',
    oppNames: ['Frank', 'Jessi', 'Roland'],
    suitPickerBadge: 'KNEKT SPELAD',
    suitPickerTitle: 'Välj färg',
    suitNames: { clubs: 'Klöver', spades: 'Spader', hearts: 'Hjärter', diamonds: 'Ruter' },
    activeSuitLabel: (suit) => `Färg: ${suit}`,
    penaltyBadge: (n) => `+${n} straffkort`,
    legendHtml: '🂡 <strong>Mau Mau (32 kort):</strong> <strong>7</strong> = +2 &middot; <strong>8</strong> = stå över &middot; <strong>J</strong> = välj färg &middot; Ropa <strong>Mau!</strong> på näst sista kortet',
    toastMauReady: 'Mau! ropat!',
    toastForgotMau: (name) => name === 'Du' ? 'Glömde "Mau!" +2 kort!' : `${name} glömde "Mau!" +2 kort!`,
    toastCalledMau: (name) => `${name}: Mau!`,
    toastSkipped: (name) => `${name} står över!`,
    toastPlusDraw: (name, n) => `${name} drar ${n} kort.`,
    toastWishSuit: (name, suit) => `${name} väljer ${suit}!`,
    toastReshuffle: 'Högen blandades om!',
    toastNoJackOnJack: 'Knekt på knekt är inte tillåtet!',
    toastMustCounterSeven: (n) => `Lägg en 7 eller dra ${n} kort!`,
    toastInvalidCard: 'Det kortet passar inte.',
    winBadge: '🏆 RUNDA VUNNEN!',
    loseBadge: 'RUNDAN SLUT',
    winTitle: 'Skål! Du vann!',
    loseTitle: (name) => `${name} vinner!`,
    winDesc: 'Du blev av med alla kort först!',
    loseDesc: (name) => `${name} blev av med alla kort först.`,
    standingCards: (n) => `${n} kort`,
    standingPts: (p) => `${p} p`,
    standingWinner: 'Vinnare!'
  },
  it: {
    pageTitle: 'Mau Mau Classico - Schnaps Edition',
    title: 'Mau Mau',
    switcherSolitaireName: 'Solitario',
    switcherSolitaireDesc: 'Klondike classico (52 carte)',
    switcherMauMauName: 'Mau Mau',
    switcherMauMauDesc: 'Mazzo Skat (32 carte)',
    switcherTitle: 'Cambia gioco',
    statRounds: 'MANI',
    statWins: 'VITTORIE',
    statCards: 'CARTE',
    drawPile: 'Mazzo',
    discardPile: 'Scarti',
    btnDraw: 'Pesca carta',
    btnDrawPenalty: (n) => `Pesca +${n}`,
    btnPass: 'Passa',
    btnMau: 'Mau!',
    btnPlayAgain: 'Nuova mano',
    opponentsBadge: (n) => n === 1 ? '👥 1 Avversario' : `👥 ${n} Avversari`,
    settingOpponents: 'Avversari (Mau Mau):',
    optOpp: (n) => n === 1 ? '1 Avversario' : `${n} Avversari`,
    yourTurn: 'Tocca a te!',
    yourTurnDraw: 'Gioca o passa',
    yourTurnPenalty: (n) => `Gioca un 7 o pesca +${n}!`,
    oppTurn: (name) => `Turno di ${name}...`,
    youName: 'Tu',
    oppNames: ['Frank', 'Jessi', 'Roland'],
    suitPickerBadge: 'FANTE GIOCATO',
    suitPickerTitle: 'Scegli seme',
    suitNames: { clubs: 'Fiori', spades: 'Picche', hearts: 'Cuori', diamonds: 'Quadri' },
    activeSuitLabel: (suit) => `Seme: ${suit}`,
    penaltyBadge: (n) => `+${n} penalità attiva`,
    legendHtml: '🂡 <strong>Mau Mau (32 carte):</strong> <strong>7</strong> = +2 &middot; <strong>8</strong> = salta &middot; <strong>J</strong> = cambia seme &middot; Chiama <strong>Mau!</strong> con 2 carte',
    toastMauReady: 'Mau! chiamato!',
    toastForgotMau: (name) => name === 'Tu' ? 'Hai dimenticato "Mau!" +2 carte!' : `${name} ha dimenticato "Mau!" +2 carte!`,
    toastCalledMau: (name) => `${name}: Mau!`,
    toastSkipped: (name) => `${name} salta il turno!`,
    toastPlusDraw: (name, n) => `${name} pesca ${n} carte.`,
    toastWishSuit: (name, suit) => `${name} sceglie ${suit}!`,
    toastReshuffle: 'Mazzo rimescolato!',
    toastNoJackOnJack: 'Fante su Fante non è consentito!',
    toastMustCounterSeven: (n) => `Gioca un 7 o pesca ${n} carte!`,
    toastInvalidCard: 'Questa carta non va bene.',
    winBadge: '🏆 MANO VINTA!',
    loseBadge: 'MANO TERMINATA',
    winTitle: 'Cin cin! Hai vinto!',
    loseTitle: (name) => `${name} vince!`,
    winDesc: 'Hai finito le carte per primo!',
    loseDesc: (name) => `${name} ha finito le carte per primo.`,
    standingCards: (n) => n === 1 ? '1 carta' : `${n} carte`,
    standingPts: (p) => `${p} pt`,
    standingWinner: 'Vincitore!'
  }
};

class MauMauGame {
  constructor(solitaireApp) {
    this.host = solitaireApp;
    this.lang = (solitaireApp && solitaireApp.lang) || 'de';
    this.active = false;

    const storedOpp = parseInt(localStorage.getItem(MAUMAU_STORAGE_KEYS.OPPONENTS) || '3', 10);
    this.opponentCount = [1, 2, 3].includes(storedOpp) ? storedOpp : 3;
    this.roundsPlayed = parseInt(localStorage.getItem(MAUMAU_STORAGE_KEYS.ROUNDS) || '0', 10) || 0;
    this.winsCount = parseInt(localStorage.getItem(MAUMAU_STORAGE_KEYS.WINS) || '0', 10) || 0;

    this.deck = [];
    this.discard = [];
    this.players = [];
    this.currentPlayerIdx = 0;
    this.activeSuit = null;
    this.pendingDrawCount = 0;
    this.hasDrawnThisTurn = false;
    this.humanSaidMau = false;
    this.awaitingSuitChoice = false;
    this.roundOver = false;
    this.aiTimer = null;
    this.bubbleTimers = {};
    this.bubbles = {};

    this.initDOM();
    this.initEvents();
    this.populateSuitPickerIcons();
    this.updateUIText();
  }

  get t() {
    return MAUMAU_I18N[this.lang] || MAUMAU_I18N.de;
  }

  initDOM() {
    this.dom = {
      felt: document.getElementById('maumau-felt'),
      oppTop: document.getElementById('mm-opp-top'),
      oppLeft: document.getElementById('mm-opp-left'),
      oppRight: document.getElementById('mm-opp-right'),
      drawPile: document.getElementById('mm-draw-pile'),
      drawCount: document.getElementById('mm-draw-count'),
      drawLabel: document.getElementById('mm-draw-label'),
      discardPile: document.getElementById('mm-discard-pile'),
      discardLabel: document.getElementById('mm-discard-label'),
      activeSuitBadge: document.getElementById('mm-active-suit-badge'),
      turnBanner: document.getElementById('mm-turn-banner'),
      btnDraw: document.getElementById('btn-mm-draw'),
      btnPass: document.getElementById('btn-mm-pass'),
      btnMau: document.getElementById('btn-mm-mau'),
      hand: document.getElementById('mm-player-hand'),
      roundsVal: document.getElementById('mm-rounds-val'),
      winsVal: document.getElementById('mm-wins-val'),
      cardsVal: document.getElementById('mm-cards-val'),
      opponentsBadge: document.getElementById('maumau-opponents-badge'),
      selectOpponents: document.getElementById('select-mm-opponents'),
      suitModal: document.getElementById('mm-suit-modal'),
      winModal: document.getElementById('mm-win-modal'),
      winBadge: document.getElementById('mm-win-badge'),
      winTitle: document.getElementById('mm-win-title'),
      winDesc: document.getElementById('mm-win-desc'),
      winStandings: document.getElementById('mm-win-standings'),
      btnPlayAgain: document.getElementById('btn-mm-play-again')
    };

    if (this.dom.selectOpponents) {
      this.dom.selectOpponents.value = String(this.opponentCount);
    }
  }

  populateSuitPickerIcons() {
    document.querySelectorAll('[data-suit-icon]').forEach((el) => {
      const suit = el.getAttribute('data-suit-icon');
      el.innerHTML = getClassicSuitSVG(suit, 'pip');
    });
  }

  initEvents() {
    if (this.dom.drawPile) {
      this.dom.drawPile.addEventListener('click', () => this.handleHumanDraw());
    }
    if (this.dom.btnDraw) {
      this.dom.btnDraw.addEventListener('click', () => this.handleHumanDraw());
    }
    if (this.dom.btnPass) {
      this.dom.btnPass.addEventListener('click', () => this.handleHumanPass());
    }
    if (this.dom.btnMau) {
      this.dom.btnMau.addEventListener('click', () => this.handleHumanMauCall());
    }
    if (this.dom.btnPlayAgain) {
      this.dom.btnPlayAgain.addEventListener('click', () => this.startNewGame());
    }
    if (this.dom.selectOpponents) {
      this.dom.selectOpponents.addEventListener('change', (e) => {
        const count = parseInt(e.target.value, 10);
        this.setOpponentCount(count);
      });
    }
    document.querySelectorAll('.mm-suit-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const suit = btn.getAttribute('data-suit');
        this.handleHumanSuitChoice(suit);
      });
    });
  }

  activate() {
    this.active = true;
    this.updateUIText();
    if (this.players.length === 0) {
      this.startNewGame();
    } else {
      this.render();
      if (!this.roundOver && this.currentPlayerIdx !== 0) {
        this.scheduleAITurn();
      }
    }
  }

  deactivate() {
    this.active = false;
    this.clearTimers();
    if (this.dom.suitModal) this.dom.suitModal.classList.add('hidden');
    if (this.dom.winModal) this.dom.winModal.classList.add('hidden');
  }

  clearTimers() {
    if (this.aiTimer) {
      clearTimeout(this.aiTimer);
      this.aiTimer = null;
    }
    Object.values(this.bubbleTimers).forEach((id) => clearTimeout(id));
    this.bubbleTimers = {};
  }

  setOpponentCount(count) {
    if (![1, 2, 3].includes(count)) return;
    this.opponentCount = count;
    localStorage.setItem(MAUMAU_STORAGE_KEYS.OPPONENTS, String(count));
    if (this.dom.selectOpponents) this.dom.selectOpponents.value = String(count);
    this.updateUIText();
    if (this.active) {
      this.startNewGame();
    }
  }

  setLanguage(lang) {
    if (!MAUMAU_I18N[lang]) return;
    this.lang = lang;
    const updateLabel = (c) => {
      if (c.rank === 11) c.label = this.lang === 'de' ? 'B' : 'J';
      if (c.rank === 12) c.label = this.lang === 'de' ? 'D' : 'Q';
    };
    this.deck.forEach(updateLabel);
    this.discard.forEach(updateLabel);
    this.players.forEach((p) => {
      p.hand.forEach(updateLabel);
      if (p.isHuman) {
        p.name = this.t.youName;
      } else {
        p.name = this.t.oppNames[(p.slotIndex) % this.t.oppNames.length];
      }
    });
    this.updateUIText();
    if (this.active) {
      this.render();
    }
  }

  updateUIText() {
    const t = this.t;
    const setTxt = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.textContent = val;
    };
    const setHtml = (id, val) => {
      const el = document.getElementById(id);
      if (el) el.innerHTML = val;
    };

    setTxt('switcher-name-solitaire', t.switcherSolitaireName);
    setTxt('switcher-desc-solitaire', t.switcherSolitaireDesc);
    setTxt('switcher-name-maumau', t.switcherMauMauName);
    setTxt('switcher-desc-maumau', t.switcherMauMauDesc);
    const switcherBtn = document.getElementById('btn-game-switcher');
    if (switcherBtn) switcherBtn.title = t.switcherTitle;

    if (this.active) {
      setTxt('title-main', t.title);
      document.title = t.pageTitle;
    }

    setTxt('label-mm-rounds', t.statRounds);
    setTxt('label-mm-wins', t.statWins);
    setTxt('label-mm-cards', t.statCards);
    if (this.dom.opponentsBadge) {
      this.dom.opponentsBadge.textContent = t.opponentsBadge(this.opponentCount);
    }
    setTxt('label-setting-mm-opponents', t.settingOpponents);
    setTxt('opt-mm-opp-1', t.optOpp(1));
    setTxt('opt-mm-opp-2', t.optOpp(2));
    setTxt('opt-mm-opp-3', t.optOpp(3));

    if (this.dom.drawLabel) this.dom.drawLabel.textContent = t.drawPile;
    if (this.dom.discardLabel) this.dom.discardLabel.textContent = t.discardPile;
    if (this.dom.btnPass) this.dom.btnPass.textContent = t.btnPass;
    if (this.dom.btnMau) this.dom.btnMau.textContent = t.btnMau;
    if (this.dom.btnPlayAgain) this.dom.btnPlayAgain.textContent = t.btnPlayAgain;

    setTxt('mm-suit-modal-badge', t.suitPickerBadge);
    setTxt('mm-suit-modal-title', t.suitPickerTitle);
    setTxt('mm-suit-label-clubs', t.suitNames.clubs);
    setTxt('mm-suit-label-spades', t.suitNames.spades);
    setTxt('mm-suit-label-hearts', t.suitNames.hearts);
    setTxt('mm-suit-label-diamonds', t.suitNames.diamonds);
    setHtml('mm-legend-text', t.legendHtml);
  }

  buildSkatDeck() {
    const deck = [];
    // Classic 32-card Skat deck: 7, 8, 9, 10, B/J (11), D/Q (12), K (13), A (1 -> pip layout Ace!)
    const mmRanks = [
      { rank: 7, label: '7' },
      { rank: 8, label: '8' },
      { rank: 9, label: '9' },
      { rank: 10, label: '10' },
      { rank: 11, label: this.lang === 'de' ? 'B' : 'J' },
      { rank: 12, label: this.lang === 'de' ? 'D' : 'Q' },
      { rank: 13, label: 'K' },
      { rank: 1, label: 'A' }
    ];
    SUITS.forEach((suitObj) => {
      mmRanks.forEach((r) => {
        deck.push({
          id: `mm_${suitObj.name}_${r.rank}`,
          suit: suitObj.name,
          color: suitObj.color,
          rank: r.rank,
          value: r.rank,
          label: r.label,
          faceUp: true
        });
      });
    });
    return this.shuffle(deck);
  }

  shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  getSeatLayout() {
    if (this.opponentCount === 1) return ['top'];
    if (this.opponentCount === 2) return ['left', 'right'];
    return ['left', 'top', 'right'];
  }

  startNewGame() {
    this.clearTimers();
    this.bubbles = {};
    this.roundOver = false;
    this.awaitingSuitChoice = false;
    this.hasDrawnThisTurn = false;
    this.humanSaidMau = false;
    this.pendingDrawCount = 0;
    this.currentPlayerIdx = 0;

    if (this.dom.suitModal) this.dom.suitModal.classList.add('hidden');
    if (this.dom.winModal) this.dom.winModal.classList.add('hidden');

    this.deck = this.buildSkatDeck();
    this.discard = [];

    const seats = this.getSeatLayout();
    this.players = [
      { id: 'human', name: this.t.youName, isHuman: true, hand: [], seat: 'bottom', slotIndex: -1 }
    ];
    for (let i = 0; i < this.opponentCount; i++) {
      this.players.push({
        id: `ai-${i}`,
        name: this.t.oppNames[i % this.t.oppNames.length],
        isHuman: false,
        hand: [],
        seat: seats[i],
        slotIndex: i
      });
    }

    // Deal 5 cards to each player
    for (let c = 0; c < 5; c++) {
      for (let p = 0; p < this.players.length; p++) {
        this.players[p].hand.push(this.deck.pop());
      }
    }

    // Pick a non-action starter card (not 7, 8, or B/J)
    let starterIdx = this.deck.findIndex((c) => c.rank !== 7 && c.rank !== 8 && c.rank !== 11);
    if (starterIdx === -1) starterIdx = this.deck.length - 1;
    const starter = this.deck.splice(starterIdx, 1)[0];
    this.discard.push(starter);
    this.activeSuit = starter.suit;

    if (this.host && this.host.sound) {
      this.host.sound.playSweep();
    }
    this.render();
  }

  getTopDiscard() {
    return this.discard.length > 0 ? this.discard[this.discard.length - 1] : null;
  }

  canPlayCard(card) {
    const top = this.getTopDiscard();
    if (!top) return true;

    // Active 7 penalty: only another 7 may be stacked
    if (this.pendingDrawCount > 0) {
      return card.rank === 7;
    }

    // Classic rule: Jack (11) can be played on any non-Jack card (no Bube on Bube)
    if (card.rank === 11) {
      return top.rank !== 11;
    }

    return card.suit === this.activeSuit || card.rank === top.rank;
  }

  drawOneCard() {
    if (this.deck.length === 0) {
      if (this.discard.length <= 1) return null;
      const topCard = this.discard.pop();
      this.deck = this.shuffle(this.discard);
      this.discard = [topCard];
      if (this.host && this.host.sound) this.host.sound.playSweep();
      this.notify(this.t.toastReshuffle);
    }
    return this.deck.pop() || null;
  }

  drawMultipleCards(player, count) {
    const drawn = [];
    for (let i = 0; i < count; i++) {
      const c = this.drawOneCard();
      if (!c) break;
      player.hand.push(c);
      drawn.push(c);
    }
    if (drawn.length > 0 && this.host && this.host.sound) {
      this.host.sound.playFlip();
    }
    return drawn;
  }

  showBubble(playerId, text, duration = 2200) {
    this.bubbles[playerId] = text;
    clearTimeout(this.bubbleTimers[playerId]);
    this.bubbleTimers[playerId] = setTimeout(() => {
      delete this.bubbles[playerId];
      if (this.active) this.renderOpponents();
    }, duration);
  }

  notify(text) {
    if (this.host && typeof this.host.showToast === 'function') {
      this.host.showToast(text, 2400);
    }
  }

  advanceTurn(steps = 1) {
    this.hasDrawnThisTurn = false;
    this.humanSaidMau = false;
    this.currentPlayerIdx = (this.currentPlayerIdx + steps) % this.players.length;
    this.render();
    if (!this.roundOver && this.currentPlayerIdx !== 0) {
      this.scheduleAITurn();
    }
  }

  handleHumanMauCall() {
    if (this.roundOver || this.awaitingSuitChoice || this.currentPlayerIdx !== 0) return;
    const human = this.players[0];
    if (human.hand.length !== 2) return;
    this.humanSaidMau = true;
    if (this.host && this.host.sound) this.host.sound.playPlace();
    this.notify(this.t.toastMauReady);
    this.renderControls();
  }

  handleHumanDraw() {
    if (this.roundOver || this.awaitingSuitChoice || this.currentPlayerIdx !== 0) return;
    const human = this.players[0];

    if (this.pendingDrawCount > 0) {
      const count = this.pendingDrawCount;
      this.pendingDrawCount = 0;
      this.drawMultipleCards(human, count);
      this.notify(this.t.toastPlusDraw(human.name, count));
      this.advanceTurn(1);
      return;
    }

    if (this.hasDrawnThisTurn) return;

    const drawn = this.drawMultipleCards(human, 1);
    if (drawn.length === 0) {
      this.advanceTurn(1);
      return;
    }

    const drawnCard = drawn[0];
    this.hasDrawnThisTurn = true;
    if (this.canPlayCard(drawnCard)) {
      this.render();
    } else {
      this.render();
      this.aiTimer = setTimeout(() => {
        if (this.active && !this.roundOver && this.currentPlayerIdx === 0 && this.hasDrawnThisTurn) {
          this.advanceTurn(1);
        }
      }, 650);
    }
  }

  handleHumanPass() {
    if (this.roundOver || this.awaitingSuitChoice || this.currentPlayerIdx !== 0 || !this.hasDrawnThisTurn) return;
    if (this.aiTimer) {
      clearTimeout(this.aiTimer);
      this.aiTimer = null;
    }
    this.advanceTurn(1);
  }

  handleHumanPlayCard(cardIndex) {
    if (this.roundOver || this.awaitingSuitChoice || this.currentPlayerIdx !== 0) return;
    const human = this.players[0];
    const card = human.hand[cardIndex];
    if (!card) return;

    if (!this.canPlayCard(card)) {
      const top = this.getTopDiscard();
      if (this.pendingDrawCount > 0) {
        this.notify(this.t.toastMustCounterSeven(this.pendingDrawCount));
      } else if (card.rank === 11 && top && top.rank === 11) {
        this.notify(this.t.toastNoJackOnJack);
      } else {
        this.notify(this.t.toastInvalidCard);
      }
      return;
    }

    if (this.aiTimer) {
      clearTimeout(this.aiTimer);
      this.aiTimer = null;
    }

    const prevLen = human.hand.length;
    const forgotMau = prevLen === 2 && !this.humanSaidMau;
    human.hand.splice(cardIndex, 1);
    this.discard.push(card);
    this.activeSuit = card.suit;

    if (this.host && this.host.sound) this.host.sound.playPlace();

    if (forgotMau) {
      this.drawMultipleCards(human, 2);
      this.notify(this.t.toastForgotMau(human.name));
    }

    // Win check (including finishing with a Jack)
    if (human.hand.length === 0) {
      this.finishRound(human);
      return;
    }

    if (card.rank === 11) {
      this.awaitingSuitChoice = true;
      this.render();
      if (this.dom.suitModal) this.dom.suitModal.classList.remove('hidden');
      return;
    }

    this.applyCardEffectAndAdvance(human, card);
  }

  handleHumanSuitChoice(suit) {
    if (!this.awaitingSuitChoice || !['clubs', 'spades', 'hearts', 'diamonds'].includes(suit)) return;
    this.awaitingSuitChoice = false;
    this.activeSuit = suit;
    if (this.dom.suitModal) this.dom.suitModal.classList.add('hidden');
    if (this.host && this.host.sound) this.host.sound.playFoundation();
    const human = this.players[0];
    this.notify(this.t.toastWishSuit(human.name, this.t.suitNames[suit]));
    this.advanceTurn(1);
  }

  applyCardEffectAndAdvance(player, card) {
    if (card.rank === 7) {
      this.pendingDrawCount += 2;
      this.advanceTurn(1);
    } else if (card.rank === 8) {
      const skipped = this.players[(this.currentPlayerIdx + 1) % this.players.length];
      this.showBubble(skipped.id, this.t.toastSkipped(skipped.name));
      this.notify(this.t.toastSkipped(skipped.name));
      this.advanceTurn(2);
    } else {
      this.advanceTurn(1);
    }
  }

  scheduleAITurn() {
    if (this.aiTimer) clearTimeout(this.aiTimer);
    if (!this.active || this.roundOver || this.currentPlayerIdx === 0) return;
    this.aiTimer = setTimeout(() => this.executeAITurn(), 780 + Math.floor(Math.random() * 420));
  }

  chooseBestAICard(player, playable) {
    // Prefer shedding high non-action cards or stacking 7 when needed
    const scored = playable.map((card) => {
      let score = this.getCardPenaltyPoints(card);
      if (card.rank === 11) score -= 25; // save Jack for flexibility
      if (card.rank === 7 && this.pendingDrawCount === 0) score -= 4;
      if (card.rank === 8) score += 4;
      return { card, score };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored[0].card;
  }

  chooseBestAISuit(player) {
    const counts = { clubs: 0, spades: 0, hearts: 0, diamonds: 0 };
    player.hand.forEach((c) => {
      if (c.rank !== 11 && counts[c.suit] !== undefined) counts[c.suit]++;
    });
    const best = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
    return best ? best[0] : 'hearts';
  }

  executeAITurn() {
    this.aiTimer = null;
    if (!this.active || this.roundOver || this.currentPlayerIdx === 0) return;
    const player = this.players[this.currentPlayerIdx];
    const playable = player.hand.filter((c) => this.canPlayCard(c));

    if (playable.length === 0) {
      if (this.pendingDrawCount > 0) {
        const count = this.pendingDrawCount;
        this.pendingDrawCount = 0;
        this.drawMultipleCards(player, count);
        this.showBubble(player.id, `+${count}`);
        this.notify(this.t.toastPlusDraw(player.name, count));
        this.advanceTurn(1);
        return;
      }

      const drawn = this.drawMultipleCards(player, 1);
      if (drawn.length > 0 && this.canPlayCard(drawn[0])) {
        this.render();
        this.aiTimer = setTimeout(() => {
          if (this.active && !this.roundOver && this.currentPlayerIdx === this.players.indexOf(player)) {
            this.playAICard(player, drawn[0]);
          }
        }, 550);
        return;
      }
      this.advanceTurn(1);
      return;
    }

    const chosen = this.chooseBestAICard(player, playable);
    this.playAICard(player, chosen);
  }

  playAICard(player, card) {
    const idx = player.hand.indexOf(card);
    if (idx === -1) {
      this.advanceTurn(1);
      return;
    }

    const prevLen = player.hand.length;
    player.hand.splice(idx, 1);
    this.discard.push(card);
    this.activeSuit = card.suit;
    if (this.host && this.host.sound) this.host.sound.playPlace();

    if (prevLen === 2) {
      // ~10% chance AI forgets to call Mau!
      if (Math.random() < 0.10) {
        this.drawMultipleCards(player, 2);
        this.showBubble(player.id, 'Mau? +2!');
        this.notify(this.t.toastForgotMau(player.name));
      } else {
        this.showBubble(player.id, 'Mau!');
        this.notify(this.t.toastCalledMau(player.name));
      }
    }

    if (player.hand.length === 0) {
      this.finishRound(player);
      return;
    }

    if (card.rank === 11) {
      const suit = this.chooseBestAISuit(player);
      this.activeSuit = suit;
      this.showBubble(player.id, this.t.suitNames[suit]);
      this.notify(this.t.toastWishSuit(player.name, this.t.suitNames[suit]));
      this.advanceTurn(1);
      return;
    }

    this.applyCardEffectAndAdvance(player, card);
  }

  getCardPenaltyPoints(card) {
    if (card.rank === 1) return 11; // Ace
    if (card.rank === 11) return 20; // Jack / Bube
    if (card.rank === 12 || card.rank === 13 || card.rank === 10) return 10;
    return card.rank; // 7, 8, 9
  }

  getHandPenaltyPoints(player) {
    return player.hand.reduce((sum, c) => sum + this.getCardPenaltyPoints(c), 0);
  }

  finishRound(winner) {
    this.roundOver = true;
    this.clearTimers();

    this.roundsPlayed++;
    localStorage.setItem(MAUMAU_STORAGE_KEYS.ROUNDS, String(this.roundsPlayed));
    if (winner.isHuman) {
      this.winsCount++;
      localStorage.setItem(MAUMAU_STORAGE_KEYS.WINS, String(this.winsCount));
      if (this.host && this.host.sound) this.host.sound.playVictory();
      if (this.host && this.host.celebration) this.host.celebration.start();
    } else if (this.host && this.host.sound) {
      this.host.sound.playSweep();
    }

    this.render();

    const t = this.t;
    if (this.dom.winBadge) this.dom.winBadge.textContent = winner.isHuman ? t.winBadge : t.loseBadge;
    if (this.dom.winTitle) this.dom.winTitle.textContent = winner.isHuman ? t.winTitle : t.loseTitle(winner.name);
    if (this.dom.winDesc) this.dom.winDesc.textContent = winner.isHuman ? t.winDesc : t.loseDesc(winner.name);

    if (this.dom.winStandings) {
      const sorted = this.players.slice().sort((a, b) => this.getHandPenaltyPoints(a) - this.getHandPenaltyPoints(b));
      this.dom.winStandings.innerHTML = sorted.map((p) => {
        const pts = this.getHandPenaltyPoints(p);
        const status = p === winner ? t.standingWinner : `${t.standingCards(p.hand.length)} · ${t.standingPts(pts)}`;
        return `<div><strong>${escapeHtml(p.name)}:</strong> <span>${escapeHtml(status)}</span></div>`;
      }).join('');
    }

    if (this.dom.winModal) this.dom.winModal.classList.remove('hidden');
  }

  createCardElement(card, extraClass = '') {
    const el = document.createElement('div');
    el.className = `card suit-${card.suit} face-up ${card.color}${card.rank >= 11 ? ' card-court' : ''}${extraClass ? ' ' + extraClass : ''}`;
    const cornerSuitSVG = getClassicSuitSVG(card.suit, 'corner');
    const suitLabel = this.t.suitNames[card.suit] || card.suit;

    let centerHTML = '';
    if (card.rank >= 11) {
      const portraitSrc = getResolvedCourtPortraitSrc(card.suit, card.rank);
      centerHTML = `
        <div class="card-court-portrait">
          <img class="card-portrait-img" src="${portraitSrc}" alt="${card.label} ${suitLabel}" decoding="sync" loading="eager" fetchpriority="high" draggable="false">
        </div>
      `;
    } else {
      centerHTML = getPipsHTML(card.rank, card.suit);
    }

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
    if (this.dom.roundsVal) this.dom.roundsVal.textContent = String(this.roundsPlayed);
    if (this.dom.winsVal) this.dom.winsVal.textContent = String(this.winsCount);
    if (this.dom.cardsVal && this.players[0]) {
      this.dom.cardsVal.textContent = String(this.players[0].hand.length);
    }
  }

  renderOpponents() {
    const zones = {
      top: this.dom.oppTop,
      left: this.dom.oppLeft,
      right: this.dom.oppRight
    };
    Object.values(zones).forEach((z) => {
      if (z) {
        z.innerHTML = '';
        z.classList.remove('is-empty');
      }
    });

    const occupied = new Set();
    this.players.slice(1).forEach((p, idx) => {
      const playerGlobalIdx = idx + 1;
      const zone = zones[p.seat];
      if (!zone) return;
      occupied.add(p.seat);

      const isActive = !this.roundOver && this.currentPlayerIdx === playerGlobalIdx;
      const cardCount = p.hand.length;
      const maxVisible = Math.min(cardCount, 8);
      const isSide = p.seat === 'left' || p.seat === 'right';
      const step = isSide ? 11 : 14;

      const wrap = document.createElement('div');
      wrap.className = `mm-opp-card${isActive ? ' is-active-turn' : ''}`;

      const badge = document.createElement('div');
      badge.className = 'mm-opp-badge';
      badge.innerHTML = `<span class="mm-opp-name">${escapeHtml(p.name)}</span><span class="mm-opp-count">${cardCount}</span>`;
      wrap.appendChild(badge);

      const fan = document.createElement('div');
      fan.className = 'mm-opp-card-fan';
      const totalWidth = maxVisible > 0 ? (maxVisible - 1) * step : 0;
      for (let i = 0; i < maxVisible; i++) {
        const back = document.createElement('div');
        back.className = 'card face-down mm-opp-mini-card';
        back.style.left = `calc(50% + ${i * step - totalWidth / 2}px)`;
        back.style.zIndex = String(i + 1);
        fan.appendChild(back);
      }
      wrap.appendChild(fan);

      if (this.bubbles[p.id]) {
        const bubble = document.createElement('div');
        bubble.className = 'mm-speech-bubble';
        bubble.textContent = this.bubbles[p.id];
        wrap.appendChild(bubble);
      }

      zone.appendChild(wrap);
    });

    Object.entries(zones).forEach(([seat, z]) => {
      if (z && !occupied.has(seat)) {
        z.classList.add('is-empty');
      }
    });
  }

  renderCenter() {
    if (this.dom.drawCount) {
      this.dom.drawCount.textContent = String(this.deck.length);
    }
    if (this.dom.drawPile) {
      const canHumanDraw = !this.roundOver && !this.awaitingSuitChoice && this.currentPlayerIdx === 0 && (this.pendingDrawCount > 0 || !this.hasDrawnThisTurn);
      this.dom.drawPile.classList.toggle('is-active-draw', canHumanDraw);
      this.dom.drawPile.classList.toggle('is-penalty', canHumanDraw && this.pendingDrawCount > 0);
      this.dom.drawPile.disabled = !canHumanDraw;
    }

    if (this.dom.discardPile) {
      this.dom.discardPile.innerHTML = '';
      const top = this.getTopDiscard();
      if (top) {
        const cardEl = this.createCardElement(top, 'mm-pile-card');
        this.dom.discardPile.appendChild(cardEl);
      }
    }

    if (this.dom.activeSuitBadge) {
      const top = this.getTopDiscard();
      if (this.pendingDrawCount > 0) {
        this.dom.activeSuitBadge.className = 'mm-active-suit-badge is-penalty';
        this.dom.activeSuitBadge.textContent = this.t.penaltyBadge(this.pendingDrawCount);
      } else if (top && top.rank === 11 && this.activeSuit) {
        const isRed = this.activeSuit === 'hearts' || this.activeSuit === 'diamonds';
        this.dom.activeSuitBadge.className = `mm-active-suit-badge ${isRed ? 'is-red' : 'is-black'}`;
        this.dom.activeSuitBadge.innerHTML = `${getClassicSuitSVG(this.activeSuit, 'corner')} <span>${escapeHtml(this.t.activeSuitLabel(this.t.suitNames[this.activeSuit]))}</span>`;
      } else {
        this.dom.activeSuitBadge.className = 'mm-active-suit-badge hidden';
        this.dom.activeSuitBadge.textContent = '';
      }
    }

    if (this.dom.turnBanner && this.players.length > 0) {
      const cur = this.players[this.currentPlayerIdx];
      let msg = '';
      let isHumanTurn = false;
      if (cur && cur.isHuman && !this.roundOver) {
        isHumanTurn = true;
        if (this.pendingDrawCount > 0) {
          msg = this.t.yourTurnPenalty(this.pendingDrawCount);
        } else if (this.hasDrawnThisTurn) {
          msg = this.t.yourTurnDraw;
        } else {
          msg = this.t.yourTurn;
        }
      } else if (cur && !this.roundOver) {
        msg = this.t.oppTurn(cur.name);
      }
      this.dom.turnBanner.textContent = msg;
      this.dom.turnBanner.classList.toggle('is-your-turn', isHumanTurn);
    }
  }

  renderControls() {
    const human = this.players[0];
    if (!human) return;
    const isHumanTurn = !this.roundOver && !this.awaitingSuitChoice && this.currentPlayerIdx === 0;

    if (this.dom.btnDraw) {
      const showDraw = isHumanTurn && (this.pendingDrawCount > 0 || !this.hasDrawnThisTurn);
      this.dom.btnDraw.disabled = !showDraw;
      this.dom.btnDraw.textContent = this.pendingDrawCount > 0 ? this.t.btnDrawPenalty(this.pendingDrawCount) : this.t.btnDraw;
      this.dom.btnDraw.classList.toggle('btn-danger', isHumanTurn && this.pendingDrawCount > 0);
    }

    if (this.dom.btnPass) {
      const showPass = isHumanTurn && this.hasDrawnThisTurn && this.pendingDrawCount === 0;
      this.dom.btnPass.classList.toggle('hidden', !showPass);
    }

    if (this.dom.btnMau) {
      const canCallMau = isHumanTurn && human.hand.length === 2 && human.hand.some((c) => this.canPlayCard(c));
      this.dom.btnMau.classList.toggle('hidden', !canCallMau);
      this.dom.btnMau.classList.toggle('is-armed', this.humanSaidMau);
      this.dom.btnMau.textContent = this.humanSaidMau ? `✓ ${this.t.btnMau}` : this.t.btnMau;
    }
  }

  renderHand() {
    if (!this.dom.hand) return;
    this.dom.hand.innerHTML = '';
    const human = this.players[0];
    if (!human || human.hand.length === 0) return;

    const isHumanTurn = !this.roundOver && !this.awaitingSuitChoice && this.currentPlayerIdx === 0;
    const count = human.hand.length;
    const containerW = this.dom.hand.clientWidth || Math.min(window.innerWidth - 24, 960);
    const isMobile = window.innerWidth <= 600;
    const cardW = isMobile
      ? Math.max(58, Math.min(76, Math.round(containerW * 0.19)))
      : Math.max(82, Math.min(116, Math.round(containerW * 0.125)));

    const maxStep = Math.round(cardW * 0.72);
    const minStep = isMobile ? 22 : 28;
    const usableW = Math.max(cardW, containerW - 16);
    const step = count <= 1 ? 0 : Math.max(minStep, Math.min(maxStep, Math.floor((usableW - cardW) / (count - 1))));
    const totalSpan = count > 1 ? (count - 1) * step + cardW : cardW;
    const startLeft = Math.max(0, Math.round((containerW - totalSpan) / 2));

    human.hand.forEach((card, idx) => {
      const playable = isHumanTurn && this.canPlayCard(card);
      const stateClass = isHumanTurn ? (playable ? 'is-playable' : 'is-unplayable') : '';
      const el = this.createCardElement(card, `mm-hand-card ${stateClass}`.trim());
      el.style.width = `${cardW}px`;
      el.style.left = `${startLeft + idx * step}px`;
      el.style.zIndex = String(idx + 1);
      el.addEventListener('click', () => this.handleHumanPlayCard(idx));
      this.dom.hand.appendChild(el);
    });
  }
}

window.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('maumau-felt') && window.solitaireApp) {
    window.mauMauApp = new MauMauGame(window.solitaireApp);
    if (window.solitaireApp.activeGame === 'maumau') {
      window.solitaireApp.switchGame('maumau', false);
    }
  }
});
