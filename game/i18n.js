// All player-facing text. Italian is the default; the choice is remembered on the device.
const TEXT = {
  it: {
    title: 'Il regalo del Goblin',
    intro: 'Bad Santa ha rubato il regalo del Goblin e ha strappato in quattro il QR che lo sblocca. Trova i pezzi, batti Bad Santa e riprenditi il dispositivo per leggerlo!',
    start: 'Inizia', continue: 'Continua', startOver: 'Ricomincia da capo',
    tips: 'A per saltare, B per lanciare energia, START per il menu.<br>Gira il telefono in orizzontale per vedere meglio.',
    level: 'Livello', valley: 'La valle innevata', peaks: 'I picchi sospesi', lair: 'La tana di Bad Santa',
    hintFind1: "Trova due pezzi di QR, poi raggiungi il portale", hintJump: "A per saltare. Premilo ancora in aria!",
    hintFire: 'B per lanciare energia, oppure salta sui nemici', hintFind2: 'Mancano gli ultimi due pezzi di QR',
    found: 'Pezzo di QR trovato: {0} su 4', foundOpen: 'Pezzo di QR trovato: {0} su 4. Il portale è aperto!', sealed: 'Il portale è chiuso. Pezzi di QR da trovare: {0}', sealedBoss: 'Sconfiggi Bad Santa per aprire il portale',
    checkpoint: 'Lanterna accesa: riparti da qui', heart: 'Energia ricaricata',
    levelDone: 'Livello superato!', twoToGo: 'Mancano ancora due pezzi di QR.', next: 'Avanti',
    allSymbols: 'QR ricomposto!', bossIntro: 'Ma per leggerlo serve il dispositivo, e ce l\'ha Bad Santa. Salta la sua carica, schiva i pacchi e poi colpisci.', face: 'Affrontalo',
    bossTaunt: 'BAD SANTA: Il regalo è MIO, Goblin!', bossBeaten: 'BAD SANTA: Va bene, riprenditi tutto. Buon Natale! Il portale è aperto',
    menu: 'Menu', move: 'Muoviti', jump: "Salta. Premilo ancora in aria per il doppio salto", fire: 'Lancia energia',
    enemies: 'Nemici', enemiesHelp: 'Colpiscili o salta sulla loro testa', lanterns: 'Lanterne', lanternsHelp: 'Riparti da lì, con tutti i cuori',
    portal: 'Portale', portalHelp: 'Si apre con i due pezzi di QR del livello', portalBoss: 'Si apre quando batti Bad Santa',
    bossHelp: 'Con "!" sta per attaccare. Salta la carica e colpiscilo mentre è stordito',
    resume: 'Riprendi', restart: 'Rifai il livello', sound: 'Audio: {0}', on: 'sì', off: 'no', language: 'English',
    won: 'Dispositivo ripreso!', wonText: 'Il Goblin può finalmente sbloccare il regalo che Bad Santa gli aveva rubato! Cerca chi custodisce il vero QR segreto e leggilo con il dispositivo.',
    scan: 'Usa il dispositivo', type: 'Scrivi la chiave', replay: 'Rigioca', back: 'Indietro', scanInstead: 'Usa la fotocamera',
    scanTitle: 'Leggi il QR segreto', camStarting: 'Accendo la fotocamera...', camPoint: 'Inquadra il QR segreto', camWrong: 'Questo QR non è la chiave. Provane un altro',
    camDenied: 'Permesso per la fotocamera negato. Scrivi la chiave.', camNone: 'Fotocamera non disponibile. Scrivi la chiave.',
    typeNote: 'Scrivi o incolla i 52 caratteri stampati sotto il QR segreto.', open: 'Sblocca il regalo', keyLength: 'La chiave ha 52 lettere e numeri. Ricontrollala.', keyWrong: 'Chiave sbagliata: il regalo resta chiuso!', key: 'Chiave',
    opening: 'Regalo in apertura...', merry: 'Buon Natale!', leaving: 'Il regalo si sta aprendo in una nuova pagina...', leavingBack: 'Se torni qui, trovi ancora il codice e il link.',
    openGift: 'Apri il regalo', copy: 'Copia il codice', copied: 'Copiato!', copyHold: 'Tieni premuto sul codice',
  },
  en: {
    title: "The Goblin's Gift",
    intro: "Bad Santa stole the Goblin's gift and tore the QR code that unlocks it into four. Find the pieces, beat Bad Santa and take back the device that reads it!",
    start: 'Start', continue: 'Continue', startOver: 'Start over',
    tips: 'A to jump, B to throw energy, START for the menu.<br>Turn your phone sideways for a wider view.',
    level: 'Level', valley: 'The Snowy Valley', peaks: 'The Floating Peaks', lair: "Bad Santa's Lair",
    hintFind1: 'Find two QR pieces, then reach the portal', hintJump: 'A to jump. Press it again in mid-air!',
    hintFire: 'B to throw energy, or jump on enemies', hintFind2: 'Find the last two QR pieces',
    found: 'QR piece found: {0} of 4', foundOpen: 'QR piece found: {0} of 4. The portal is open!', sealed: 'The portal is sealed. QR pieces to find: {0}', sealedBoss: 'Defeat Bad Santa to open the portal',
    checkpoint: 'Checkpoint reached', heart: 'Health restored',
    levelDone: 'Level complete!', twoToGo: 'Two QR pieces to go.', next: 'Next',
    allSymbols: 'QR code restored!', bossIntro: 'But only the device can read it, and Bad Santa has it. Jump over his charge, dodge the parcels, then strike.', face: 'Face him',
    bossTaunt: 'BAD SANTA: That gift is MINE, Goblin!', bossBeaten: 'BAD SANTA: Fine, take it all back. Merry Christmas! The portal is open',
    menu: 'Menu', move: 'Move', jump: 'Jump. Press again in mid-air for a double jump', fire: 'Throw energy',
    enemies: 'Enemies', enemiesHelp: 'Hit them with energy or jump on their heads', lanterns: 'Lanterns', lanternsHelp: 'Checkpoints: they restore your hearts',
    portal: 'Portal', portalHelp: 'Opens when you have both QR pieces of the level', portalBoss: 'Opens when Bad Santa is beaten',
    bossHelp: 'A "!" means an attack is coming. Jump over his charge, then strike while he is dizzy',
    resume: 'Resume', restart: 'Restart level', sound: 'Sound: {0}', on: 'on', off: 'off', language: 'Italiano',
    won: 'Device recovered!', wonText: 'The Goblin can finally unlock the gift Bad Santa stole from him! Find who keeps the real secret QR code and read it with the device.',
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
