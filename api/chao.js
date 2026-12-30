// Vercel Serverless Function: /api/chao
// Keeps GEMINI_API_KEY strictly on the server so every device (phone/iPad/PC)
// opening https://chaobao-chinese.vercel.app gets fast live Gemini AI tutoring securely.

const DEFAULT_SUGGESTIONS = [
  { hanzi: '你好！', pinyin: 'Nǐ hǎo!', meaning: 'Xin chào!' },
  { hanzi: '我喜欢熊猫！', pinyin: 'Wǒ xǐhuan xióngmāo!', meaning: 'Tớ thích gấu trúc!' },
  { hanzi: '我今天很开心！', pinyin: 'Wǒ jīntiān hěn kāixīn!', meaning: 'Hôm nay tớ rất vui!' },
];

const MODEL_CANDIDATES = [
  'gemini-3.1-flash-lite',
  'gemini-flash-lite-latest',
  'gemini-flash-latest',
];

async function callGeminiFast(apiKey, promptText, temperature = 0.7) {
  let lastErr = '';
  for (const model of MODEL_CANDIDATES) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: promptText }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature,
            maxOutputTokens: 360,
          },
        }),
      });
      if (!res.ok) {
        const errSnippet = await res.text().catch(() => '');
        lastErr = `${model}:${res.status}:${errSnippet.slice(0, 80)}`;
        if (res.status === 400 || res.status === 404 || res.status === 429 || res.status >= 500) {
          continue;
        }
        continue;
      }
      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!rawText) {
        lastErr = `${model}:empty`;
        continue;
      }
      return { model, parsed: JSON.parse(rawText) };
    } catch (err) {
      lastErr = `${model}:${err instanceof Error ? err.message : 'err'}`;
    }
  }
  throw new Error(lastErr || 'all_models_failed');
}

const DEEPSEEK_BASE_URL = (
  process.env.DEEPSEEK_BASE_URL || 'https://viettelai.vn/model-as-a-service/v1'
).replace(/\/+$/, '');
const DEEPSEEK_MODELS = [
  'DeepSeek-V4-Flash',
  'Qwen3-32B-FP8',
  'Qwen3.8-27B',
];

function extractJsonObject(rawText) {
  const cleaned = String(rawText || '')
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();
  const start = cleaned.indexOf('{');
  const end = cleaned.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('no_json_object');
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

async function callDeepSeekFallback(apiKey, promptText, temperature = 0.5, preferredModel = '') {
  let lastErr = '';
  const baseUrl = DEEPSEEK_BASE_URL.includes('api.deepseek.com')
    ? 'https://api.deepseek.com'
    : DEEPSEEK_BASE_URL;
  const endpoint = `${baseUrl}/chat/completions`;
  const modelList = preferredModel && DEEPSEEK_MODELS.includes(preferredModel)
    ? [preferredModel, ...DEEPSEEK_MODELS.filter((m) => m !== preferredModel)]
    : DEEPSEEK_MODELS;

  for (const model of modelList) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
        },
        signal: AbortSignal.timeout(15000),
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: 'You are a helpful AI tutor. Always reply with valid JSON only.' },
            { role: 'user', content: promptText },
          ],
          temperature,
          max_tokens: 450,
        }),
      });
      if (!res.ok) {
        const errSnippet = await res.text().catch(() => '');
        lastErr = `${model}:${res.status}:${errSnippet.slice(0, 80)}`;
        continue;
      }
      const data = await res.json();
      const rawText = data?.choices?.[0]?.message?.content || '';
      if (!rawText) {
        lastErr = `${model}:empty`;
        continue;
      }
      return { model, parsed: extractJsonObject(rawText) };
    } catch (err) {
      lastErr = `${model}:${err instanceof Error ? err.message : 'err'}`;
    }
  }
  throw new Error(lastErr || 'viettel_deepseek_failed');
}

