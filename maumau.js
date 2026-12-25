/**
 * Classic German Mau Mau Engine (32-card Skat deck, 7-Ace, 1-3 chosen AI opponents)
 * Features:
 * - Alphabetical 10-person opponent roster with face thumbnails (no auto-assigned defaults)
 * - Guaranteed 1000ms display pause after every played card before the next player acts
 * - Visual play history: fanned recent cards on the discard pile + compact move-history strip
 * - Full 6-language localization (DE, EN, ES, RU, SV, IT)
 */

const MAUMAU_STORAGE_KEYS = {
  SELECTED_OPPONENTS: 'flakitaire_mm_selected_opponents',
  ROUNDS: 'flakitaire_mm_rounds',
  WINS: 'flakitaire_mm_wins',
  XTREME_ROUNDS: 'flakitaire_mmx_rounds',
  XTREME_WINS: 'flakitaire_mmx_wins',
  RULES: 'flakitaire_mm_rules'
};

const MAUMAU_DEFAULT_RULES = {
  skipCard: 'ace',
  noJackOnJack: true,
  noFinishOnAce: false,
  noFinishOnJack: false,
  nineReverses: false
};

const MAUMAU_POST_ACTION_DELAY_MS = 1000;
const MAUMAU_AI_THINK_DELAY_MS = 1000;
const MAX_HISTORY_ENTRIES = 12;
const VISIBLE_HISTORY_ENTRIES = 8;

