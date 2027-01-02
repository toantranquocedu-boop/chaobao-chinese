// Lightweight, zero-bloat Microsoft Edge Neural TTS client (v2 Sec-MS-GEC).
// Uses natural neural voices:
//   - Mandarin Female (default): zh-CN-XiaoxiaoNeural
//   - Mandarin Male:             zh-CN-YunxiNeural
//   - Vietnamese Female:         vi-VN-HoaiMyNeural
//   - Vietnamese Male:           vi-VN-NamMinhNeural
import crypto from 'node:crypto';
import WebSocket from 'ws';

const BASE_URL = 'speech.platform.bing.com/consumer/speech/synthesize/readaloud';
const TRUSTED_CLIENT_TOKEN = '6A5AA1D4EAFF4E9FB37E23D68491D6F4';
const SEC_MS_GEC_VERSION = '2-143.0.3650.75';
const WSS_BASE_URL = `wss://${BASE_URL}/edge/v1?TrustedClientToken=${TRUSTED_CLIENT_TOKEN}`;
const WIN_EPOCH = 11644473600;

const SHA256_INITIAL = [
  0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
  0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
];
const SHA256_STATE = [
  0xfd9fbea2, 0x91243ce7, 0xbe499094, 0xcd2e1e0a,
  0x6c006f49, 0x04bd35ab, 0xfeb0a7e4, 0x03effbd2,
];
const SHA256_SCHEDULE = [
  0xeb24bf9e, 0x1558691f, 0xa0c09ee2, 0x0cfa32ba, 0xa622ee8c, 0xd1dd9491, 0xc0dd25a0,
  0xf9e70ab6, 0xf0c31573, 0x7058ce4e, 0x7188e606, 0x00e5ab33, 0xd258b060, 0x72766564,
];
const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];
const SHA256_ADJ = 0xc9dc06a7;
const SHA256_BLOCK_K = [...SHA256_K.slice(0, 14), SHA256_ADJ, ...SHA256_K.slice(15)];
const SIGMA0_ADJ = 0x059c0b80;
const SIGMA1_ADJ = 0x000b92c0;

const CS64_COEFFS = [
  [0xe82e91b1, 0xb32700d0], [0x44de24c6, 0x88dff51d], [0x3beb65bc, 0x29514038], [0xc89c5933, 0xb328cbdf],
  [0x8d1ec211, 0xd405b4d5], [0x314ef5d5, 0x26e55f3c], [0xe92491b1, 0x607801c6], [0xf0a5b9d5, 0x82b2c1fb],
  [0x06064cf3, 0xfa51a3da], [0xda79fa60, 0x207cc464], [0xbed20560, 0x3c3c74f3], [0x89f9c9f8, 0xd2d14b61],
  [0x35fa38c6, 0xbb04a2c1], [0xcb49e3c6, 0xc5626167],
];
const CS64_FACTOR = 0x82893933;
const CS64_ADJ0 = 0xf2f90b1a;
const CS64_ADJ1 = 0x0b1a0000;

const rotr = (v, n) => ((v >>> n) | (v << (32 - n))) >>> 0;
const rol16 = (v) => (((v << 16) | (v >>> 16)) >>> 0);
const s0 = (v) => (rotr(v, 7) ^ rotr(v, 18) ^ (v >>> 3)) >>> 0;
const s1 = (v) => (rotr(v, 17) ^ rotr(v, 19) ^ (v >>> 10)) >>> 0;

function expandSchedule(w, start = 16) {
  for (let i = start; i < 64; i++) {
    w[i] = (s1(w[i - 2]) + w[i - 7] + s0(w[i - 15]) + w[i - 16]) >>> 0;
  }
}

