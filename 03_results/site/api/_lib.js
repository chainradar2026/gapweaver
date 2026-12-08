// 서버 함수들이 함께 쓰는 Claude 연결 도구. 파일 이름이 _로 시작하면 Vercel이 주소로 공개하지 않는다.
// API 키는 코드에 넣지 않는다. Vercel 환경변수 ANTHROPIC_API_KEY에서 SDK가 자동으로 읽는다.
const sdk = require("@anthropic-ai/sdk");
const Anthropic = sdk.default || sdk;

// 가장 저렴한 Claude Haiku 5.5를 기본으로 쓴다. Vercel 환경변수 ANTHROPIC_MODEL로 바꿀 수 있다.
const MODEL = process.env.ANTHROPIC_MODEL || "claude-haiku-5-5";

// "claude-haiku-5-5" → "Claude Haiku 5.5"
function modelLabel(id) {
  const m = /^claude-([a-z]+)-(\d+)(?:-(\d+))?/.exec(id || "");
  if (!m) return id || "";
  const name = m[1].charAt(0).toUpperCase() + m[1].slice(1);
  return "Claude " + name + " " + m[2] + (m[3] ? "." + m[3] : "");
}

function str(v, max) {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function readBody(req) {
  let body = req.body;
  if (typeof body === "string") {
    try { body = JSON.parse(body); } catch (e) { body = null; }
  }
  return body && typeof body === "object" ? body : null;
}

// 공통 앞부분: 메서드와 키를 확인한다. 문제가 있으면 응답을 보내고 false를 돌려준다.
function guard(req, res) {
  if (req.method === "GET") {
    res.status(200).json({ model: MODEL, label: modelLabel(MODEL) });
    return false;
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    res.status(405).json({ error: "POST 요청만 받아요." });
    return false;
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    res.status(500).json({ error: "서버에 API 키가 설정되지 않았어요. Vercel 환경변수 ANTHROPIC_API_KEY를 확인해 주세요." });
    return false;
  }
  return true;
}

let client = null;
function getClient() {
  if (!client) client = new Anthropic();
  return client;
}

// 응답의 글자 블록을 이어 붙인다.
function textOf(response) {
  return response.content.filter(b => b.type === "text").map(b => b.text).join("").trim();
}

// Claude 호출 오류를 사용자에게 보여 줄 말로 바꿔 응답한다.
function sendError(res, error) {
  console.error("Claude 호출 실패", error && error.status, String((error && error.message) || error).slice(0, 500));
  const msg = String((error && error.message) || "");
  if (error instanceof Anthropic.AuthenticationError) {
    return res.status(500).json({ error: "API 키가 올바르지 않아요. Vercel 환경변수 ANTHROPIC_API_KEY를 확인해 주세요." });
  }
  if (error instanceof Anthropic.NotFoundError) {
    return res.status(500).json({ error: "설정된 Claude 모델을 찾을 수 없어요. Vercel 환경변수 ANTHROPIC_MODEL을 확인해 주세요." });
  }
  if (error instanceof Anthropic.RateLimitError) {
    return res.status(429).json({ error: "요청이 많아요. 잠시 뒤 다시 시도해 주세요." });
  }
  if (error instanceof Anthropic.BadRequestError && /credit balance/i.test(msg)) {
    return res.status(402).json({ error: "Claude API 크레딧이 부족해요. Claude Console의 결제 화면에서 크레딧을 확인해 주세요." });
  }
  if (error instanceof Anthropic.BadRequestError && /pdf|document|url|fetch|download/i.test(msg)) {
    return res.status(400).json({ error: "논문 파일을 읽지 못했어요. PDF 파일이거나 PDF로 바로 열리는 주소인지 확인해 주세요." });
  }
  if (error instanceof Anthropic.APIError) {
    return res.status(502).json({ error: `AI 서버에서 오류가 났어요(오류 코드 ${error.status}). 잠시 뒤 다시 시도해 주세요.` });
  }
  return res.status(500).json({ error: "AI 처리 중 오류가 났어요." });
}

module.exports = { Anthropic, MODEL, modelLabel, str, readBody, guard, getClient, textOf, sendError };