// Strictly alphabetical opponent roster (10 people mapped to existing cards/*.webp portraits)
const MAUMAU_ROSTER = [
  { id: 'andre',  name: 'Andre',  suit: 'spades',   rank: 11 },
  { id: 'bjoern', name: 'Björn',  suit: 'diamonds', rank: 13 },
  { id: 'eike',   name: 'Eike',   suit: 'hearts',   rank: 11 },
  { id: 'frank',  name: 'Frank',  suit: 'clubs',    rank: 13 },
  { id: 'jessi',  name: 'Jessi',  suit: 'clubs',    rank: 12 },
  { id: 'justyn', name: 'Justyn', suit: 'clubs',    rank: 11 },
  { id: 'mia',    name: 'Mia',    suit: 'diamonds', rank: 12 },
  { id: 'nicole', name: 'Nicole', suit: 'spades',   rank: 12 },
  { id: 'roland', name: 'Roland', suit: 'spades',   rank: 13 },
  { id: 'timon',  name: 'Timon',  suit: 'diamonds', rank: 11 }
];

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
    btnChangeOpponents: 'Gegner ändern',
    btnSelectOpponents: '👥 Gegner wählen…',
    opponentsBadgeNone: '👥 Gegner wählen',
    opponentsBadge: (names) => `👥 ${names.join(', ')}`,
    settingOpponents: 'Gegner (Mau Mau):',
    setupBadge: 'MAU MAU',
    setupTitle: 'Gegner auswählen',
    setupSubtitle: (count) => `Wähle 1 bis 3 Gegner (${count}/3 gewählt)`,
    setupRandom: '🎲 Zufällig',
    setupStart: 'Spiel starten',
    setupMaxToast: 'Maximal 3 Gegner auswählbar.',
    setupMinToast: 'Bitte wähle mindestens 1 Gegner.',
    yourTurn: 'Du bist dran!',
    yourTurnDraw: 'Karte spielen oder Weiter',
    yourTurnPenalty: (n) => `7 legen oder +${n} ziehen!`,
    oppTurn: (name) => `${name} ist dran...`,
    youName: 'Du',
    suitPickerBadge: 'BUBE GESPIELT',
    suitPickerTitle: 'Farbe wählen',
    suitNames: { clubs: 'Kreuz', spades: 'Pik', hearts: 'Herz', diamonds: 'Karo' },
    activeSuitLabel: (suit) => `Gewünscht: ${suit}`,
    penaltyBadge: (n) => `+${n} Strafkarten aktiv`,
    legendHtml: (skipLbl, nineRev) => `🂡 <strong>Mau Mau (32 Karten):</strong> <strong>7</strong> = +2 ziehen &middot; <strong>${skipLbl}</strong> = Aussetzen &middot; <strong>B</strong> = Farbe wünschen${nineRev ? ' &middot; <strong>9</strong> = Richtungswechsel' : ''} &middot; Bei vorletzter Karte <strong>Mau!</strong> rufen`,
    pageTitleXtreme: 'Mau Mau Xtreme - Schnaps Edition',
    titleXtreme: 'Mau Mau Xtreme',
    switcherMauMauXtremeName: 'Mau Mau Xtreme',
    switcherMauMauXtremeDesc: 'Pokerblatt (52 Karten) · 2=+2, 7=+7',
    setupBadgeXtreme: 'MAU MAU XTREME',
    yourTurnPenaltyTwoOrSeven: (n) => `2/7 legen oder +${n} ziehen!`,
    toastMustCounterTwoOrSeven: (n) => `Lege eine 2 oder 7 – oder ziehe ${n} Karten!`,
    toastNoTwoOnSeven: (n) => `Auf eine 7 darf keine 2 gelegt werden! Lege eine 7 oder ziehe ${n} Karten.`,
    legendHtmlXtreme: (skipLbl, nineRev) => `🔥 <strong>Mau Mau Xtreme (52 Karten):</strong> <strong>2</strong> = +2 &middot; <strong>7</strong> = +7 (7 auf 2, nicht umgekehrt) &middot; <strong>${skipLbl}</strong> = Aussetzen &middot; <strong>B</strong> = Farbe wünschen${nineRev ? ' &middot; <strong>9</strong> = Richtungswechsel' : ''} &middot; Bei vorletzter Karte <strong>Mau!</strong> rufen`,
    rulesSectionTitle: 'Mau Mau Regeln',
    ruleSkipCard: 'Aussetzen-Karte:',
    ruleSkipAce: 'Ass (A)',
    ruleSkipEight: '8',
    ruleNoJackOnJack: 'Bube darf nicht auf Bube gelegt werden',
    ruleNoFinishAce: 'Letzte Karte darf kein Ass sein',
    ruleNoFinishJack: 'Letzte Karte darf kein Bube sein',
    ruleNineReverses: 'Richtungswechsel bei 9',
    toastNoFinishOnAce: 'Du darfst nicht mit einem Ass aufhören! Ziehe eine Karte.',
    toastNoFinishOnJack: 'Du darfst nicht mit einem Buben aufhören! Ziehe eine Karte.',
    toastReversed: 'Richtungswechsel!',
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
    standingWinner: 'Sieger!',
    historyPass: 'Pass',
    historyDrew: (n) => `+${n}`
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
    btnChangeOpponents: 'Change opponents',
    btnSelectOpponents: '👥 Select opponents…',
    opponentsBadgeNone: '👥 Choose opponents',
    opponentsBadge: (names) => `👥 ${names.join(', ')}`,
    settingOpponents: 'Opponents (Mau Mau):',
    setupBadge: 'MAU MAU',
    setupTitle: 'Choose opponents',
    setupSubtitle: (count) => `Pick 1 to 3 opponents (${count}/3 selected)`,
    setupRandom: '🎲 Random',
    setupStart: 'Start game',
    setupMaxToast: 'You can select up to 3 opponents.',
    setupMinToast: 'Please choose at least 1 opponent.',
    yourTurn: 'Your turn!',
    yourTurnDraw: 'Play drawn card or pass',
    yourTurnPenalty: (n) => `Play a 7 or draw +${n}!`,
    oppTurn: (name) => `${name}'s turn...`,
    youName: 'You',
    suitPickerBadge: 'JACK PLAYED',
    suitPickerTitle: 'Choose a suit',
    suitNames: { clubs: 'Clubs', spades: 'Spades', hearts: 'Hearts', diamonds: 'Diamonds' },
    activeSuitLabel: (suit) => `Suit: ${suit}`,
    penaltyBadge: (n) => `+${n} draw penalty active`,
    legendHtml: (skipLbl, nineRev) => `🂡 <strong>Mau Mau (32 cards):</strong> <strong>7</strong> = draw +2 &middot; <strong>${skipLbl}</strong> = skip &middot; <strong>J</strong> = choose suit${nineRev ? ' &middot; <strong>9</strong> = reverse' : ''} &middot; Call <strong>Mau!</strong> on last 2 cards`,
    pageTitleXtreme: 'Mau Mau Xtreme - Schnaps Edition',
    titleXtreme: 'Mau Mau Xtreme',
    switcherMauMauXtremeName: 'Mau Mau Xtreme',
    switcherMauMauXtremeDesc: 'Poker deck (52 cards) · 2=+2, 7=+7',
    setupBadgeXtreme: 'MAU MAU XTREME',
    yourTurnPenaltyTwoOrSeven: (n) => `Play 2/7 or draw +${n}!`,
    toastMustCounterTwoOrSeven: (n) => `Play a 2 or 7 – or draw ${n} cards!`,
    toastNoTwoOnSeven: (n) => `You cannot play a 2 on a 7! Play a 7 or draw ${n} cards.`,
    legendHtmlXtreme: (skipLbl, nineRev) => `🔥 <strong>Mau Mau Xtreme (52 cards):</strong> <strong>2</strong> = +2 &middot; <strong>7</strong> = +7 (7 on 2, not vice versa) &middot; <strong>${skipLbl}</strong> = skip &middot; <strong>J</strong> = choose suit${nineRev ? ' &middot; <strong>9</strong> = reverse' : ''} &middot; Call <strong>Mau!</strong> on last 2 cards`,
    rulesSectionTitle: 'Mau Mau Rules',
    ruleSkipCard: 'Skip card:',
    ruleSkipAce: 'Ace (A)',
    ruleSkipEight: '8',
    ruleNoJackOnJack: 'No Jack on Jack',
    ruleNoFinishAce: 'Cannot finish on an Ace',
    ruleNoFinishJack: 'Cannot finish on a Jack',
    ruleNineReverses: '9 reverses direction',
    toastNoFinishOnAce: 'You cannot finish on an Ace! Draw a card.',
    toastNoFinishOnJack: 'You cannot finish on a Jack! Draw a card.',
    toastReversed: 'Direction reversed!',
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
    standingWinner: 'Winner!',
    historyPass: 'Pass',
    historyDrew: (n) => `+${n}`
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
    btnChangeOpponents: 'Cambiar rivales',
    btnSelectOpponents: '👥 Elegir rivales…',
    opponentsBadgeNone: '👥 Elegir rivales',
    opponentsBadge: (names) => `👥 ${names.join(', ')}`,
    settingOpponents: 'Rivales (Mau Mau):',
    setupBadge: 'MAU MAU',
    setupTitle: 'Elegir rivales',
    setupSubtitle: (count) => `Elige de 1 a 3 rivales (${count}/3)`,
    setupRandom: '🎲 Aleatorio',
    setupStart: 'Empezar',
    setupMaxToast: 'Máximo 3 rivales.',
    setupMinToast: 'Elige al menos 1 rival.',
    yourTurn: '¡Tu turno!',
    yourTurnDraw: 'Juega o pasa',
    yourTurnPenalty: (n) => `¡Juega un 7 o roba +${n}!`,
    oppTurn: (name) => `Turno de ${name}...`,
    youName: 'Tú',
    suitPickerBadge: 'JOTA JUGADA',
    suitPickerTitle: 'Elige un palo',
    suitNames: { clubs: 'Tréboles', spades: 'Picas', hearts: 'Corazones', diamonds: 'Diamantes' },
    activeSuitLabel: (suit) => `Palo: ${suit}`,
    penaltyBadge: (n) => `+${n} penalización activa`,
    legendHtml: (skipLbl, nineRev) => `🂡 <strong>Mau Mau (32 cartas):</strong> <strong>7</strong> = +2 &middot; <strong>${skipLbl}</strong> = saltar &middot; <strong>J</strong> = elegir palo${nineRev ? ' &middot; <strong>9</strong> = cambio de sentido' : ''} &middot; Di <strong>¡Mau!</strong> con 2 cartas`,
    pageTitleXtreme: 'Mau Mau Xtreme - Schnaps Edition',
    titleXtreme: 'Mau Mau Xtreme',
    switcherMauMauXtremeName: 'Mau Mau Xtreme',
    switcherMauMauXtremeDesc: 'Baraja póker (52) · 2=+2, 7=+7',
    setupBadgeXtreme: 'MAU MAU XTREME',
    yourTurnPenaltyTwoOrSeven: (n) => `¡Pon 2/7 o roba +${n}!`,
    toastMustCounterTwoOrSeven: (n) => `¡Pon un 2 o un 7 – o roba ${n} cartas!`,
    toastNoTwoOnSeven: (n) => `¡No se puede poner un 2 sobre un 7! Pon un 7 o roba ${n}.`,
    legendHtmlXtreme: (skipLbl, nineRev) => `🔥 <strong>Mau Mau Xtreme (52 cartas):</strong> <strong>2</strong> = +2 &middot; <strong>7</strong> = +7 (7 sobre 2, no al revés) &middot; <strong>${skipLbl}</strong> = saltar &middot; <strong>J</strong> = elegir palo${nineRev ? ' &middot; <strong>9</strong> = cambio de sentido' : ''} &middot; Di <strong>¡Mau!</strong> con 2 cartas`,
    rulesSectionTitle: 'Reglas de Mau Mau',
    ruleSkipCard: 'Carta para saltar:',
    ruleSkipAce: 'As (A)',
    ruleSkipEight: '8',
    ruleNoJackOnJack: 'No J sobre J',
    ruleNoFinishAce: 'No terminar con un As',
    ruleNoFinishJack: 'No terminar con una J',
    ruleNineReverses: 'El 9 cambia el sentido',
    toastNoFinishOnAce: '¡No puedes terminar con un As! Roba una carta.',
    toastNoFinishOnJack: '¡No puedes terminar con una J! Roba una carta.',
    toastReversed: '¡Cambio de sentido!',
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
    standingWinner: '¡Ganador!',
    historyPass: 'Paso',
    historyDrew: (n) => `+${n}`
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
    btnChangeOpponents: 'Сменить соперников',
    btnSelectOpponents: '👥 Выбрать соперников…',
    opponentsBadgeNone: '👥 Соперники',
    opponentsBadge: (names) => `👥 ${names.join(', ')}`,
    settingOpponents: 'Соперники (Мау-Мау):',
    setupBadge: 'МАУ-МАУ',
    setupTitle: 'Выбор соперников',
    setupSubtitle: (count) => `Выберите от 1 до 3 (${count}/3)`,
    setupRandom: '🎲 Случайно',
    setupStart: 'Начать игру',
    setupMaxToast: 'Можно выбрать не более 3 соперников.',
    setupMinToast: 'Выберите хотя бы 1 соперника.',
    yourTurn: 'Ваш ход!',
    yourTurnDraw: 'Сыграйте карту или пас',
    yourTurnPenalty: (n) => `Сыграйте 7 или возьмите +${n}!`,
    oppTurn: (name) => `Ход: ${name}...`,
    youName: 'Вы',
    suitPickerBadge: 'ВАЛЕТ',
    suitPickerTitle: 'Выберите масть',
    suitNames: { clubs: 'Трефы', spades: 'Пики', hearts: 'Черви', diamonds: 'Бубны' },
    activeSuitLabel: (suit) => `Масть: ${suit}`,
    penaltyBadge: (n) => `Штраф: +${n}`,
    legendHtml: (skipLbl, nineRev) => `🂡 <strong>Мау-Мау (32 карты):</strong> <strong>7</strong> = +2 &middot; <strong>${skipLbl}</strong> = пропуск &middot; <strong>J</strong> = выбор масти${nineRev ? ' &middot; <strong>9</strong> = разворот' : ''} &middot; На предпоследней карте жми <strong>Мау!</strong>`,
    pageTitleXtreme: 'Mau Mau Xtreme - Schnaps Edition',
    titleXtreme: 'Mau Mau Xtreme',
    switcherMauMauXtremeName: 'Mau Mau Xtreme',
    switcherMauMauXtremeDesc: 'Покерная колода (52) · 2=+2, 7=+7',
    setupBadgeXtreme: 'MAU MAU XTREME',
    yourTurnPenaltyTwoOrSeven: (n) => `Положите 2/7 или возьмите +${n}!`,
    toastMustCounterTwoOrSeven: (n) => `Положите 2 или 7 – или возьмите ${n} карт!`,
    toastNoTwoOnSeven: (n) => `Нельзя положить 2 на 7! Положите 7 или возьмите ${n}.`,
    legendHtmlXtreme: (skipLbl, nineRev) => `🔥 <strong>Mau Mau Xtreme (52 карты):</strong> <strong>2</strong> = +2 &middot; <strong>7</strong> = +7 (7 на 2, но не наоборот) &middot; <strong>${skipLbl}</strong> = пропуск &middot; <strong>J</strong> = выбор масти${nineRev ? ' &middot; <strong>9</strong> = разворот' : ''} &middot; На предпоследней карте жми <strong>Мау!</strong>`,
    rulesSectionTitle: 'Правила Мау-Мау',
    ruleSkipCard: 'Карта пропуска:',
    ruleSkipAce: 'Туз (A)',
    ruleSkipEight: '8',
    ruleNoJackOnJack: 'Валет на валета запрещён',
    ruleNoFinishAce: 'Нельзя закончить тузом',
    ruleNoFinishJack: 'Нельзя закончить валетом',
    ruleNineReverses: '9 меняет направление',
    toastNoFinishOnAce: 'Нельзя закончить тузом! Возьмите карту.',
    toastNoFinishOnJack: 'Нельзя закончить валетом! Возьмите карту.',
    toastReversed: 'Смена направления!',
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
    standingWinner: 'Победитель!',
    historyPass: 'Пас',
    historyDrew: (n) => `+${n}`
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
    btnChangeOpponents: 'Byt motståndare',
    btnSelectOpponents: '👥 Välj motståndare…',
    opponentsBadgeNone: '👥 Välj motståndare',
    opponentsBadge: (names) => `👥 ${names.join(', ')}`,
    settingOpponents: 'Motståndare (Mau Mau):',
    setupBadge: 'MAU MAU',
    setupTitle: 'Välj motståndare',
    setupSubtitle: (count) => `Välj 1 till 3 motståndare (${count}/3)`,
    setupRandom: '🎲 Slumpa',
    setupStart: 'Starta spel',
    setupMaxToast: 'Högst 3 motståndare.',
    setupMinToast: 'Välj minst 1 motståndare.',
    yourTurn: 'Din tur!',
    yourTurnDraw: 'Spela eller passa',
    yourTurnPenalty: (n) => `Lägg en 7 eller dra +${n}!`,
    oppTurn: (name) => `${name}s tur...`,
    youName: 'Du',
    suitPickerBadge: 'KNEKT SPELAD',
    suitPickerTitle: 'Välj färg',
    suitNames: { clubs: 'Klöver', spades: 'Spader', hearts: 'Hjärter', diamonds: 'Ruter' },
    activeSuitLabel: (suit) => `Färg: ${suit}`,
    penaltyBadge: (n) => `+${n} straffkort`,
    legendHtml: (skipLbl, nineRev) => `🂡 <strong>Mau Mau (32 kort):</strong> <strong>7</strong> = +2 &middot; <strong>${skipLbl}</strong> = stå över &middot; <strong>J</strong> = välj färg${nineRev ? ' &middot; <strong>9</strong> = byt riktning' : ''} &middot; Ropa <strong>Mau!</strong> på näst sista kortet`,
    pageTitleXtreme: 'Mau Mau Xtreme - Schnaps Edition',
    titleXtreme: 'Mau Mau Xtreme',
    switcherMauMauXtremeName: 'Mau Mau Xtreme',
    switcherMauMauXtremeDesc: 'Pokerlek (52 kort) · 2=+2, 7=+7',
    setupBadgeXtreme: 'MAU MAU XTREME',
    yourTurnPenaltyTwoOrSeven: (n) => `Lägg 2/7 eller dra +${n}!`,
    toastMustCounterTwoOrSeven: (n) => `Lägg en 2 eller 7 – eller dra ${n} kort!`,
    toastNoTwoOnSeven: (n) => `Du får inte lägga 2 på 7! Lägg en 7 eller dra ${n}.`,
    legendHtmlXtreme: (skipLbl, nineRev) => `🔥 <strong>Mau Mau Xtreme (52 kort):</strong> <strong>2</strong> = +2 &middot; <strong>7</strong> = +7 (7 på 2, inte tvärtom) &middot; <strong>${skipLbl}</strong> = stå över &middot; <strong>J</strong> = välj färg${nineRev ? ' &middot; <strong>9</strong> = byt riktning' : ''} &middot; Ropa <strong>Mau!</strong> på näst sista kortet`,
    rulesSectionTitle: 'Mau Mau-regler',
    ruleSkipCard: 'Stå över-kort:',
    ruleSkipAce: 'Ess (A)',
    ruleSkipEight: '8',
    ruleNoJackOnJack: 'Ingen knekt på knekt',
    ruleNoFinishAce: 'Kan inte avsluta med ess',
    ruleNoFinishJack: 'Kan inte avsluta med knekt',
    ruleNineReverses: '9 byter riktning',
    toastNoFinishOnAce: 'Du får inte avsluta med ett ess! Dra ett kort.',
    toastNoFinishOnJack: 'Du får inte avsluta med en knekt! Dra ett kort.',
    toastReversed: 'Riktningsbyte!',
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
    standingWinner: 'Vinnare!',
    historyPass: 'Pass',
    historyDrew: (n) => `+${n}`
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
    btnChangeOpponents: 'Cambia avversari',
    btnSelectOpponents: '👥 Scegli avversari…',
    opponentsBadgeNone: '👥 Scegli avversari',
    opponentsBadge: (names) => `👥 ${names.join(', ')}`,
    settingOpponents: 'Avversari (Mau Mau):',
    setupBadge: 'MAU MAU',
    setupTitle: 'Scegli avversari',
    setupSubtitle: (count) => `Scegli da 1 a 3 avversari (${count}/3)`,
    setupRandom: '🎲 Casuale',
    setupStart: 'Inizia partita',
    setupMaxToast: 'Massimo 3 avversari.',
    setupMinToast: 'Scegli almeno 1 avversario.',
    yourTurn: 'Tocca a te!',
    yourTurnDraw: 'Gioca o passa',
    yourTurnPenalty: (n) => `Gioca un 7 o pesca +${n}!`,
    oppTurn: (name) => `Turno di ${name}...`,
    youName: 'Tu',
    suitPickerBadge: 'FANTE GIOCATO',
    suitPickerTitle: 'Scegli seme',
    suitNames: { clubs: 'Fiori', spades: 'Picche', hearts: 'Cuori', diamonds: 'Quadri' },
    activeSuitLabel: (suit) => `Seme: ${suit}`,
    penaltyBadge: (n) => `+${n} penalità attiva`,
    legendHtml: (skipLbl, nineRev) => `🂡 <strong>Mau Mau (32 carte):</strong> <strong>7</strong> = +2 &middot; <strong>${skipLbl}</strong> = salta &middot; <strong>J</strong> = cambia seme${nineRev ? ' &middot; <strong>9</strong> = cambio giro' : ''} &middot; Chiama <strong>Mau!</strong> con 2 carte`,
    pageTitleXtreme: 'Mau Mau Xtreme - Schnaps Edition',
    titleXtreme: 'Mau Mau Xtreme',
    switcherMauMauXtremeName: 'Mau Mau Xtreme',
    switcherMauMauXtremeDesc: 'Mazzo poker (52) · 2=+2, 7=+7',
    setupBadgeXtreme: 'MAU MAU XTREME',
    yourTurnPenaltyTwoOrSeven: (n) => `Gioca 2/7 o pesca +${n}!`,
    toastMustCounterTwoOrSeven: (n) => `Gioca un 2 o un 7 – o pesca ${n} carte!`,
    toastNoTwoOnSeven: (n) => `Non puoi mettere un 2 su un 7! Gioca un 7 o pesca ${n}.`,
    legendHtmlXtreme: (skipLbl, nineRev) => `🔥 <strong>Mau Mau Xtreme (52 carte):</strong> <strong>2</strong> = +2 &middot; <strong>7</strong> = +7 (7 su 2, non viceversa) &middot; <strong>${skipLbl}</strong> = salta &middot; <strong>J</strong> = cambia seme${nineRev ? ' &middot; <strong>9</strong> = cambio giro' : ''} &middot; Chiama <strong>Mau!</strong> con 2 carte`,
    rulesSectionTitle: 'Regole Mau Mau',
    ruleSkipCard: 'Carta salta turno:',
    ruleSkipAce: 'Asso (A)',
    ruleSkipEight: '8',
    ruleNoJackOnJack: 'Niente Fante su Fante',
    ruleNoFinishAce: 'Non si può chiudere con un Asso',
    ruleNoFinishJack: 'Non si può chiudere con un Fante',
    ruleNineReverses: 'Il 9 inverte il giro',
    toastNoFinishOnAce: 'Non puoi chiudere con un Asso! Pesca una carta.',
    toastNoFinishOnJack: 'Non puoi chiudere con un Fante! Pesca una carta.',
    toastReversed: 'Cambio di giro!',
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
    standingWinner: 'Vincitore!',
    historyPass: 'Passa',
    historyDrew: (n) => `+${n}`
  }
};

