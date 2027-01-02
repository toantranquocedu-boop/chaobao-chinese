// Vercel Serverless Function: /api/tts
// Studio-grade natural neural Mandarin (zh-CN) & Vietnamese (vi-VN) MP3 TTS.
// Primary: Microsoft Edge Neural TTS v2 (zero quota, natural tone sandhi & prosody):
//   - Mandarin:   zh-CN-XiaoxiaoNeural (female) / zh-CN-YunxiNeural (male)
//   - Vietnamese: vi-VN-HoaiMyNeural (female)   / vi-VN-NamMinhNeural (male)
// Fallback 1: Gemini 2.5 Flash Preview TTS (neural WAV, if GEMINI_API_KEY is set).
// Fallback 2: Google Translate TTS MP3 (last-resort safety net).
// Responses are cached at Vercel Edge CDN for 7 days.
import { fetchEdgeNeuralMp3 } from './_edgeTts.js';

function sanitizeForLang(raw, lang) {
  let text = String(raw || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}✨⭐🌟🎉🎁🔥📊💡⚠️✅❌🎯🙈👁]/gu, '')
    .replace(/[*_`#]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  // Strict language separation so Vietnamese voice NEVER mispronounces Mandarin/Hanzi
  if (lang === 'vi') {
    text = text
      .replace(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+/g, ' ')
      .replace(/\(\s*\)/g, '')
      .replace(/["'“”‘’]/g, '')
      .replace(/\s+([,.!?])/g, '$1')
      .replace(/\s{2,}/g, ' ')
      .trim();
  }

  return text.slice(0, 400);
}

async function fetchGoogleTtsMp3(text, lang) {
  const tl = lang === 'vi' ? 'vi' : 'zh-CN';
  const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${tl}&q=${encodeURIComponent(text.slice(0, 200))}`;
  const r = await fetch(url, {
    method: 'GET',
    signal: AbortSignal.timeout(8000),
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36',
    },
  });
  if (!r.ok) throw new Error(`gtts:${r.status}`);
  const buf = Buffer.from(await r.arrayBuffer());
  if (buf.length < 200) throw new Error('gtts:too_small');
  return buf;
}

function pcmToWav(pcmBuffer, sampleRate = 24000, numChannels = 1, bitsPerSample = 16) {
  const byteRate = (sampleRate * numChannels * bitsPerSample) / 8;
  const blockAlign = (numChannels * bitsPerSample) / 8;
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);
  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(numChannels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);
  return Buffer.concat([header, pcmBuffer]);
}

async function fetchGeminiTtsWav(apiKey, text, lang, gender = 'female') {
  const voiceName =
    lang === 'vi'
      ? (gender === 'male' ? 'Puck' : 'Zephyr')
      : (gender === 'male' ? 'Charon' : 'Kore');
  const prompt =
    lang === 'vi'
      ? `Đọc tự nhiên, truyền cảm đúng nguyên văn câu tiếng Việt sau (không thêm bớt): ${text}`
      : `请用自然亲切、标准的普通话朗读以下中文，注意声调变化和自然停顿，只读原文：${text}`;
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${encodeURIComponent(apiKey)}`;
  const apiRes = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(10000),
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName } },
        },
      },
    }),
  });
  if (!apiRes.ok) throw new Error(`gemini-tts:${apiRes.status}`);
  const data = await apiRes.json();
  const inline = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData;
  if (!inline?.data) throw new Error('gemini-tts:empty');
  const rawBuf = Buffer.from(inline.data, 'base64');
  const mime = String(inline.mimeType || 'audio/L16;codec=pcm;rate=24000');
  const m = mime.match(/rate=(\d+)/i);
  const rate = m ? Number(m[1]) : 24000;
  return {
    wav: mime.toLowerCase().includes('wav') ? rawBuf : pcmToWav(rawBuf, rate),
    voiceName,
  };
}

export default async function handler(req, res) {
  let rawText = '';
  let lang = 'zh';
  let gender = 'female';
  let rate = 1.0;

  if (req.method === 'GET') {
    rawText = String(req.query?.text || '');
    lang = String(req.query?.lang || 'zh').toLowerCase().startsWith('vi') ? 'vi' : 'zh';
    gender = String(req.query?.gender || 'female').toLowerCase() === 'male' ? 'male' : 'female';
    const r = Number(req.query?.rate);
    if (Number.isFinite(r) && r > 0) rate = Math.max(0.6, Math.min(1.35, r));
  } else if (req.method === 'POST') {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    rawText = String(body.text || '');
    lang = String(body.lang || 'zh').toLowerCase().startsWith('vi') ? 'vi' : 'zh';
    gender = String(body.gender || 'female').toLowerCase() === 'male' ? 'male' : 'female';
    const r = Number(body.rate);
    if (Number.isFinite(r) && r > 0) rate = Math.max(0.6, Math.min(1.35, r));
  } else {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  const text = sanitizeForLang(rawText, lang);
  if (!text) {
    return res.status(400).json({ error: 'empty_text' });
  }

  const errs = [];

  // Primary: Studio-grade Microsoft Edge Neural TTS (Xiaoxiao / Yunxi / HoaiMy / NamMinh)
  try {
    const { mp3, voice } = await fetchEdgeNeuralMp3(text, lang, { gender, rate });
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, immutable');
    res.setHeader('X-TTS-Provider', 'edge-neural');
    res.setHeader('X-TTS-Voice', voice);
    return res.status(200).send(mp3);
  } catch (err) {
    errs.push(`edge:${err instanceof Error ? err.message : 'err'}`);
  }

  // Fallback 1: Gemini neural TTS (if configured)
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (apiKey) {
    try {
      const { wav, voiceName } = await fetchGeminiTtsWav(apiKey, text, lang, gender);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'public, max-age=86400, s-maxage=604800, immutable');
      res.setHeader('X-TTS-Provider', 'gemini-neural');
      res.setHeader('X-TTS-Voice', voiceName);
      return res.status(200).send(wav);
    } catch (err) {
      errs.push(`gemini:${err instanceof Error ? err.message : 'err'}`);
    }
  }

  // Fallback 2: Google Translate TTS MP3 (last-resort safety net, short cache so neural recovers quickly)
  try {
    const mp3 = await fetchGoogleTtsMp3(text, lang);
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    res.setHeader('X-TTS-Provider', 'gtts-mp3');
    return res.status(200).send(mp3);
  } catch (err) {
    errs.push(`gtts:${err instanceof Error ? err.message : 'err'}`);
  }

  return res.status(502).json({
    error: 'tts_failed',
    detail: errs.join(' | '),
  });
}
