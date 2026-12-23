// Final step: scan (or type) the key, decrypt the gift on this device, celebrate.
import { SEALED } from './gift-data.js';
import { open, normalizeKey } from './crypto.js';
import { readQr } from './qr.js';
import { ICON_URL } from './art.js';
import { play } from './audio.js';

const $ = (id) => document.getElementById(id);
const KEY_STORE = 'christmas-gift-key';
let stream = null, timer = 0, ui = null; // ui: { screen, party, replay }

export function initUnlock(options) { ui = options; }

function stopCamera() {
  clearTimeout(timer);
  stream?.getTracks().forEach((track) => track.stop());
  stream = null;
}

export async function showUnlock() {
  stopCamera();
  let saved = null;
  try { saved = localStorage.getItem(KEY_STORE); } catch {}
  if (saved) { // already opened on this phone: show the gift again
    try { return reveal(await open(SEALED, saved), false); } catch {}
  }
  ui.screen(`<h1>You saved the gift!</h1>
    <div class="icons">${Object.values(ICON_URL).map((u) => `<img class="on" alt="" src="${u}">`).join('')}</div>
    <p>Even Bad Santa is smiling. One last seal remains: find the person who holds the key.</p>
    <button id="scan">Scan the key</button>
    <div class="row"><button id="type" class="link">Type the key</button><button id="replay" class="link">Play again</button></div>`,
  { scan: showScanner, type: () => showTyping(), replay: ui.replay });
}

async function showScanner() {
  stopCamera();
  ui.screen(`<h2>Scan the key</h2><div class="finder"><video id="cam" playsinline muted autoplay></video></div>
    <p id="status">Starting the camera...</p>
    <div class="row"><button id="type" class="link">Type the key</button><button id="back" class="link">Back</button></div>`,
  { type: () => showTyping(), back: showUnlock });
  const video = $('cam'), here = () => video.isConnected;
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('unavailable');
    stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'environment', width: { ideal: 1280 } } });
    if (!here()) return stopCamera(); // left the screen while the permission prompt was open
    video.srcObject = stream; await video.play();
  } catch (err) {
    stopCamera();
    if (here()) showTyping(err.name === 'NotAllowedError' ? 'Camera access was denied. Type the key instead.' : 'The camera is not available here. Type the key instead.');
    return;
  }
  $('status').textContent = 'Point the camera at the secret QR code';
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
        if (here()) $('status').textContent = 'That QR code is not the key. Try another one';
      }
    }
    timer = setTimeout(look, 120);
  };
  look();
}

function showTyping(note = 'Type or paste the 52 characters printed under the secret QR code.') {
  stopCamera();
  ui.screen(`<h2>Type the key</h2><p id="status">${note}</p>
    <form id="form"><textarea id="key" rows="3" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX-..." aria-label="Key"></textarea>
    <button type="submit">Open the gift</button></form>
    <div class="row"><button id="scan" class="link">Scan instead</button><button id="back" class="link">Back</button></div>`,
  { scan: showScanner, back: showUnlock });
  $('form').onsubmit = async (e) => {
    e.preventDefault();
    const text = $('key').value;
    if (!normalizeKey(text)) { $('status').textContent = 'The key has 52 letters and numbers. Check it again.'; play('hurt'); return; }
    if (!(await tryKey(text)) && $('status')) { $('status').textContent = 'The seal does not move. Wrong key!'; play('hurt'); }
  };
}

async function tryKey(text) {
  if (!normalizeKey(text)) return false;
  let gift;
  try { gift = await open(SEALED, text); } catch { return false; }
  stopCamera();
  try { localStorage.setItem(KEY_STORE, normalizeKey(text)); } catch {}
  document.activeElement?.blur();
  reveal(gift, true);
  return true;
}

function reveal(gift, first) {
  const show = () => {
    ui.party(); play('bossdown');
    ui.screen(`<h1>Merry Christmas!</h1><p id="message"></p><div id="code" aria-label="Gift code"></div>
      <button id="copy">Copy code</button><button id="replay" class="link">Play again</button>`, { copy, replay: ui.replay });
    $('message').textContent = gift.message; // decrypted text is never treated as HTML
    [...gift.code].forEach((ch, i) => {
      const s = document.createElement('span'); s.textContent = ch; s.style.animationDelay = `${0.4 + i * 0.09}s`; $('code').append(s);
    });
  };
  const copy = async () => {
    try { await navigator.clipboard.writeText(gift.code); $('copy').textContent = 'Copied!'; }
    catch { getSelection().selectAllChildren($('code')); $('copy').textContent = 'Press and hold to copy'; }
  };
  if (!first) return show();
  ui.screen(`<h2>The seal is breaking...</h2><img class="opening" alt="" src="${ICON_URL.gift}">`, {});
  play('charge'); setTimeout(() => play('charge'), 800);
  setTimeout(show, 1900);
}
