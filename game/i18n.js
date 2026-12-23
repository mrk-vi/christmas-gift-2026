// All player-facing text. Italian is the default; the choice is remembered on the device.
const TEXT = {
  it: {
    title: 'Il regalo del Goblin',
    intro: 'Bad Santa ha rubato il regalo del Goblin, e anche il dispositivo che serve per aprirlo. Raccogli i quattro simboli, trova Bad Santa e riprenditi tutto!',
    start: 'Inizia', continue: 'Continua', startOver: 'Ricomincia da capo',
    tips: 'A per saltare, B per lanciare energia, START per il menu.<br>Gira il telefono in orizzontale per vedere meglio.',
    level: 'Livello', valley: 'La valle innevata', peaks: 'I picchi sospesi', lair: 'La tana di Bad Santa',
    hintFind1: "Trova l'albero e la stella, poi raggiungi il portale", hintJump: "A per saltare. Premilo ancora in aria!",
    hintFire: 'B per lanciare energia, oppure salta sui nemici', hintFind2: 'Mancano due simboli: la campanella e il pacco',
    tree: '🎄 albero', star: '⭐ stella', bell: '🔔 campanella', gift: '🎁 pacco',
    found: 'Trovato: {0}!', foundOpen: 'Trovato: {0}! Il portale è aperto', sealed: 'Il portale è chiuso. Manca: {0}', sealedBoss: 'Sconfiggi Bad Santa per aprire il portale',
    checkpoint: 'Lanterna accesa: riparti da qui', heart: 'Energia ricaricata',
    levelDone: 'Livello superato!', twoToGo: 'Mancano ancora due simboli.', next: 'Avanti',
    allSymbols: 'Quattro simboli!', bossIntro: 'Bad Santa ti aspetta nella sua tana, con il regalo e il dispositivo. Salta la sua carica, schiva i pacchi e poi colpisci.', face: 'Affrontalo',
    bossTaunt: 'BAD SANTA: Il regalo è MIO, Goblin!', bossBeaten: 'BAD SANTA: Va bene, riprenditi tutto. Buon Natale! Il portale è aperto',
    menu: 'Menu', move: 'Muoviti', jump: "Salta. Premilo ancora in aria per il doppio salto", fire: 'Lancia energia',
    enemies: 'Nemici', enemiesHelp: 'Colpiscili o salta sulla loro testa', lanterns: 'Lanterne', lanternsHelp: 'Riparti da lì, con tutti i cuori',
    portal: 'Portale', portalHelp: 'Si apre con i due simboli del livello', portalBoss: 'Si apre quando batti Bad Santa',
    bossHelp: 'Con "!" sta per attaccare. Salta la carica e colpiscilo mentre è stordito',
    resume: 'Riprendi', restart: 'Rifai il livello', sound: 'Audio: {0}', on: 'sì', off: 'no', language: 'English',
    won: 'Dispositivo ripreso!', wonText: 'Il Goblin ha di nuovo il suo dispositivo! Ora può sbloccare il regalo che Bad Santa gli aveva rubato. Usalo per leggere il QR segreto.',
    scan: 'Usa il dispositivo', type: 'Scrivi la chiave', replay: 'Rigioca', back: 'Indietro', scanInstead: 'Usa la fotocamera',
    scanTitle: 'Leggi il QR segreto', camStarting: 'Accendo la fotocamera...', camPoint: 'Inquadra il QR segreto', camWrong: 'Questo QR non è la chiave. Provane un altro',
    camDenied: 'Permesso per la fotocamera negato. Scrivi la chiave.', camNone: 'Fotocamera non disponibile. Scrivi la chiave.',
    typeNote: 'Scrivi o incolla i 52 caratteri stampati sotto il QR segreto.', open: 'Sblocca il regalo', keyLength: 'La chiave ha 52 lettere e numeri. Ricontrollala.', keyWrong: 'Chiave sbagliata: il regalo resta chiuso!', key: 'Chiave',
    opening: 'Regalo in apertura...', merry: 'Buon Natale!', leaving: 'Il regalo si sta aprendo in una nuova pagina...', leavingBack: 'Se torni qui, trovi ancora il codice e il link.',
    openGift: 'Apri il regalo', copy: 'Copia il codice', copied: 'Copiato!', copyHold: 'Tieni premuto sul codice',
  },
  en: {
    title: "The Goblin's Gift",
    intro: "Bad Santa stole the Goblin's gift, and the device that opens it. Gather the four symbols, find Bad Santa and take everything back!",
    start: 'Start', continue: 'Continue', startOver: 'Start over',
    tips: 'A to jump, B to throw energy, START for the menu.<br>Turn your phone sideways for a wider view.',
    level: 'Level', valley: 'The Snowy Valley', peaks: 'The Floating Peaks', lair: "Bad Santa's Lair",
    hintFind1: 'Find the tree and the star, then reach the portal', hintJump: 'A to jump. Press it again in mid-air!',
    hintFire: 'B to throw energy, or jump on enemies', hintFind2: 'Two symbols left: the bell and the gift',
    tree: '🎄 tree', star: '⭐ star', bell: '🔔 bell', gift: '🎁 gift',
    found: 'You found the {0}!', foundOpen: 'You found the {0}! The portal is open', sealed: 'The portal is sealed. Missing: {0}', sealedBoss: 'Defeat Bad Santa to open the portal',
    checkpoint: 'Checkpoint reached', heart: 'Health restored',
    levelDone: 'Level complete!', twoToGo: 'Two symbols to go.', next: 'Next',
    allSymbols: 'All four symbols!', bossIntro: 'Bad Santa awaits in his lair, with the gift and the device. Jump over his charge, dodge the parcels, then strike.', face: 'Face him',
    bossTaunt: 'BAD SANTA: That gift is MINE, Goblin!', bossBeaten: 'BAD SANTA: Fine, take it all back. Merry Christmas! The portal is open',
    menu: 'Menu', move: 'Move', jump: 'Jump. Press again in mid-air for a double jump', fire: 'Throw energy',
    enemies: 'Enemies', enemiesHelp: 'Hit them with energy or jump on their heads', lanterns: 'Lanterns', lanternsHelp: 'Checkpoints: they restore your hearts',
    portal: 'Portal', portalHelp: 'Opens when you have both symbols of the level', portalBoss: 'Opens when Bad Santa is beaten',
    bossHelp: 'A "!" means an attack is coming. Jump over his charge, then strike while he is dizzy',
    resume: 'Resume', restart: 'Restart level', sound: 'Sound: {0}', on: 'on', off: 'off', language: 'Italiano',
    won: 'Device recovered!', wonText: 'The Goblin has his device back! Now he can unlock the gift Bad Santa stole from him. Use it to read the secret QR code.',
    scan: 'Use the device', type: 'Type the key', replay: 'Play again', back: 'Back', scanInstead: 'Use the camera',
    scanTitle: 'Read the secret QR', camStarting: 'Starting the camera...', camPoint: 'Point the camera at the secret QR code', camWrong: 'That QR code is not the key. Try another one',
    camDenied: 'Camera access was denied. Type the key instead.', camNone: 'The camera is not available. Type the key instead.',
    typeNote: 'Type or paste the 52 characters printed under the secret QR code.', open: 'Unlock the gift', keyLength: 'The key has 52 letters and numbers. Check it again.', keyWrong: 'Wrong key: the gift stays locked!', key: 'Key',
    opening: 'Opening the gift...', merry: 'Merry Christmas!', leaving: 'Your gift is opening in a new page...', leavingBack: 'Come back here to find the code and the link again.',
    openGift: 'Open the gift', copy: 'Copy code', copied: 'Copied!', copyHold: 'Press and hold the code',
  },
};
export const LANGUAGES = Object.keys(TEXT);
export const allText = TEXT; // for the tests
const hasPage = typeof document !== 'undefined';

let lang = 'it';
try { const saved = localStorage.getItem('lang'); if (TEXT[saved]) lang = saved; } catch {}
const apply = () => { if (hasPage) { document.documentElement.lang = lang; document.title = TEXT[lang].title; } };
apply();

export const tr = (key, ...values) => TEXT[lang][key].replace(/\{(\d)\}/g, (_, i) => values[i]);
export function switchLanguage() {
  lang = lang === 'it' ? 'en' : 'it';
  try { localStorage.setItem('lang', lang); } catch {}
  apply();
}