function sha256Rounds(state, w, firstRound = 0) {
  let [a, b, c, d, e, f, g, h] = state;
  const K = firstRound === 14 ? SHA256_BLOCK_K : SHA256_K;
  for (let i = firstRound; i < 64; i++) {
    const S1 = (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) >>> 0;
    const ch = (g ^ (e & (f ^ g))) >>> 0;
    const t1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
    const S0 = (rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) >>> 0;
    const maj = ((a & b) | (c & (a | b))) >>> 0;
    const t2 = (S0 + maj) >>> 0;
    h = g; g = f; f = e; e = (d + t1) >>> 0;
    d = c; c = b; b = a; a = (t1 + t2) >>> 0;
  }
  return [a, b, c, d, e, f, g, h];
}

function sha256Digest(buf) {
  const wInit = new Array(64).fill(0);
  wInit[14] = (buf[0] << 16) | (buf[1] << 8) | buf[2];
  wInit[15] = ((buf[3] << 24) | (buf[4] << 16) | (buf[5] << 8) | buf[6]) >>> 0;
  for (let i = 16; i < 30; i++) {
    let val = SHA256_SCHEDULE[i - 16];
    if (i - 2 >= 14) {
      val = (val + (i === 16 ? ((s1(wInit[i - 2]) ^ SIGMA1_ADJ) >>> 0) : s1(wInit[i - 2]))) >>> 0;
    }
    if (i - 7 >= 14) val = (val + wInit[i - 7]) >>> 0;
    if (i - 15 >= 14) {
      val = (val + (i === 29 ? ((s0(wInit[i - 15]) ^ SIGMA0_ADJ) >>> 0) : s0(wInit[i - 15]))) >>> 0;
    }
    wInit[i] = val >>> 0;
  }
  wInit[30] = (
    s1(wInit[28]) + wInit[23] + s0(wInit[15]) + wInit[14] + SHA256_ADJ - SHA256_K[14]
  ) >>> 0;
  expandSchedule(wInit, 31);
  const workInit = sha256Rounds(SHA256_STATE, wInit, 14);
  let state = SHA256_INITIAL.map((x, i) => (x + workInit[i]) >>> 0);

  const totalLen = 57 + buf.length;
  const tail = buf.subarray(7);
  const padZeroCount = ((55 - totalLen) % 64 + 64) % 64;
  const padded = Buffer.alloc(tail.length + 1 + padZeroCount + 8);
  tail.copy(padded, 0);
  padded[tail.length] = 0x80;
  padded.writeBigUInt64BE(BigInt(totalLen) * 8n, padded.length - 8);

  for (let off = 0; off < padded.length; off += 64) {
    const w = new Array(64);
    for (let i = 0; i < 16; i++) w[i] = padded.readUInt32BE(off + i * 4);
    expandSchedule(w, 16);
    const work = sha256Rounds(state, w, 0);
    state = state.map((x, i) => (x + work[i]) >>> 0);
  }
  const out = Buffer.alloc(32);
  state.forEach((x, i) => out.writeUInt32BE(x, i * 4));
  return out;
}