class MauMauGame {
  constructor(solitaireApp) {
    this.host = solitaireApp;
    this.lang = (solitaireApp && solitaireApp.lang) || 'de';
    this.active = false;
    this.variant = 'classic';

    this.selectedOpponentIds = this.loadSelectedOpponents();
    this.draftOpponentIds = this.selectedOpponentIds.slice();
    this.rules = this.loadRules();
    this.playDirection = 1;
    this.loadVariantStats();

    this.deck = [];
    this.discard = [];
    this.players = [];
    this.currentPlayerIdx = 0;
    this.activeSuit = null;
    this.pendingDrawCount = 0;
    this.humanSaidMau = false;
    this.awaitingSuitChoice = false;
    this.turnTransitioning = false;
    this.animateTopDiscard = false;
    this.pendingPlayFlight = null;
    this.pendingDrawFlight = null;
    this.activeFlightCleanups = new Set();
    this.suitModalTimer = null;
    this.moveHistory = [];
    this.roundOver = false;
    this.aiTimer = null;
    this.turnTimer = null;
    this.resizeTimer = null;
    this.cardDims = null;
    this.bubbleTimers = {};
    this.bubbles = {};

    this.initDOM();
    this.initEvents();
    this.syncRuleInputs();
    this.populateSuitPickerIcons();
    this.renderRosterGrid();
    this.updateUIText();
  }

  loadRules() {
    try {
      const raw = localStorage.getItem(MAUMAU_STORAGE_KEYS.RULES);
      if (!raw) return { ...MAUMAU_DEFAULT_RULES };
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return { ...MAUMAU_DEFAULT_RULES };
      return {
        skipCard: parsed.skipCard === '8' ? '8' : 'ace',
        noJackOnJack: typeof parsed.noJackOnJack === 'boolean' ? parsed.noJackOnJack : MAUMAU_DEFAULT_RULES.noJackOnJack,
        noFinishOnAce: typeof parsed.noFinishOnAce === 'boolean' ? parsed.noFinishOnAce : MAUMAU_DEFAULT_RULES.noFinishOnAce,
        noFinishOnJack: typeof parsed.noFinishOnJack === 'boolean' ? parsed.noFinishOnJack : MAUMAU_DEFAULT_RULES.noFinishOnJack,
        nineReverses: typeof parsed.nineReverses === 'boolean' ? parsed.nineReverses : MAUMAU_DEFAULT_RULES.nineReverses
      };
    } catch (e) {
      return { ...MAUMAU_DEFAULT_RULES };
    }
  }

  saveRules() {
    try {
      localStorage.setItem(MAUMAU_STORAGE_KEYS.RULES, JSON.stringify(this.rules));
    } catch (e) {
      // Ignore storage quota / privacy mode errors
    }
  }

  getSkipRank() {
    return this.rules.skipCard === '8' ? 8 : 1;
  }

  getNextPlayerIdx(steps = 1) {
    const len = this.players.length;
    if (len === 0) return 0;
    return ((this.currentPlayerIdx + steps * this.playDirection) % len + len) % len;
  }

  syncRuleInputs() {
    if (this.dom.selectSkipCard) this.dom.selectSkipCard.value = this.rules.skipCard;
    if (this.dom.toggleNoJackOnJack) this.dom.toggleNoJackOnJack.checked = this.rules.noJackOnJack;
    if (this.dom.toggleNoFinishAce) this.dom.toggleNoFinishAce.checked = this.rules.noFinishOnAce;
    if (this.dom.toggleNoFinishJack) this.dom.toggleNoFinishJack.checked = this.rules.noFinishOnJack;
    if (this.dom.toggleNineReverses) this.dom.toggleNineReverses.checked = this.rules.nineReverses;
  }

  isXtreme() {
    return this.variant === 'xtreme';
  }

  getStatStorageKeys() {
    return this.isXtreme()
      ? { rounds: MAUMAU_STORAGE_KEYS.XTREME_ROUNDS, wins: MAUMAU_STORAGE_KEYS.XTREME_WINS }
      : { rounds: MAUMAU_STORAGE_KEYS.ROUNDS, wins: MAUMAU_STORAGE_KEYS.WINS };
  }

  loadVariantStats() {
    const keys = this.getStatStorageKeys();
    this.roundsPlayed = parseInt(localStorage.getItem(keys.rounds) || '0', 10) || 0;
    this.winsCount = parseInt(localStorage.getItem(keys.wins) || '0', 10) || 0;
  }

  updateLegend() {
    const el = document.getElementById('mm-legend-text');
    if (el) {
      const skipLbl = this.rules.skipCard === '8' ? '8' : 'A';
      el.innerHTML = this.isXtreme()
        ? this.t.legendHtmlXtreme(skipLbl, this.rules.nineReverses)
        : this.t.legendHtml(skipLbl, this.rules.nineReverses);
    }
  }

  get t() {
    return MAUMAU_I18N[this.lang] || MAUMAU_I18N.de;
  }

  loadSelectedOpponents() {
    try {
      const raw = localStorage.getItem(MAUMAU_STORAGE_KEYS.SELECTED_OPPONENTS);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      const validIds = new Set(MAUMAU_ROSTER.map((r) => r.id));
      return parsed.filter((id, idx) => validIds.has(id) && parsed.indexOf(id) === idx).slice(0, 3);
    } catch (e) {
      return [];
    }
  }

  getRosterMember(id) {
    return MAUMAU_ROSTER.find((r) => r.id === id) || null;
  }