async function callAiWithFallback(geminiKey, deepseekKey, promptText, temperature = 0.5, preferredModel = 'auto') {
  const pref = String(preferredModel || 'auto').trim();
  const preferViettel = pref && pref !== 'auto' && pref !== 'gemini';

  if (preferViettel && deepseekKey) {
    try {
      return await callDeepSeekFallback(deepseekKey, promptText, temperature, pref);
    } catch (viettelErr) {
      if (geminiKey) {
        return await callGeminiFast(geminiKey, promptText, temperature);
      }
      throw viettelErr;
    }
  }

  let geminiErr = null;
  if (geminiKey) {
    try {
      return await callGeminiFast(geminiKey, promptText, temperature);
    } catch (err) {
      geminiErr = err;
    }
  }
  if (deepseekKey) {
    return await callDeepSeekFallback(deepseekKey, promptText, temperature);
  }
  throw geminiErr || new Error('no_ai_key_configured');
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  const deepseekKey = (process.env.VIETTEL_AI_API_KEY || process.env.DEEPSEEK_API_KEY || '').trim();

  if (req.method === 'GET') {
    if (req.query?.viettelModels === '1' && deepseekKey) {
      try {
        const vr = await fetch(`${DEEPSEEK_BASE_URL}/models`, {
          headers: { Authorization: `Bearer ${deepseekKey}` },
          signal: AbortSignal.timeout(10000),
        });
        const vt = await vr.text();
        return res.status(200).json({ ok: vr.ok, status: vr.status, body: vt.slice(0, 1500) });
      } catch (err) {
        return res.status(200).json({ ok: false, error: err instanceof Error ? err.message : 'err' });
      }
    }
    if (req.query?.models === '1' && apiKey) {
      try {
        const mr = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`
        );
        const md = await mr.json();
        const names = (md.models || [])
          .filter((m) => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
          .map((m) => String(m.name || '').replace(/^models\//, ''))
          .slice(0, 25);
        return res.status(200).json({ ok: true, configured: true, deepseekConfigured: Boolean(deepseekKey), models: names });
      } catch {
        return res.status(200).json({ ok: true, configured: true, deepseekConfigured: Boolean(deepseekKey), models: [] });
      }
    }
    return res.status(200).json({
      ok: true,
      configured: Boolean(apiKey || deepseekKey),
      geminiConfigured: Boolean(apiKey),
      deepseekConfigured: Boolean(deepseekKey),
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'method_not_allowed' });
  }

  if (!apiKey && !deepseekKey) {
    return res.status(503).json({
      error: 'not_configured',
      message: 'Neither GEMINI_API_KEY nor DEEPSEEK_API_KEY is set on Vercel yet.',
    });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const mode = String(body.mode || 'chat');
    const childName = String(body.childName || 'Khôi Nguyên').trim().slice(0, 40);

    // Custom Endless AI Mini-Lesson Generator
    if (mode === 'lesson') {
      const topic = String(body.topic || 'Khủng long').trim().slice(0, 80);
      const level = String(body.level || 'HSK 1–3').trim().slice(0, 20);
      const lessonPrompt = `Bạn là giáo viên tiếng Trung vui tính dạy bé trai Việt Nam tên "${childName}" (trình độ ${level}).
Hãy tạo 1 bài học mini tiếng Trung thú vị về chủ đề: "${topic}".
CHỈ trả về JSON đúng cấu trúc:
{
  "title": "Tên bài học tiếng Việt ngắn gọn hấp dẫn",
  "vocab": [
    { "hanzi": "từ 1", "pinyin": "có dấu thanh", "meaning": "nghĩa tiếng Việt", "emoji": "1 emoji", "tip": "mẹo nhớ ngắn" },
    { "hanzi": "từ 2", "pinyin": "có dấu thanh", "meaning": "nghĩa tiếng Việt", "emoji": "1 emoji", "tip": "mẹo nhớ ngắn" },
    { "hanzi": "từ 3", "pinyin": "có dấu thanh", "meaning": "nghĩa tiếng Việt", "emoji": "1 emoji", "tip": "mẹo nhớ ngắn" }
  ],
  "dialogue": [
    { "speaker": "ChaoBao", "hanzi": "câu 1", "pinyin": "có dấu thanh", "meaning": "nghĩa tiếng Việt" },
    { "speaker": "${childName}", "hanzi": "câu 2", "pinyin": "có dấu thanh", "meaning": "nghĩa tiếng Việt" },
    { "speaker": "ChaoBao", "hanzi": "câu 3", "pinyin": "có dấu thanh", "meaning": "nghĩa tiếng Việt" }
  ],
  "quiz": {
    "questionVi": "Câu hỏi trắc nghiệm vui về từ vừa học",
    "options": ["đáp án 1", "đáp án 2", "đáp án 3"],
    "correctIndex": 0
  },
  "speakHanzi": "Câu ngắn để bé đọc to theo mẫu",
  "speakPinyin": "Pinyin câu đó",
  "speakMeaning": "Nghĩa tiếng Việt câu đó"
}`;
      const { model, parsed } = await callAiWithFallback(apiKey, deepseekKey, lessonPrompt, 0.75);
      return res.status(200).json({ ...parsed, source: 'gemini', modelUsed: model });
    }

    const userText = String(body.userText || '').trim().slice(0, 600);
    const hskLevel = String(body.hskLevel || 'HSK 2→3').trim().slice(0, 24);
    const preferredModel = String(body.preferredModel || 'auto').trim().slice(0, 48);
    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];

    if (!userText) {
      return res.status(400).json({ error: 'empty_text' });
    }

    const levelGuidance =
      hskLevel === 'HSK 2→3'
        ? 'Bé đang tiệm cận HSK 3: hãy ưu tiên câu ghép ngắn có từ nối HSK 3 (因为...所以..., 虽然...但是..., A比B..., 先...然后..., 一边...一边..., 如果...), khen bé và sửa ngữ pháp sát chuẩn HSK 3!'
        : hskLevel === 'HSK 1'
          ? 'Dùng câu đơn siêu ngắn, từ vựng HSK 1 cơ bản nhất.'
          : hskLevel === 'HSK 2'
            ? 'Dùng từ vựng và mẫu câu đời sống HSK 2 rõ ràng, dễ hiểu.'
            : 'Có thể dùng câu dài hơn, thêm từ vựng mở rộng và thành ngữ vui HSK 4–5.';

    const recentHistory = history
      .map((m) => `${m.sender === 'kid' ? childName : 'CHAO'}: ${String(m.hanzi || '').slice(0, 200)}`)
      .join('\n');

    const systemPrompt = `Bạn là gia sư AI gấu trúc CHAO dạy tiếng Trung (${hskLevel}) cho bé Việt Nam "${childName}".
${levelGuidance}
Trả JSON ngắn gọn để phản hồi siêu nhanh:
1. "hanzi": 1 câu đáp ngắn + 1 câu hỏi dễ bằng tiếng Trung giản thể (100% tiếng Trung, KHÔNG trộn chữ Việt).
2. "pinyin": Pinyin có dấu thanh của "hanzi".
3. "meaning": Nghĩa tiếng Việt ngắn.
4. "analysis":
   - "score": 60-100 (đúng/hay: 90-100; sai/thiếu/lẫn tiếng Việt: 60-85).
   - "praise": 1 câu ngắn khen hoặc góp ý. BẮT BUỘC 100% TIẾNG VIỆT THUẦN (CẤM chữ Hán, CẤM Pinyin).
   - "betterHanzi": CHỈ điền câu tiếng Trung mẫu chuẩn nếu bé nói SAI hoặc nói tiếng Việt; nếu bé nói ĐÚNG rồi thì để chuỗi rỗng "". TUYỆT ĐỐI KHÔNG copy câu trả lời của CHAO vào đây!
   - "betterPinyin": Pinyin của betterHanzi (rỗng nếu betterHanzi rỗng).
   - "tipVi": 1 mẹo ngắn bằng tiếng Việt (≤ 18 từ).
5. "suggestions": 3 gợi ý ngắn để bé trả lời tiếp.

Lịch sử: ${recentHistory || '(mới)'}
Bé nói: ${userText}`;

    const { model, parsed } = await callAiWithFallback(apiKey, deepseekKey, systemPrompt, 0.5, preferredModel);
    if (!parsed || !parsed.hanzi) {
      return res.status(502).json({ error: 'invalid_ai_json' });
    }

    // Double-safety: strip any Hanzi leaked into Vietnamese-only praise before sending to client
    const cleanPraiseVi = parsed.analysis?.praise
      ? String(parsed.analysis.praise)
          .replace(/[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]+/g, ' ')
          .replace(/["'“”‘’]/g, '')
          .replace(/\s{2,}/g, ' ')
          .trim()
      : '';

    const rawReplyClean = String(parsed.hanzi).replace(/[\s，。！？,.!?]/g, '');
    const rawBetter = parsed.analysis?.betterHanzi ? String(parsed.analysis.betterHanzi).trim() : '';
    const rawBetterClean = rawBetter.replace(/[\s，。！？,.!?]/g, '');
    // Never treat AI's own reply as the kid's "corrected sentence"
    const validBetterHanzi =
      rawBetter && rawBetterClean !== rawReplyClean ? rawBetter : undefined;

    return res.status(200).json({
      hanzi: String(parsed.hanzi),
      pinyin: String(parsed.pinyin || ''),
      meaning: String(parsed.meaning || ''),
      analysis:
        parsed.analysis && cleanPraiseVi
          ? {
              score: typeof parsed.analysis.score === 'number' ? parsed.analysis.score : 88,
              praise: cleanPraiseVi,
              betterHanzi: validBetterHanzi,
              betterPinyin: validBetterHanzi && parsed.analysis.betterPinyin ? String(parsed.analysis.betterPinyin) : undefined,
              tipVi: parsed.analysis.tipVi ? String(parsed.analysis.tipVi) : undefined,
            }
          : undefined,
      modelUsed: model,
      source: 'gemini',
      suggestions:
        Array.isArray(parsed.suggestions) && parsed.suggestions.length > 0
          ? parsed.suggestions.slice(0, 3)
          : DEFAULT_SUGGESTIONS,
    });
  } catch (err) {
    return res.status(502).json({
      error: 'server_error',
      message: err instanceof Error ? err.message : 'Unknown error',
    });
  }
}