function cs64Digest(data, digest) {
  const keyA = (digest.readUInt32LE(0) | 1) >>> 0;
  const keyB = (digest.readUInt32LE(4) | 1) >>> 0;
  const fA = Math.imul(keyA, CS64_FACTOR) >>> 0;
  const fB = Math.imul(keyB, CS64_FACTOR) >>> 0;
  const terms = CS64_COEFFS.map(([c], i) => Math.imul(c, i % 2 === 0 ? fA : fB) >>> 0);
  const offsets = CS64_COEFFS.map(([, o]) => o >>> 0);

  const prefixed = Buffer.concat([Buffer.from([0]), data]);
  const padLen = (4 - (prefixed.length % 4)) % 4;
  const buf = padLen ? Buffer.concat([prefixed, Buffer.alloc(padLen)]) : prefixed;
  let wordCount = buf.length / 4;
  const words = [];
  for (let i = 0; i < wordCount; i++) words.push(buf.readUInt32LE(i * 4));
  if (words.length % 2 === 1) words.push(0);

  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    let term = Math.imul(w, i % 2 === 0 ? keyA : keyB) >>> 0;
    let offset = Math.imul(rol16(w), i % 2 === 0 ? 0xef0569fb : 0xc31713db) >>> 0;
    if (i === 0) {
      term = (term + Math.imul(CS64_ADJ0, fA)) >>> 0;
      offset = (offset + CS64_ADJ1) >>> 0;
    }
    terms.push(term);
    offsets.push(offset);
  }

  let swapAcc = 0, swapLast = 0, state = 0, acc = 0;
  for (let i = 0; i < terms.length; i += 2) {
    const x = terms[i], y = terms[i + 1];
    let t = rol16((offsets[i] + x) >>> 0);
    let q = Math.imul(t, 0x76f50f34) >>> 0;
    swapAcc = (swapAcc + Math.imul(rol16(q), 0xc3efea97) + q) >>> 0;
    t = rol16((offsets[i + 1] + y) >>> 0);
    q = Math.imul(t, 0x1881ce3c) >>> 0;
    swapLast = (Math.imul(rol16(q), 0x35bd1ec9) + q) >>> 0;
    swapAcc = (swapAcc + swapLast) >>> 0;

    state = (Math.imul(state, keyA) + x) >>> 0;
    state = Math.imul(rol16(state), 0xcf98b111) >>> 0;
    state = Math.imul(rol16(state), 0x87085b9f) >>> 0;
    state = Math.imul(rol16(state), 0x12ceb96d) >>> 0;
    state = Math.imul(rol16(state), 0x257e1d83) >>> 0;
    acc = (acc + state) >>> 0;

    t = (Math.imul(state, keyB) + y) >>> 0;
    t = Math.imul(rol16(t), 0xa27416f5) >>> 0;
    t = Math.imul(rol16(t), 0xd38396ff) >>> 0;
    t = Math.imul(rol16(t), 0x7c932b89) >>> 0;
    state = Math.imul(rol16(t), 0xbfa49f69) >>> 0;
    acc = (acc + state) >>> 0;
  }

  const out = Buffer.alloc(8);
  out.writeUInt32LE((swapLast ^ state) >>> 0, 0);
  out.writeUInt32LE((swapAcc ^ acc) >>> 0, 4);
  return out.toString('hex').toUpperCase();
}

let clockSkewSeconds = 0;