  getAvatarSrc(rosterMember) {
    if (!rosterMember) return '';
    return getResolvedCourtPortraitSrc(rosterMember.suit, rosterMember.rank);
  }

  getSelectedNames() {
    return this.selectedOpponentIds
      .map((id) => this.getRosterMember(id))
      .filter(Boolean)
      .map((r) => r.name);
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
      historyStrip: document.getElementById('mm-history-strip'),
      btnDraw: document.getElementById('btn-mm-draw'),
      btnMau: document.getElementById('btn-mm-mau'),
      hand: document.getElementById('mm-player-hand'),
      roundsVal: document.getElementById('mm-rounds-val'),
      winsVal: document.getElementById('mm-wins-val'),
      cardsVal: document.getElementById('mm-cards-val'),
      btnOpponents: document.getElementById('btn-mm-opponents'),
      btnSettingsOpponents: document.getElementById('btn-settings-mm-opponents'),
      btnChangeOpponents: document.getElementById('btn-mm-change-opponents'),
      setupModal: document.getElementById('mm-setup-modal'),
      setupSubtitle: document.getElementById('mm-setup-subtitle'),
      setupCloseX: document.getElementById('btn-mm-setup-x'),
      rosterGrid: document.getElementById('mm-roster-grid'),
      btnSetupRandom: document.getElementById('btn-mm-setup-random'),
      btnSetupStart: document.getElementById('btn-mm-setup-start'),
      suitModal: document.getElementById('mm-suit-modal'),
      winModal: document.getElementById('mm-win-modal'),
      winBadge: document.getElementById('mm-win-badge'),
      winTitle: document.getElementById('mm-win-title'),
      winDesc: document.getElementById('mm-win-desc'),
      winStandings: document.getElementById('mm-win-standings'),
      btnPlayAgain: document.getElementById('btn-mm-play-again'),
      selectSkipCard: document.getElementById('select-mm-skip-card'),
      toggleNoJackOnJack: document.getElementById('toggle-mm-no-jack-on-jack'),
      toggleNoFinishAce: document.getElementById('toggle-mm-no-finish-ace'),
      toggleNoFinishJack: document.getElementById('toggle-mm-no-finish-jack'),
      toggleNineReverses: document.getElementById('toggle-mm-nine-reverses')
    };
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
    if (this.dom.btnMau) {
      this.dom.btnMau.addEventListener('click', () => this.handleHumanMauCall());
    }
    if (this.dom.btnPlayAgain) {
      this.dom.btnPlayAgain.addEventListener('click', () => this.startNewGame());
    }
    window.addEventListener('resize', () => {
      if (!this.active || this.players.length === 0) return;
      if (this.resizeTimer) clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => {
        this.resizeTimer = null;
        if (this.active && this.players.length > 0) this.render();
      }, 80);
    });
    const onRuleChange = (updater) => {
      updater();
      this.saveRules();
      this.updateLegend();
      if (this.active && this.players.length > 0) {
        this.render();
      }
    };
    if (this.dom.selectSkipCard) {
      this.dom.selectSkipCard.addEventListener('change', (e) => {
        onRuleChange(() => {
          this.rules.skipCard = e.target.value === '8' ? '8' : 'ace';
        });
      });
    }
    if (this.dom.toggleNoJackOnJack) {
      this.dom.toggleNoJackOnJack.addEventListener('change', (e) => {
        onRuleChange(() => {
          this.rules.noJackOnJack = Boolean(e.target.checked);
        });
      });
    }
    if (this.dom.toggleNoFinishAce) {
      this.dom.toggleNoFinishAce.addEventListener('change', (e) => {
        onRuleChange(() => {
          this.rules.noFinishOnAce = Boolean(e.target.checked);
        });
      });
    }
    if (this.dom.toggleNoFinishJack) {
      this.dom.toggleNoFinishJack.addEventListener('change', (e) => {
        onRuleChange(() => {
          this.rules.noFinishOnJack = Boolean(e.target.checked);
        });
      });
    }
    if (this.dom.toggleNineReverses) {
      this.dom.toggleNineReverses.addEventListener('change', (e) => {
        onRuleChange(() => {
          this.rules.nineReverses = Boolean(e.target.checked);
        });
      });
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
        if (this.dom.winModal) this.dom.winModal.classList.add('hidden');
        this.openSetupModal();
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
        const shuffled = this.shuffle(MAUMAU_ROSTER).slice(0, 3);
        this.draftOpponentIds = shuffled.map((r) => r.id);
        this.renderRosterGrid();
      });
    }
    if (this.dom.btnSetupStart) {
      this.dom.btnSetupStart.addEventListener('click', () => this.confirmOpponentSelection());
    }
    document.querySelectorAll('.mm-suit-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const suit = btn.getAttribute('data-suit');
        this.handleHumanSuitChoice(suit);
      });
    });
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
    if (this.dom.setupModal) {
      this.dom.setupModal.classList.add('hidden');
    }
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
    if (this.draftOpponentIds.length === 0) {
      this.notify(this.t.setupMinToast);
      return;
    }
    this.selectedOpponentIds = this.draftOpponentIds.slice(0, 3);
    localStorage.setItem(MAUMAU_STORAGE_KEYS.SELECTED_OPPONENTS, JSON.stringify(this.selectedOpponentIds));
    this.closeSetupModal();
    this.updateUIText();
    this.startNewGame();
  }

  renderRosterGrid() {
    if (!this.dom.rosterGrid) return;
    this.dom.rosterGrid.innerHTML = '';

    MAUMAU_ROSTER.forEach((member) => {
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
      this.dom.btnSetupStart.disabled = this.draftOpponentIds.length === 0;
    }
  }

  activate(variant = 'classic') {
    const nextVariant = variant === 'xtreme' ? 'xtreme' : 'classic';
    const variantChanged = this.variant !== nextVariant;
    this.variant = nextVariant;
    this.active = true;
    this.loadVariantStats();
    this.updateUIText();
    if (this.selectedOpponentIds.length === 0) {
      this.renderStats();
      this.openSetupModal();
      return;
    }
    if (variantChanged || this.players.length === 0) {
      this.startNewGame();
    } else {
      this.render();
      if (!this.roundOver && !this.turnTransitioning && this.currentPlayerIdx !== 0) {
        this.scheduleAITurn();
      }
    }
  }

  deactivate() {
    this.active = false;
    this.clearTimers();
    this.turnTransitioning = false;
    if (this.dom.setupModal) this.dom.setupModal.classList.add('hidden');
    if (this.dom.suitModal) this.dom.suitModal.classList.add('hidden');
    if (this.dom.winModal) this.dom.winModal.classList.add('hidden');
  }

  clearTimers() {
    if (this.aiTimer) {
      clearTimeout(this.aiTimer);
      this.aiTimer = null;
    }
    if (this.turnTimer) {
      clearTimeout(this.turnTimer);
      this.turnTimer = null;
    }
    if (this.suitModalTimer) {
      clearTimeout(this.suitModalTimer);
      this.suitModalTimer = null;
    }
    if (this.resizeTimer) {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = null;
    }
    this.cancelActiveFlights();
    Object.values(this.bubbleTimers).forEach((id) => clearTimeout(id));
    this.bubbleTimers = {};
  }

  cancelActiveFlights() {
    if (!this.activeFlightCleanups || this.activeFlightCleanups.size === 0) return;
    const cleanups = Array.from(this.activeFlightCleanups);
    this.activeFlightCleanups.clear();
    cleanups.forEach((fn) => {
      try { fn(); } catch (_) {}
    });
  }

  getPlaySourceRect(player, cardIndex = -1) {
    if (player && player.isHuman) {
      const el = (cardIndex >= 0 && this.dom.hand && this.dom.hand.children[cardIndex]) || this.dom.hand;
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.height > 0 ? r : null;
    }
    const zones = {
      top: this.dom.oppTop,
      left: this.dom.oppLeft,
      right: this.dom.oppRight
    };
    const zone = player ? zones[player.seat] : null;
    if (!zone) return null;
    const cards = zone.querySelectorAll('.mm-opp-mini-card');
    const el = cards.length > 0
      ? cards[Math.floor(cards.length / 2)]
      : (zone.querySelector('.mm-opp-card-fan') || zone.querySelector('.mm-opp-card') || zone);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  }

  launchCardFlightAnimation(flight, topCardEl, fallbackLand = false) {
    const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const toRect = topCardEl.getBoundingClientRect();
    if (prefersReducedMotion || toRect.width <= 0 || toRect.height <= 0) {
      if (fallbackLand) topCardEl.classList.add('mm-just-played');
      return;
    }

    topCardEl.style.visibility = 'hidden';

    const flyEl = this.createCardElement(flight.card, 'mm-flying-card');
    flyEl.style.left = `${toRect.left}px`;
    flyEl.style.top = `${toRect.top}px`;
    flyEl.style.width = `${toRect.width}px`;
    flyEl.style.height = `${toRect.height}px`;

    const fromCx = flight.fromRect.left + flight.fromRect.width / 2;
    const fromCy = flight.fromRect.top + flight.fromRect.height / 2;
    const toCx = toRect.left + toRect.width / 2;
    const toCy = toRect.top + toRect.height / 2;
    const dx = fromCx - toCx;
    const dy = fromCy - toCy;
    const startRot = flight.seat === 'human' ? -4 : this.getSeatCardRotation(flight.seat);

    flyEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(1) rotate(${startRot}deg)`;
    document.body.appendChild(flyEl);

    // Force synchronous reflow so the browser starts from the source stack position
    void flyEl.offsetWidth;

    let cleaned = false;
    let safetyTimer = null;
    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      if (flyEl.parentNode) flyEl.parentNode.removeChild(flyEl);
      topCardEl.style.visibility = '';
      if (this.activeFlightCleanups) {
        this.activeFlightCleanups.delete(cleanup);
      }
    };

    if (this.activeFlightCleanups) this.activeFlightCleanups.add(cleanup);
    flyEl.addEventListener('transitionend', (e) => {
      if (e.propertyName === 'transform') cleanup();
    });
    safetyTimer = setTimeout(cleanup, 400);

    flyEl.classList.add('is-in-flight');
    flyEl.style.transform = 'translate3d(0, 0, 0) scale(1) rotate(0deg)';
  }

  getDrawSourceRect() {
    if (!this.dom.drawPile) return null;
    const r = this.dom.drawPile.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? r : null;
  }

  launchSingleDrawFlight(fromRect, toRect, targetEl, seat, delayMs = 0) {
    if (targetEl) targetEl.style.visibility = 'hidden';

    let cleaned = false;
    let delayTimer = null;
    let safetyTimer = null;
    let flyEl = null;

    const cleanup = () => {
      if (cleaned) return;
      cleaned = true;
      if (delayTimer) {
        clearTimeout(delayTimer);
        delayTimer = null;
      }
      if (safetyTimer) {
        clearTimeout(safetyTimer);
        safetyTimer = null;
      }
      if (flyEl && flyEl.parentNode) flyEl.parentNode.removeChild(flyEl);
      if (targetEl) targetEl.style.visibility = '';
      if (this.activeFlightCleanups) {
        this.activeFlightCleanups.delete(cleanup);
      }
    };

    if (this.activeFlightCleanups) this.activeFlightCleanups.add(cleanup);

    const startFlight = () => {
      delayTimer = null;
      if (cleaned) return;

      const { cardW, cardH } = this.cardDims || this.getCardDimensions();
      const fromCx = fromRect.left + fromRect.width / 2;
      const fromCy = fromRect.top + fromRect.height / 2;
      const toCx = toRect.left + toRect.width / 2;
      const toCy = toRect.top + toRect.height / 2;
      const dx = fromCx - toCx;
      const dy = fromCy - toCy;
      const endRot = seat === 'human' ? 0 : this.getSeatCardRotation(seat);

      flyEl = document.createElement('div');
      flyEl.className = 'card face-down mm-flying-card mm-flying-draw-card';
      flyEl.style.left = `${toCx - cardW / 2}px`;
      flyEl.style.top = `${toCy - cardH / 2}px`;
      flyEl.style.width = `${cardW}px`;
      flyEl.style.height = `${cardH}px`;

      flyEl.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) scale(1) rotate(0deg)`;
      document.body.appendChild(flyEl);

      // Force synchronous reflow so the card starts cleanly at the draw pile
      void flyEl.offsetWidth;

      flyEl.addEventListener('transitionend', (e) => {
        if (e.propertyName === 'transform') cleanup();
      });
      safetyTimer = setTimeout(cleanup, 400);

      flyEl.classList.add('is-in-flight');
      flyEl.style.transform = `translate3d(0, 0, 0) scale(1) rotate(${endRot}deg)`;
    };

    if (delayMs > 0) {
      delayTimer = setTimeout(startFlight, delayMs);
    } else {
      startFlight();
    }
  }

  flushPendingDrawFlights() {
    const drawFlight = this.pendingDrawFlight;
    this.pendingDrawFlight = null;
    if (!drawFlight || !drawFlight.fromRect || drawFlight.drawnCount <= 0) return;
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const count = drawFlight.drawnCount;
    const staggerMs = count <= 1 ? 0 : Math.min(90, Math.floor(360 / (count - 1)));

    if (drawFlight.player && drawFlight.player.isHuman) {
      const handEls = this.dom.hand ? Array.from(this.dom.hand.children) : [];
      const targets = handEls.slice(-count);
      targets.forEach((el, i) => {
        const toRect = el.getBoundingClientRect();
        if (toRect.width > 0 && toRect.height > 0) {
          this.launchSingleDrawFlight(drawFlight.fromRect, toRect, el, 'human', i * staggerMs);
        }
      });
      return;
    }

    const zones = {
      top: this.dom.oppTop,
      left: this.dom.oppLeft,
      right: this.dom.oppRight
    };
    const zone = drawFlight.player ? zones[drawFlight.player.seat] : null;
    if (!zone) return;

    const miniCards = Array.from(zone.querySelectorAll('.mm-opp-mini-card'));
    const fallbackEl = zone.querySelector('.mm-opp-card-fan') || zone.querySelector('.mm-opp-card') || zone;
    const newVisible = Math.max(0, Math.min(8, drawFlight.prevHandCount + count) - Math.min(8, drawFlight.prevHandCount));
    const hiddenTargets = newVisible > 0 ? miniCards.slice(-newVisible) : [];

    for (let i = 0; i < count; i++) {
      const targetEl = i >= count - hiddenTargets.length
        ? (hiddenTargets[i - (count - hiddenTargets.length)] || null)
        : null;
      const rectSource = targetEl || miniCards[miniCards.length - 1] || fallbackEl;
      const toRect = rectSource ? rectSource.getBoundingClientRect() : null;
      if (toRect && toRect.width > 0 && toRect.height > 0) {
        this.launchSingleDrawFlight(drawFlight.fromRect, toRect, targetEl, drawFlight.player.seat, i * staggerMs);
      }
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
      if (p.isHuman) p.name = this.t.youName;
    });
    this.renderRosterGrid();
    this.updateUIText();
    if (this.active && this.players.length > 0) {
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
    setTxt('switcher-name-maumau-xtreme', t.switcherMauMauXtremeName);
    setTxt('switcher-desc-maumau-xtreme', t.switcherMauMauXtremeDesc);
    const switcherBtn = document.getElementById('btn-game-switcher');
    if (switcherBtn) switcherBtn.title = t.switcherTitle;

    if (this.active) {
      setTxt('title-main', this.isXtreme() ? t.titleXtreme : t.title);
      document.title = this.isXtreme() ? t.pageTitleXtreme : t.pageTitle;
    }

    setTxt('label-mm-rounds', t.statRounds);
    setTxt('label-mm-wins', t.statWins);
    setTxt('label-mm-cards', t.statCards);

    const names = this.getSelectedNames();
    if (this.dom.btnOpponents) {
      this.dom.btnOpponents.textContent = names.length > 0 ? t.opponentsBadge(names) : t.opponentsBadgeNone;
    }
    setTxt('label-setting-mm-opponents', t.settingOpponents);
    if (this.dom.btnSettingsOpponents) {
      this.dom.btnSettingsOpponents.textContent = t.btnSelectOpponents;
    }
    if (this.dom.btnChangeOpponents) {
      this.dom.btnChangeOpponents.textContent = t.btnChangeOpponents;
    }

    setTxt('mm-setup-badge', this.isXtreme() ? t.setupBadgeXtreme : t.setupBadge);
    setTxt('mm-setup-title', t.setupTitle);
    if (this.dom.setupSubtitle) {
      this.dom.setupSubtitle.textContent = t.setupSubtitle(this.draftOpponentIds.length);
    }
    if (this.dom.btnSetupRandom) this.dom.btnSetupRandom.textContent = t.setupRandom;
    if (this.dom.btnSetupStart) this.dom.btnSetupStart.textContent = t.setupStart;

    if (this.dom.drawLabel) this.dom.drawLabel.textContent = t.drawPile;
    if (this.dom.discardLabel) this.dom.discardLabel.textContent = t.discardPile;
    if (this.dom.btnMau) this.dom.btnMau.textContent = t.btnMau;
    if (this.dom.btnPlayAgain) this.dom.btnPlayAgain.textContent = t.btnPlayAgain;

    setTxt('mm-suit-modal-badge', t.suitPickerBadge);
    setTxt('mm-suit-modal-title', t.suitPickerTitle);
    setTxt('mm-suit-label-clubs', t.suitNames.clubs);
    setTxt('mm-suit-label-spades', t.suitNames.spades);
    setTxt('mm-suit-label-hearts', t.suitNames.hearts);
    setTxt('mm-suit-label-diamonds', t.suitNames.diamonds);
    setTxt('section-mm-rules-title', t.rulesSectionTitle);
    setTxt('label-mm-skip-card', t.ruleSkipCard);
    setTxt('opt-mm-skip-ace', t.ruleSkipAce);
    setTxt('opt-mm-skip-8', t.ruleSkipEight);
    setTxt('label-mm-no-jack-on-jack', t.ruleNoJackOnJack);
    setTxt('label-mm-no-finish-ace', t.ruleNoFinishAce);
    setTxt('label-mm-no-finish-jack', t.ruleNoFinishJack);
    setTxt('label-mm-nine-reverses', t.ruleNineReverses);
    this.updateLegend();
  }

  buildDeck() {
    const deck = [];
    const lowRanks = this.isXtreme()
      ? [
          { rank: 2, label: '2' },
          { rank: 3, label: '3' },
          { rank: 4, label: '4' },
          { rank: 5, label: '5' },
          { rank: 6, label: '6' }
        ]
      : [];
    const mmRanks = [
      ...lowRanks,
      { rank: 7, label: '7' },
      { rank: 8, label: '8' },
      { rank: 9, label: '9' },
      { rank: 10, label: '10' },
      { rank: 11, label: this.lang === 'de' ? 'B' : 'J' },
      { rank: 12, label: this.lang === 'de' ? 'D' : 'Q' },
      { rank: 13, label: 'K' },
      { rank: 1, label: 'A' }
    ];
    const prefix = this.isXtreme() ? 'mmx' : 'mm';
    SUITS.forEach((suitObj) => {
      mmRanks.forEach((r) => {
        deck.push({
          id: `${prefix}_${suitObj.name}_${r.rank}`,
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

  getSeatLayout(count) {
    if (count === 1) return ['top'];
    if (count === 2) return ['left', 'right'];
    return ['left', 'top', 'right'];
  }

  startNewGame() {
    if (this.selectedOpponentIds.length === 0) {
      this.openSetupModal();
      return;
    }

    this.clearTimers();
    this.bubbles = {};
    this.moveHistory = [];
    this.animateTopDiscard = false;
    this.pendingPlayFlight = null;
    this.pendingDrawFlight = null;
    this.roundOver = false;
    this.awaitingSuitChoice = false;
    this.turnTransitioning = false;
    this.humanSaidMau = false;
    this.pendingDrawCount = 0;
    this.playDirection = 1;
    this.currentPlayerIdx = 0;

    if (this.dom.suitModal) this.dom.suitModal.classList.add('hidden');
    if (this.dom.winModal) this.dom.winModal.classList.add('hidden');

    this.deck = this.buildDeck();
    this.discard = [];

    const selectedMembers = this.selectedOpponentIds.map((id) => this.getRosterMember(id)).filter(Boolean);
    const seats = this.getSeatLayout(selectedMembers.length);

    this.players = [
      { id: 'human', name: this.t.youName, isHuman: true, hand: [], seat: 'bottom', roster: null }
    ];
    selectedMembers.forEach((member, i) => {
      this.players.push({
        id: `ai-${member.id}`,
        name: member.name,
        isHuman: false,
        hand: [],
        seat: seats[i],
        roster: member
      });
    });

    for (let c = 0; c < 5; c++) {
      for (let p = 0; p < this.players.length; p++) {
        this.players[p].hand.push(this.deck.pop());
      }
    }

    const skipRank = this.getSkipRank();
    let starterIdx = this.deck.findIndex((c) =>
      c.rank !== 7 &&
      (!this.isXtreme() || c.rank !== 2) &&
      c.rank !== skipRank &&
      c.rank !== 11 &&
      (!this.rules.nineReverses || c.rank !== 9)
    );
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

  canPlayCard(card, player = null) {
    const top = this.getTopDiscard();
    if (!top) return true;
    const actor = player || this.players[this.currentPlayerIdx] || null;
    if (actor && actor.hand.length === 1) {
      if (this.rules.noFinishOnAce && card.rank === 1) return false;
      if (this.rules.noFinishOnJack && card.rank === 11) return false;
    }
    if (this.pendingDrawCount > 0) {
      if (this.isXtreme()) {
        return top.rank === 2 ? (card.rank === 2 || card.rank === 7) : card.rank === 7;
      }
      return card.rank === 7;
    }
    if (card.rank === 11) {
      return this.rules.noJackOnJack ? top.rank !== 11 : true;
    }
    return card.suit === this.activeSuit || card.rank === top.rank;
  }

  addHistoryEntry(entry) {
    this.moveHistory.unshift(entry);
    if (this.moveHistory.length > MAX_HISTORY_ENTRIES) {
      this.moveHistory.length = MAX_HISTORY_ENTRIES;
    }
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
    const prevHandCount = player.hand.length;
    const fromRect = this.getDrawSourceRect();
    const drawn = [];
    for (let i = 0; i < count; i++) {
      const c = this.drawOneCard();
      if (!c) break;
      player.hand.push(c);
      drawn.push(c);
    }
    if (drawn.length > 0 && fromRect) {
      this.pendingDrawFlight = {
        player,
        drawnCount: drawn.length,
        prevHandCount,
        fromRect
      };
    }
    if (drawn.length > 0 && this.host && this.host.sound) {
      if (this.host.sound.soundDrinksEnabled) {
        this.host.sound.playFoundation();
      } else {
        this.host.sound.playFlip();
      }
    }
    return drawn;
  }

  showBubble(playerId, text, duration = 2600) {
    this.bubbles[playerId] = text;
    clearTimeout(this.bubbleTimers[playerId]);
    this.bubbleTimers[playerId] = setTimeout(() => {
      delete this.bubbles[playerId];
      if (this.active) this.renderOpponents();
    }, duration);
  }

  notify(text) {
    if (this.host && typeof this.host.showToast === 'function') {
      this.host.showToast(text, 2600);
    }
  }

  completeActionAndAdvance(steps = 1, pendingWinPlayer = null) {
    this.turnTransitioning = true;
    this.render();

    if (this.turnTimer) clearTimeout(this.turnTimer);
    this.turnTimer = setTimeout(() => {
      this.turnTimer = null;
      this.turnTransitioning = false;
      if (!this.active || this.roundOver) return;
      if (pendingWinPlayer) {
        this.finishRound(pendingWinPlayer);
      } else {
        this.advanceTurn(steps);
      }
    }, MAUMAU_POST_ACTION_DELAY_MS);
  }

  advanceTurn(steps = 1) {
    this.humanSaidMau = false;
    this.currentPlayerIdx = this.getNextPlayerIdx(steps);
    this.render();
    if (!this.roundOver && this.currentPlayerIdx !== 0) {
      this.scheduleAITurn();
    }
  }

  handleHumanMauCall() {
    if (this.roundOver || this.awaitingSuitChoice || this.turnTransitioning || this.currentPlayerIdx !== 0) return;
    const human = this.players[0];
    if (human.hand.length !== 2) return;
    this.humanSaidMau = true;
    if (this.host && this.host.sound) this.host.sound.playPlace();
    this.notify(this.t.toastMauReady);
    this.renderControls();
  }

  handleHumanDraw() {
    if (this.roundOver || this.awaitingSuitChoice || this.turnTransitioning || this.currentPlayerIdx !== 0) return;
    const human = this.players[0];

    if (this.pendingDrawCount > 0) {
      const count = this.pendingDrawCount;
      this.pendingDrawCount = 0;
      this.drawMultipleCards(human, count);
      this.addHistoryEntry({ type: 'draw', actorName: human.name, roster: null, isHuman: true, count });
      this.notify(this.t.toastPlusDraw(human.name, count));
      this.completeActionAndAdvance(1, null);
      return;
    }

    const drawn = this.drawMultipleCards(human, 1);
    if (drawn.length > 0) {
      this.addHistoryEntry({ type: 'draw', actorName: human.name, roster: null, isHuman: true, count: 1 });
    }
    this.completeActionAndAdvance(1, null);
  }

  handleHumanPlayCard(cardIndex) {
    if (this.roundOver || this.awaitingSuitChoice || this.turnTransitioning || this.currentPlayerIdx !== 0) return;
    const human = this.players[0];
    const card = human.hand[cardIndex];
    if (!card) return;

    if (!this.canPlayCard(card, human)) {
      const top = this.getTopDiscard();
      if (human.hand.length === 1 && this.rules.noFinishOnAce && card.rank === 1) {
        this.notify(this.t.toastNoFinishOnAce);
      } else if (human.hand.length === 1 && this.rules.noFinishOnJack && card.rank === 11) {
        this.notify(this.t.toastNoFinishOnJack);
      } else if (this.pendingDrawCount > 0) {
        if (this.isXtreme() && top && top.rank === 2) {
          this.notify(this.t.toastMustCounterTwoOrSeven(this.pendingDrawCount));
        } else if (this.isXtreme() && top && top.rank === 7 && card.rank === 2) {
          this.notify(this.t.toastNoTwoOnSeven(this.pendingDrawCount));
        } else {
          this.notify(this.t.toastMustCounterSeven(this.pendingDrawCount));
        }
      } else if (card.rank === 11 && this.rules.noJackOnJack && top && top.rank === 11) {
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

    const fromRect = this.getPlaySourceRect(human, cardIndex);
    this.pendingPlayFlight = fromRect ? { card, fromRect, seat: 'human' } : null;

    const prevLen = human.hand.length;
    const forgotMau = prevLen === 2 && !this.humanSaidMau;
    const calledMau = prevLen === 2 && this.humanSaidMau;
    human.hand.splice(cardIndex, 1);
    this.discard.push(card);
    this.activeSuit = card.suit;
    this.animateTopDiscard = true;

    if (this.host && this.host.sound) this.host.sound.playPlace();

    if (forgotMau) {
      this.drawMultipleCards(human, 2);
      this.notify(this.t.toastForgotMau(human.name));
    }

    // Win check (show final card for 2 seconds before opening round-over modal)
    if (human.hand.length === 0) {
      this.addHistoryEntry({
        type: 'play',
        actorName: human.name,
        roster: null,
        isHuman: true,
        card: { suit: card.suit, color: card.color, label: card.label, rank: card.rank },
        calledMau
      });
      this.completeActionAndAdvance(1, human);
      return;
    }

    if (card.rank === 11) {
      this.awaitingSuitChoice = true;
      this.pendingJackMeta = { player: human, card, calledMau, forgotMau };
      this.render();
      if (this.suitModalTimer) clearTimeout(this.suitModalTimer);
      this.suitModalTimer = setTimeout(() => {
        this.suitModalTimer = null;
        if (this.active && this.awaitingSuitChoice && this.dom.suitModal) {
          this.dom.suitModal.classList.remove('hidden');
        }
      }, 260);
      return;
    }

    const { steps, entryMeta, skippedPlayer } = this.applyCardEffect(human, card);
    this.addHistoryEntry({
      type: 'play',
      actorName: human.name,
      roster: null,
      isHuman: true,
      card: { suit: card.suit, color: card.color, label: card.label, rank: card.rank },
      calledMau,
      forgotMau,
      ...entryMeta
    });
    if (skippedPlayer) {
      this.addHistoryEntry({
        type: 'skip',
        actorName: skippedPlayer.name,
        roster: skippedPlayer.roster || null,
        isHuman: Boolean(skippedPlayer.isHuman)
      });
    }
    this.completeActionAndAdvance(steps, null);
  }

  handleHumanSuitChoice(suit) {
    if (!this.awaitingSuitChoice || !['clubs', 'spades', 'hearts', 'diamonds'].includes(suit)) return;
    this.awaitingSuitChoice = false;
    this.activeSuit = suit;
    if (this.dom.suitModal) this.dom.suitModal.classList.add('hidden');
    if (this.host && this.host.sound) this.host.sound.playFlip();

    const meta = this.pendingJackMeta || { player: this.players[0], card: this.getTopDiscard(), calledMau: false, forgotMau: false };
    this.pendingJackMeta = null;

    this.addHistoryEntry({
      type: 'play',
      actorName: meta.player.name,
      roster: null,
      isHuman: true,
      card: { suit: meta.card.suit, color: meta.card.color, label: meta.card.label, rank: meta.card.rank },
      wishedSuit: suit,
      calledMau: meta.calledMau,
      forgotMau: meta.forgotMau
    });

    this.notify(this.t.toastWishSuit(meta.player.name, this.t.suitNames[suit]));
    this.completeActionAndAdvance(1, null);
  }

  applyCardEffect(player, card) {
    if (this.isXtreme()) {
      if (card.rank === 2) {
        this.pendingDrawCount += 2;
        return { steps: 1, entryMeta: {}, skippedPlayer: null };
      }
      if (card.rank === 7) {
        this.pendingDrawCount += 7;
        return { steps: 1, entryMeta: {}, skippedPlayer: null };
      }
    } else if (card.rank === 7) {
      this.pendingDrawCount += 2;
      return { steps: 1, entryMeta: {}, skippedPlayer: null };
    }
    if (card.rank === this.getSkipRank()) {
      const skipped = this.players[this.getNextPlayerIdx(1)];
      if (this.host && this.host.sound) this.host.sound.playFoundation();
      this.showBubble(skipped.id, this.t.toastSkipped(skipped.name));
      this.notify(this.t.toastSkipped(skipped.name));
      return { steps: 2, entryMeta: {}, skippedPlayer: skipped };
    }
    if (this.rules.nineReverses && card.rank === 9) {
      this.playDirection = -this.playDirection;
      if (!player.isHuman) this.showBubble(player.id, '⇄');
      this.notify(this.t.toastReversed);
      // In a 2-player game, reversing acts like skipping the opponent so the 9 has an effect
      const steps = this.players.length === 2 ? 2 : 1;
      return { steps, entryMeta: { reversed: true }, skippedPlayer: null };
    }
    return { steps: 1, entryMeta: {}, skippedPlayer: null };
  }

  scheduleAITurn() {
    if (this.aiTimer) clearTimeout(this.aiTimer);
    if (!this.active || this.roundOver || this.turnTransitioning || this.currentPlayerIdx === 0) return;
    this.aiTimer = setTimeout(() => this.executeAITurn(), MAUMAU_AI_THINK_DELAY_MS);
  }

  chooseBestAICard(player, playable) {
    const skipRank = this.getSkipRank();
    const scored = playable.map((card) => {
      let score = this.getCardPenaltyPoints(card);
      if (card.rank === 11) score -= 25;
      if (this.isXtreme()) {
        if (card.rank === 2 && this.pendingDrawCount === 0) score -= 3;
        if (card.rank === 7 && this.pendingDrawCount === 0) score -= 5;
      } else if (card.rank === 7 && this.pendingDrawCount === 0) {
        score -= 4;
      }
      if (card.rank === skipRank) score += 4;
      if (player.hand.length === 2 && ((this.rules.noFinishOnAce && card.rank === 1) || (this.rules.noFinishOnJack && card.rank === 11))) {
        score += 35;
      }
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
    if (!this.active || this.roundOver || this.turnTransitioning || this.currentPlayerIdx === 0) return;
    const player = this.players[this.currentPlayerIdx];
    const playable = player.hand.filter((c) => this.canPlayCard(c, player));

    if (playable.length === 0) {
      if (this.pendingDrawCount > 0) {
        const count = this.pendingDrawCount;
        this.pendingDrawCount = 0;
        this.drawMultipleCards(player, count);
        this.addHistoryEntry({ type: 'draw', actorName: player.name, roster: player.roster, isHuman: false, count });
        this.showBubble(player.id, `+${count}`);
        this.notify(this.t.toastPlusDraw(player.name, count));
        this.completeActionAndAdvance(1, null);
        return;
      }

      const drawn = this.drawMultipleCards(player, 1);
      if (drawn.length > 0) {
        this.addHistoryEntry({ type: 'draw', actorName: player.name, roster: player.roster, isHuman: false, count: 1 });
      }
      this.completeActionAndAdvance(1, null);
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

    const fromRect = this.getPlaySourceRect(player);
    this.pendingPlayFlight = fromRect ? { card, fromRect, seat: player.seat } : null;

    const prevLen = player.hand.length;
    player.hand.splice(idx, 1);
    this.discard.push(card);
    this.activeSuit = card.suit;
    this.animateTopDiscard = true;
    if (this.host && this.host.sound) this.host.sound.playPlace();

    let calledMau = false;
    let forgotMau = false;
    if (prevLen === 2) {
      if (Math.random() < 0.10) {
        forgotMau = true;
        this.drawMultipleCards(player, 2);
        this.showBubble(player.id, 'Mau? +2!');
        this.notify(this.t.toastForgotMau(player.name));
      } else {
        calledMau = true;
        this.showBubble(player.id, 'Mau!');
        this.notify(this.t.toastCalledMau(player.name));
      }
    }

    if (player.hand.length === 0) {
      this.addHistoryEntry({
        type: 'play',
        actorName: player.name,
        roster: player.roster,
        isHuman: false,
        card: { suit: card.suit, color: card.color, label: card.label, rank: card.rank },
        calledMau
      });
      this.completeActionAndAdvance(1, player);
      return;
    }

    if (card.rank === 11) {
      const suit = this.chooseBestAISuit(player);
      this.activeSuit = suit;
      this.showBubble(player.id, this.t.suitNames[suit]);
      this.notify(this.t.toastWishSuit(player.name, this.t.suitNames[suit]));
      this.addHistoryEntry({
        type: 'play',
        actorName: player.name,
        roster: player.roster,
        isHuman: false,
        card: { suit: card.suit, color: card.color, label: card.label, rank: card.rank },
        wishedSuit: suit,
        calledMau,
        forgotMau
      });
      this.completeActionAndAdvance(1, null);
      return;
    }

    const { steps, entryMeta, skippedPlayer } = this.applyCardEffect(player, card);
    this.addHistoryEntry({
      type: 'play',
      actorName: player.name,
      roster: player.roster,
      isHuman: false,
      card: { suit: card.suit, color: card.color, label: card.label, rank: card.rank },
      calledMau,
      forgotMau,
      ...entryMeta
    });
    if (skippedPlayer) {
      this.addHistoryEntry({
        type: 'skip',
        actorName: skippedPlayer.name,
        roster: skippedPlayer.roster || null,
        isHuman: Boolean(skippedPlayer.isHuman)
      });
    }
    this.completeActionAndAdvance(steps, null);
  }

  getCardPenaltyPoints(card) {
    if (card.rank === 1) return 11;
    if (card.rank === 11) return 20;
    if (card.rank === 12 || card.rank === 13 || card.rank === 10) return 10;
    return card.rank;
  }

  getHandPenaltyPoints(player) {
    return player.hand.reduce((sum, c) => sum + this.getCardPenaltyPoints(c), 0);
  }

  finishRound(winner) {
    this.roundOver = true;
    this.turnTransitioning = false;
    this.clearTimers();

    const statKeys = this.getStatStorageKeys();
    this.roundsPlayed++;
    localStorage.setItem(statKeys.rounds, String(this.roundsPlayed));
    if (winner.isHuman) {
      this.winsCount++;
      localStorage.setItem(statKeys.wins, String(this.winsCount));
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
        const avatarHtml = p.roster
          ? `<img class="mm-avatar-xs" src="${this.getAvatarSrc(p.roster)}" alt="${escapeHtml(p.name)}">`
          : '';
        return `<div class="mm-standing-row"><span class="mm-standing-who">${avatarHtml}<strong>${escapeHtml(p.name)}:</strong></span> <span>${escapeHtml(status)}</span></div>`;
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

  getCardDimensions() {
    const vw = window.innerWidth || 1024;
    const vh = window.innerHeight || 800;
    const isMobile = vw <= 600;
    const feltH = this.dom.felt && this.dom.felt.clientHeight > 200
      ? this.dom.felt.clientHeight
      : Math.max(420, vh - (isMobile ? 165 : 130));

    let cardW;
    if (isMobile) {
      // 4 cards across (left + draw + discard + right) plus gaps/padding, leaving room for 2-row history strip
      const maxByW = Math.floor((vw - 76) / 4);
      const maxByH = Math.floor(((feltH - 235) / 3.1) * (5 / 7));
      cardW = Math.max(52, Math.min(70, maxByW, maxByH));
    } else {
      const maxByW = Math.floor((vw - 320) / 5.2);
      const maxByH = Math.floor(((feltH - 310) / 3.0) * (5 / 7));
      cardW = Math.max(66, Math.min(104, maxByW, maxByH));
    }
    const cardH = Math.round(cardW * 7 / 5);
    return { cardW, cardH, isMobile, vw, feltH };
  }

  applyCardDimensions() {
    const dims = this.getCardDimensions();
    this.cardDims = dims;
    if (this.dom.felt) {
      this.dom.felt.style.setProperty('--mm-card-w', `${dims.cardW}px`);
      this.dom.felt.style.setProperty('--mm-card-h', `${dims.cardH}px`);
    }
    return dims;
  }

  getSeatCardRotation(seat, isMobile = (window.innerWidth <= 600)) {
    if (seat === 'top') return 180;
    if (seat === 'left') return isMobile ? 0 : 90;
    if (seat === 'right') return isMobile ? 0 : -90;
    return 0;
  }

  render() {
    this.cancelActiveFlights();
    this.applyCardDimensions();
    this.renderStats();
    this.renderOpponents();
    this.renderCenter();
    this.renderHistory();
    this.renderControls();
    this.renderHand();
    this.flushPendingDrawFlights();
  }

  renderStats() {
    if (this.dom.roundsVal) this.dom.roundsVal.textContent = String(this.roundsPlayed);
    if (this.dom.winsVal) this.dom.winsVal.textContent = String(this.winsCount);
    if (this.dom.cardsVal) {
      this.dom.cardsVal.textContent = this.players[0] ? String(this.players[0].hand.length) : '0';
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

    const { cardW, cardH, isMobile, vw, feltH } = this.cardDims || this.applyCardDimensions();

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
      const rot = this.getSeatCardRotation(p.seat, isMobile);
      const isRotatedSide = isSide && !isMobile;

      const wrap = document.createElement('div');
      wrap.className = `mm-opp-card mm-seat-${p.seat}${isActive ? ' is-active-turn' : ''}`;

      const badge = document.createElement('div');
      badge.className = 'mm-opp-badge';
      const avatarHtml = p.roster
        ? `<img class="mm-avatar-sm" src="${this.getAvatarSrc(p.roster)}" alt="${escapeHtml(p.name)}">`
        : '';
      badge.innerHTML = `${avatarHtml}<span class="mm-opp-name">${escapeHtml(p.name)}</span><span class="mm-opp-count">${cardCount}</span>`;
      wrap.appendChild(badge);

      const fan = document.createElement('div');
      fan.className = 'mm-opp-card-fan';

      if (!isSide) {
        // Top opponent: horizontal fan, cards rotated 180° (top facing center)
        const maxFanW = isMobile ? Math.min(vw - 36, 260) : Math.min(vw - 240, 400);
        const baseStep = isMobile ? Math.max(10, Math.round(cardW * 0.22)) : Math.max(15, Math.round(cardW * 0.24));
        const step = maxVisible <= 1 ? 0 : Math.max(8, Math.min(baseStep, Math.floor((maxFanW - cardW) / (maxVisible - 1))));
        fan.style.width = `${maxVisible > 0 ? cardW + (maxVisible - 1) * step : cardW}px`;
        fan.style.height = `${cardH}px`;
        for (let i = 0; i < maxVisible; i++) {
          const back = document.createElement('div');
          back.className = 'card face-down mm-opp-mini-card';
          back.style.left = `${i * step}px`;
          back.style.top = '0px';
          back.style.transform = `rotate(${rot}deg)`;
          back.style.zIndex = String(i + 1);
          fan.appendChild(back);
        }
      } else if (isRotatedSide) {
        // Side opponent (desktop): vertical stack, cards rotated ±90° (top facing center)
        const maxFanH = Math.max(cardW + 48, Math.min(cardH + 40, Math.round(feltH * 0.34)));
        const baseVStep = Math.max(10, Math.round(cardW * 0.18));
        const vStep = maxVisible <= 1 ? 0 : Math.max(8, Math.min(baseVStep, Math.floor((maxFanH - cardW) / (maxVisible - 1))));
        fan.style.width = `${cardH}px`;
        fan.style.height = `${maxVisible > 0 ? cardW + (maxVisible - 1) * vStep : cardW}px`;
        const offsetX = (cardH - cardW) / 2;
        const offsetY = (cardW - cardH) / 2;
        for (let i = 0; i < maxVisible; i++) {
          const back = document.createElement('div');
          back.className = 'card face-down mm-opp-mini-card';
          back.style.left = `${offsetX}px`;
          back.style.top = `${i * vStep + offsetY}px`;
          back.style.transform = `rotate(${rot}deg)`;
          back.style.zIndex = String(i + 1);
          fan.appendChild(back);
        }
      } else {
        // Side opponent (mobile): vertical stack, unrotated (0°)
        const maxFanH = Math.max(cardH + 38, Math.round(feltH * 0.26));
        const baseVStep = Math.max(8, Math.round(cardH * 0.14));
        const vStep = maxVisible <= 1 ? 0 : Math.max(6, Math.min(baseVStep, Math.floor((maxFanH - cardH) / (maxVisible - 1))));
        fan.style.width = `${cardW}px`;
        fan.style.height = `${maxVisible > 0 ? cardH + (maxVisible - 1) * vStep : cardH}px`;
        for (let i = 0; i < maxVisible; i++) {
          const back = document.createElement('div');
          back.className = 'card face-down mm-opp-mini-card';
          back.style.left = '0px';
          back.style.top = `${i * vStep}px`;
          back.style.zIndex = String(i + 1);
          fan.appendChild(back);
        }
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
      const canHumanDraw = !this.roundOver && !this.awaitingSuitChoice && !this.turnTransitioning &&
        this.currentPlayerIdx === 0;
      this.dom.drawPile.classList.toggle('is-active-draw', canHumanDraw);
      this.dom.drawPile.classList.toggle('is-penalty', canHumanDraw && this.pendingDrawCount > 0);
      this.dom.drawPile.disabled = !canHumanDraw;
    }

    // Fanned discard pile showing up to last 4 cards for instant visual history
    if (this.dom.discardPile) {
      const flight = this.pendingPlayFlight;
      this.pendingPlayFlight = null;
      const shouldAnimateTop = this.animateTopDiscard;
      this.animateTopDiscard = false;
      this.dom.discardPile.innerHTML = '';
      const recent = this.discard.slice(-4);
      const isMobile = (this.cardDims && this.cardDims.isMobile) || window.innerWidth <= 600;
      const fanPresets = isMobile
        ? [
            { rot: -7, x: -8, y: 1 },
            { rot: 5,  x: -5, y: -1 },
            { rot: -3, x: -2, y: 1 }
          ]
        : [
            { rot: -10, x: -14, y: 2 },
            { rot: 7,   x: -8,  y: -2 },
            { rot: -4,  x: -4,  y: 1 }
          ];
      let topCardEl = null;
      recent.forEach((card, idx) => {
        const isTop = idx === recent.length - 1;
        const extra = isTop
          ? `mm-pile-card${shouldAnimateTop && !flight ? ' mm-just-played' : ''}`
          : 'mm-pile-card mm-discard-prev-card';
        const cardEl = this.createCardElement(card, extra);
        cardEl.style.zIndex = String(idx + 1);
        if (!isTop) {
          const offsetIdx = Math.max(0, fanPresets.length - (recent.length - 1 - idx));
          const p = fanPresets[offsetIdx] || { rot: -4, x: -6, y: 0 };
          cardEl.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rot}deg)`;
        } else {
          topCardEl = cardEl;
        }
        this.dom.discardPile.appendChild(cardEl);
      });
      if (flight && flight.fromRect && topCardEl) {
        this.launchCardFlightAnimation(flight, topCardEl, shouldAnimateTop);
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
      if (cur && cur.isHuman && !this.roundOver && !this.turnTransitioning) {
        isHumanTurn = true;
        if (this.pendingDrawCount > 0) {
          const top = this.getTopDiscard();
          msg = (this.isXtreme() && top && top.rank === 2)
            ? this.t.yourTurnPenaltyTwoOrSeven(this.pendingDrawCount)
            : this.t.yourTurnPenalty(this.pendingDrawCount);
        } else {
          msg = this.t.yourTurn;
        }
      } else if (cur && !this.roundOver) {
        msg = this.t.oppTurn(cur.name);
      }
      if (this.rules.nineReverses && !this.roundOver && msg) {
        msg = `${this.playDirection === 1 ? '↻ ' : '↺ '}${msg}`;
      }
      this.dom.turnBanner.textContent = msg;
      this.dom.turnBanner.classList.toggle('is-your-turn', isHumanTurn);
    }
  }

  renderHistory() {
    if (!this.dom.historyStrip) return;
    const items = this.moveHistory.slice(0, VISIBLE_HISTORY_ENTRIES);
    if (items.length === 0) {
      this.dom.historyStrip.innerHTML = '';
      this.dom.historyStrip.classList.add('is-empty');
      return;
    }
    this.dom.historyStrip.classList.remove('is-empty');

    const suitSymbols = { clubs: '♣', spades: '♠', hearts: '♥', diamonds: '♦' };
    const renderPill = (entry, idx) => {
      const avatarHtml = entry.roster
        ? `<img class="mm-avatar-xs" src="${this.getAvatarSrc(entry.roster)}" alt="${escapeHtml(entry.actorName)}">`
        : `<span class="mm-avatar-you">${escapeHtml(entry.actorName.charAt(0))}</span>`;

      let actionHtml = '';
      let colorClass = 'is-action';
      if (entry.type === 'play' && entry.card) {
        colorClass = entry.card.color === 'red' ? 'is-red' : 'is-black';
        const sym = suitSymbols[entry.card.suit] || '';
        const extras = [];
        if (entry.wishedSuit) extras.push(`→${suitSymbols[entry.wishedSuit] || ''}`);
        if (entry.reversed) extras.push('⇄');
        if (entry.calledMau) extras.push('Mau!');
        if (entry.forgotMau) extras.push('+2!');
        const extraTxt = extras.length ? ` <em class="mm-hist-extra">${escapeHtml(extras.join(' '))}</em>` : '';
        actionHtml = `<span class="mm-hist-card ${colorClass}">${escapeHtml(entry.card.label)}${sym}</span>${extraTxt}`;
      } else if (entry.type === 'draw') {
        actionHtml = `<span class="mm-hist-card is-action">${escapeHtml(this.t.historyDrew(entry.count || 1))}</span>`;
      } else if (entry.type === 'skip') {
        actionHtml = `<span class="mm-hist-card is-skip" aria-label="Aussetzen">⛔</span>`;
      } else {
        actionHtml = `<span class="mm-hist-card is-action">${escapeHtml(this.t.historyPass)}</span>`;
      }

      return `<div class="mm-history-pill${idx === 0 ? ' is-latest' : ''}">${avatarHtml}<span class="mm-hist-name">${escapeHtml(entry.actorName)}</span>${actionHtml}</div>`;
    };

    const row1 = items.slice(0, 4).map((e, i) => renderPill(e, i)).join('');
    const row2 = items.slice(4, 8).map((e, i) => renderPill(e, i + 4)).join('');
    this.dom.historyStrip.innerHTML = row2
      ? `<div class="mm-history-row">${row1}</div><div class="mm-history-row">${row2}</div>`
      : `<div class="mm-history-row">${row1}</div>`;
  }

  renderControls() {
    const human = this.players[0];
    if (!human) return;
    const isHumanTurn = !this.roundOver && !this.awaitingSuitChoice && !this.turnTransitioning && this.currentPlayerIdx === 0;

    if (this.dom.btnDraw) {
      const showDraw = isHumanTurn;
      this.dom.btnDraw.disabled = !showDraw;
      this.dom.btnDraw.textContent = this.pendingDrawCount > 0 ? this.t.btnDrawPenalty(this.pendingDrawCount) : this.t.btnDraw;
      this.dom.btnDraw.classList.toggle('btn-danger', isHumanTurn && this.pendingDrawCount > 0);
    }

    if (this.dom.btnMau) {
      const canCallMau = isHumanTurn && human.hand.length === 2 && human.hand.some((c) => this.canPlayCard(c, human));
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

    const isHumanTurn = !this.roundOver && !this.awaitingSuitChoice && !this.turnTransitioning && this.currentPlayerIdx === 0;
    const count = human.hand.length;
    const containerW = this.dom.hand.clientWidth || Math.min(window.innerWidth - 24, 960);
    const { cardW, cardH, isMobile } = this.cardDims || this.applyCardDimensions();

    const maxStep = Math.round(cardW * 0.72);
    const usableW = Math.max(cardW, containerW - 16);
    const fitStep = count <= 1 ? 0 : Math.max(10, Math.floor((usableW - cardW) / (count - 1)));
    const step = count <= 1 ? 0 : Math.min(maxStep, fitStep);
    const totalSpan = count > 1 ? (count - 1) * step + cardW : cardW;
    const startLeft = Math.max(0, Math.round((containerW - totalSpan) / 2));

    human.hand.forEach((card, idx) => {
      const playable = isHumanTurn && this.canPlayCard(card, human);
      const stateClass = isHumanTurn ? (playable ? 'is-playable' : 'is-unplayable') : '';
      const el = this.createCardElement(card, `mm-hand-card ${stateClass}`.trim());
      el.style.width = `${cardW}px`;
      el.style.height = `${cardH}px`;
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
    const ag = window.solitaireApp.activeGame;
    if (ag === 'maumau' || ag === 'maumau-xtreme') {
      window.solitaireApp.switchGame(ag, false);
    }
  }
});
