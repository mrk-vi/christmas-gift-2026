// Final step: scan (or type) the key, decrypt the gift link on this device, then go there.
import { SEALED } from './gift-data.js';
import { open, normalizeKey } from './crypto.js';
import { readQr } from './qr.js';
import { GIFT_URL, QR_URL, DEVICE_URL, HERO_URL } from './art.js';
import { play } from './audio.js';
import { tr } from './i18n.js';

const $ = (id) => document.getElementById(id);
const KEY_STORE = 'christmas-gift-key';
let stream = null, timer = 0, ui = null, testing = false; // ui: { screen, party, replay, language, title }

export function initUnlock(options) { ui = options; }

function stopCamera() {
  clearTimeout(timer);
  stream?.getTracks().forEach((track) => track.stop());
  stream = null;
}

// Hidden shortcut for trying the scanner without playing: ignores a remembered key and never touches the save.
export function testUnlock() { testing = true; showUnlock(); }
const replay = () => { if (testing) { testing = false; ui.title(); } else ui.replay(); };

export async function showUnlock() {
  stopCamera();
  let saved = null;
  try { saved = localStorage.getItem(KEY_STORE); } catch {}
  if (saved && !testing) { // already unlocked on this phone: show the gift, without leaving the page
    try { return reveal(await open(SEALED, saved), false); } catch {}
  }
  ui.screen(`<h1>${tr('won')}</h1>
    <div class="icons"><img class="hero" alt="" src="${HERO_URL}"><img class="on device" alt="" src="${DEVICE_URL}"><img class="on paper" alt="" src="${QR_URL}"></div>
    <p>${tr('wonText')}</p><button id="scan">${tr('scan')}</button>
    <div class="row"><button id="type" class="link">${tr('type')}</button><button id="replay" class="link">${tr('replay')}</button><button id="lang" class="link">${tr('language')}</button></div>`,
  { scan: showScanner, type: () => showTyping(), replay, lang: () => { ui.language(); showUnlock(); } });
}

async function showScanner() {
  stopCamera();
  ui.screen(`<h2>${tr('scanTitle')}</h2><div class="finder"><video id="cam" playsinline muted autoplay></video></div>
    <p id="status">${tr('camStarting')}</p>
    <div class="row"><button id="type" class="link">${tr('type')}</button><button id="back" class="link">${tr('back')}</button></div>`,
  { type: () => showTyping(), back: showUnlock });
  const video = $('cam'), here = () => video.isConnected;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('unavailable');
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 } } });
    if (!here()) return stopCamera(); // left the screen while the permission prompt was open
    video.srcObject = stream; await video.play();
  } catch (err) {
    stopCamera();
    if (here()) showTyping(tr(err.name === 'NotAllowedError' ? 'camDenied' : 'camNone'));
    return;
  }
  $('status').textContent = tr('camPoint');
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d', { willReadFrequently: true });
  const look = async () => {
    if (!here()) return stopCamera();
    if (video.videoWidth) {
      const k = Math.min(1, 640 / Math.max(video.videoWidth, video.videoHeight));
      canvas.width = video.videoWidth * k; canvas.height = video.videoHeight * k;
      g.drawImage(video, 0, 0, canvas.width, canvas.height);
      const { data, width, height } = g.getImageData(0, 0, canvas.width, canvas.height);
      const found = readQr(data, width, height);
      if (found !== null) {
        if (await tryKey(found)) return;
        if (here()) $('status').textContent = tr('camWrong');
      }
    }
    timer = setTimeout(look, 120);
  };
  look();
}

function showTyping(note = tr('typeNote')) {
  stopCamera();
  ui.screen(`<h2>${tr('type')}</h2><p id="status">${note}</p>
    <form id="form"><textarea id="key" rows="3" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-..." aria-label="${tr('key')}"></textarea>
    <button type="submit">${tr('open')}</button></form>
    <div class="row"><button id="scan" class="link">${tr('scanInstead')}</button><button id="back" class="link">${tr('back')}</button></div>`,
  { scan: showScanner, back: showUnlock });
  $('form').onsubmit = async (e) => {
    e.preventDefault();
    const text = $('key').value;
    if (!normalizeKey(text)) { $('status').textContent = tr('keyLength'); play('hurt'); return; }
    if (!(await tryKey(text)) && $('status')) { $('status').textContent = tr('keyWrong'); play('hurt'); }
  };
}

async function tryKey(text) {
  if (!normalizeKey(text)) return false;
  let gift;
  try { gift = await open(SEALED, text); } catch { return false; }
  stopCamera();
  if (!testing) try { localStorage.setItem(KEY_STORE, normalizeKey(text)); } catch {}
  document.activeElement?.blur();
  ui.screen(`<h2>${tr('opening')}</h2><img class="opening" alt="" src="${GIFT_URL}">`, {});
  play('charge');
  setTimeout(() => reveal(gift, true), 1500);
  return true;
}

// The page stays useful behind the redirect: coming back shows the code and the link again.
function reveal(gift, leave) {
  const go = () => location.assign(gift.url);
  const copy = async () => {
    try { await navigator.clipboard.writeText(gift.code); $('copy').textContent = tr('copied'); }
    catch { getSelection().selectAllChildren($('code')); $('copy').textContent = tr('copyHold'); }
  };
  ui.party(); play('bossdown');
  ui.screen(`<h1>${tr('merry')}</h1><p id="message"></p><div id="code"></div>
    <button id="go">${tr('openGift')}</button>
    <div class="row"><button id="copy" class="link">${tr('copy')}</button><button id="replay" class="link">${tr('replay')}</button></div>
    ${leave ? `<p class="small">${tr('leaving')}<br>${tr('leavingBack')}</p>` : ''}`, { go, copy, replay });
  $('message').textContent = gift.message; // decrypted text is never treated as HTML
  $('code').textContent = gift.code;
  if (leave) setTimeout(go, 1200);
}