export function generateSecMsGecV2(unixSeconds = Date.now() / 1000 + clockSkewSeconds) {
  let ticks = Math.floor(unixSeconds + WIN_EPOCH);
  ticks -= ticks % 300;
  const ticksStr = (BigInt(ticks) * 10000000n).toString();
  const data = Buffer.from(`${ticksStr}${TRUSTED_CLIENT_TOKEN}`, 'ascii');
  const digest = sha256Digest(data);
  const cs64 = cs64Digest(data, digest);
  return `${cs64}-${digest.toString('hex').toUpperCase()}`;
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function pickEdgeVoice(lang, gender = 'female') {
  if (lang === 'vi') {
    return gender === 'male' ? 'vi-VN-NamMinhNeural' : 'vi-VN-HoaiMyNeural';
  }
  return gender === 'male' ? 'zh-CN-YunxiNeural' : 'zh-CN-XiaoxiaoNeural';
}

function runEdgeSynthesis(text, voice, xmlLang, ratePct = '+0%', timeoutMs = 5500) {
  return new Promise((resolve, reject) => {
    const connId = crypto.randomUUID().replace(/-/g, '');
    const gec = generateSecMsGecV2();
    const muid = crypto.randomBytes(16).toString('hex').toUpperCase();
    const url = `${WSS_BASE_URL}&ConnectionId=${connId}&Sec-MS-GEC=${gec}&Sec-MS-GEC-Version=${SEC_MS_GEC_VERSION}`;

    const ws = new WebSocket(url, {
      headers: {
        Pragma: 'no-cache',
        'Cache-Control': 'no-cache',
        Origin: 'chrome-extension://jdiccldimpdaibmpdkjnbmckianbfold',
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0',
        'Accept-Encoding': 'gzip, deflate, br, zstd',
        'Accept-Language': 'en-US,en;q=0.9',
        Cookie: `muid=${muid};`,
      },
      handshakeTimeout: 5000,
    });

    const audioChunks = [];
    let settled = false;
    const done = (err, buf) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      try {
        ws.close();
      } catch {
        // ignore
      }
      if (err) reject(err);
      else resolve(buf);
    };

    const timer = setTimeout(() => done(new Error('edge:timeout')), timeoutMs);

    ws.on('unexpected-response', (_req, res) => {
      const serverDate = res.headers?.date;
      if (serverDate) {
        const parsed = Date.parse(serverDate);
        if (Number.isFinite(parsed)) {
          clockSkewSeconds = parsed / 1000 - Date.now() / 1000;
        }
      }
      done(new Error(`edge:http_${res.statusCode}`));
    });

    ws.on('open', () => {
      const ts = new Date().toISOString();
      ws.send(
        `X-Timestamp:${ts}\r\n` +
          `Content-Type:application/json; charset=utf-8\r\n` +
          `Path:speech.config\r\n\r\n` +
          `{"context":{"synthesis":{"audio":{"metadataoptions":{"sentenceBoundaryEnabled":"false","wordBoundaryEnabled":"false"},"outputFormat":"audio-24khz-48kbitrate-mono-mp3"}}}}\r\n`
      );

      const reqId = crypto.randomUUID().replace(/-/g, '');
      const ssml =
        `<speak version='1.0' xmlns='http://www.w3.org/2001/10/synthesis' xml:lang='${xmlLang}'>` +
        `<voice name='${voice}'>` +
        `<prosody pitch='+0Hz' rate='${ratePct}' volume='+0%'>` +
        `${escapeXml(text)}` +
        `</prosody></voice></speak>`;

      ws.send(
        `X-RequestId:${reqId}\r\n` +
          `Content-Type:application/ssml+xml\r\n` +
          `X-Timestamp:${ts}\r\n` +
          `Path:ssml\r\n\r\n` +
          ssml
      );
    });

    ws.on('message', (data, isBinary) => {
      if (isBinary) {
        const buf = Buffer.isBuffer(data) ? data : Buffer.from(data);
        if (buf.length < 2) return;
        const headerLen = buf.readUInt16BE(0);
        const headerStr = buf.subarray(2, 2 + headerLen).toString('utf8');
        if (headerStr.includes('Path:audio')) {
          audioChunks.push(buf.subarray(2 + headerLen));
        }
      } else {
        const str = data.toString('utf8');
        if (str.includes('Path:turn.end')) {
          const merged = Buffer.concat(audioChunks);
          if (merged.length < 200) done(new Error('edge:empty_audio'));
          else done(null, merged);
        }
      }
    });

    ws.on('error', (err) => done(err));
    ws.on('close', () => {
      if (!settled) {
        const merged = Buffer.concat(audioChunks);
        if (merged.length >= 200) done(null, merged);
        else done(new Error('edge:closed_early'));
      }
    });
  });
}

export async function fetchEdgeNeuralMp3(text, lang, opts = {}) {
  const voice = pickEdgeVoice(lang, opts.gender || 'female');
  const xmlLang = lang === 'vi' ? 'vi-VN' : 'zh-CN';
  const rateNum = Number(opts.rate);
  let ratePct = '+0%';
  if (Number.isFinite(rateNum) && rateNum > 0) {
    const pct = Math.max(-40, Math.min(35, Math.round((rateNum - 1) * 100)));
    ratePct = `${pct >= 0 ? '+' : ''}${pct}%`;
  }

  try {
    return { mp3: await runEdgeSynthesis(text, voice, xmlLang, ratePct), voice };
  } catch (err) {
    const msg = String(err?.message || '');
    // One automatic retry on clock-skew 403 or transient WS drop/timeout
    if (msg.includes('http_403') || msg.includes('timeout') || msg.includes('closed_early')) {
      return { mp3: await runEdgeSynthesis(text, voice, xmlLang, ratePct), voice };
    }
    throw err;
  }
}
