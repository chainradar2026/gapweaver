"use strict";
// 화면 구성에 쓰는 설정과 예시 데이터를 한곳에 모아 둔다.
const DATA = {
  axisPlaceholders: ["예: 정확도", "예: 연산 비용", "예: 적용 환경"],
  minPrior: 2, maxPrior: 6, defaultPrior: 3,
  maxPdfBytes: 3 * 1024 * 1024,
  // 시연용 가상 예시. 실제 논문이 아니며 수치를 넣지 않는다.
  sample: {
    axes: ["답변 정확도(환각)", "운영 비용", "최신 문서 반영"],
    prior: [
      { title: "[가상 예시] 논문 A: 사내 문서로 LLM 파인튜닝", method: "파인튜닝(사내 문서로 모델을 추가 학습시키는 기법)",
        summary: "사내 문서로 대형 언어 모델을 추가 학습시켜 사내 용어와 업무 맥락에 맞는 답변을 만들도록 한다. 답변의 용어는 자연스러워지지만 학습하지 않은 내용도 그럴듯하게 지어내는 문제가 남고, 문서가 바뀌면 다시 학습해야 한다.",
        cells: ["사내 용어에 맞게 답하지만, 모르는 내용도 그럴듯하게 지어냄", "추가 학습에 GPU 비용이 크게 듦", "문서가 바뀔 때마다 다시 학습해야 함"] },
      { title: "[가상 예시] 논문 B: 검색 증강 생성(RAG)", method: "RAG(질문과 관련된 문서를 먼저 찾아 함께 넣어 주는 기법)",
        summary: "질문이 들어오면 관련 사내 문서를 먼저 검색해 함께 넣어 주고, 모델이 그 문서를 근거로 답하게 한다. 재학습 없이 최신 문서를 반영할 수 있지만, 검색이 엉뚱한 문서를 가져오면 그 내용을 그대로 답에 옮긴다.",
        cells: ["찾은 문서를 근거로 답해 환각이 줄지만, 엉뚱한 문서를 찾으면 오답을 그대로 냄", "학습 비용은 없으나 검색용 벡터 DB를 운영해야 함", "문서를 추가하면 바로 반영됨"] },
      { title: "[가상 예시] 논문 C: 긴 컨텍스트에 문서 통째로 넣기", method: "긴 컨텍스트 프롬프트(관련 문서 전체를 질문과 함께 입력)",
        summary: "검색 없이 관련 문서 전체를 질문과 함께 긴 입력으로 넣는다. 구성이 단순하지만 문서가 길어지면 중간 내용을 놓치기 쉽고, 질문마다 입력이 길어 호출 비용이 커진다.",
        cells: ["문서 전체를 보고 답하지만, 문서가 길면 중간 내용을 놓침", "질문마다 입력이 길어 호출 비용이 큼", "넣는 문서만 바꾸면 반영됨"] }
    ],
    me: { title: "[가상 예시] 내 연구: 출처 검증 단계를 더한 경량 RAG", method: "RAG + 출처 검증(답변 문장마다 근거 문서와 대조해 근거 없는 문장을 걸러냄)",
      summary: "RAG로 만든 답변을 문장 단위로 나눠, 각 문장이 검색된 근거 문서와 맞는지 대조하는 출처 검증 단계를 더한다. 근거가 확인되지 않은 문장은 걸러내고 남은 문장에는 출처를 붙인다. 작은 모델과 필요한 문서 조각만 써서 운영 비용을 줄인다.",
      cells: ["근거가 확인된 문장만 남기고 출처를 함께 보여 줌", "작은 모델과 필요한 문서 조각만 써서 호출 비용을 줄임", "문서를 추가하면 바로 반영되고 출처도 갱신됨"],
      differentiator: "선행 연구는 답변이 문서에 근거하는지 스스로 확인하지 못하는 반면, 본 연구는 답변 문장마다 근거 문서와 대조해 근거 없는 문장을 걸러내고 출처를 함께 제시한다." }
  },
  // 실제 논문 예시: 선행 논문은 실제 arXiv 주소를 AI가 직접 읽어 채운다. 내 연구는 가상 논문이다.
  real: {
    urls: [
      "https://arxiv.org/abs/2106.09685",   // LoRA: Low-Rank Adaptation of Large Language Models
      "https://arxiv.org/abs/2005.11401",   // Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks
      "https://arxiv.org/abs/2307.03172"    // Lost in the Middle: How Language Models Use Long Contexts
    ],
    me: { title: "[가상 논문] CiteCheck-RAG: 문장 단위 출처 검증으로 환각을 줄이는 경량 검색 증강 생성",
      method: "RAG + 문장 단위 출처 검증(답변 문장마다 근거 문서와 대조해 근거 없는 문장을 걸러냄)",
      summary: "검색 증강 생성(RAG)으로 만든 답변을 문장 단위로 나눠, 각 문장이 검색된 근거 문서와 맞는지 대조하는 출처 검증 단계를 더한다. 근거가 확인되지 않은 문장은 걸러내고 남은 문장에는 출처를 붙여 보여 준다. 모델을 다시 학습시키지 않고 문서 추가만으로 최신 정보를 반영하며, 작은 모델과 필요한 문서 조각만 써서 운영 비용을 줄인다.",
      keyPoints: ["답변 문장마다 근거 문서와 대조해 근거 없는 문장을 제거", "남은 문장마다 출처 문서를 함께 표시", "모델 재학습 없이 문서 추가만으로 최신 정보 반영",
        "작은 모델과 필요한 문서 조각만 사용해 호출 비용 절감", "한계: 검색이 근거 문서를 찾지 못하면 답변이 짧아질 수 있음", "가상 논문이라 실험 결과 수치는 없음"],
      differentiator: "기존 연구는 파인튜닝, 검색 증강, 긴 입력 등으로 답변 품질을 높이려 했지만 답변이 문서에 근거하는지 스스로 확인하지 못한다. 반면 본 연구는 답변 문장마다 근거 문서와 대조해 근거 없는 문장을 걸러내고 출처를 함께 제시한다." }
  }
};

const STORAGE_KEY = "gapweaver:v1";
const $ = id => document.getElementById(id);
const isFile = location.protocol === "file:";
let modelName = "Claude";
const files = {};   // 논문별로 고른 PDF 파일(저장하지 않음)

function blankEntry(id, label, mine) {
  return { id, label, mine, title: "", method: "", summary: "", keyPoints: [], cells: ["", "", ""], url: "", differentiator: "" };
}

function emptyState() {
  const prior = [];
  for (let i = 1; i <= DATA.maxPrior; i++) prior.push(blankEntry("p" + i, "선행 논문 " + i, false));
  return { count: DATA.defaultPrior, axes: ["", "", ""], prior, me: blankEntry("me", "내 연구 (Proposed Method)", true) };
}

const visible = () => [...state.prior.slice(0, state.count), state.me];

// 저장된 값 중 알맞은 모양만 골라 담는다. 저장 공간을 쓸 수 없으면 빈 상태로 시작한다.
function loadState() {
  const s = emptyState();
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (!saved) return s;
    const str = v => (typeof v === "string" ? v : "");
    const n = Number(saved.count);
    if (n >= DATA.minPrior && n <= DATA.maxPrior) s.count = n;
    if (Array.isArray(saved.axes)) s.axes = s.axes.map((_, i) => str(saved.axes[i]));
    const byId = {};
    (Array.isArray(saved.entries) ? saved.entries : []).forEach(e => { if (e && e.id) byId[e.id] = e; });
    [...s.prior, s.me].forEach(entry => {
      const e = byId[entry.id];
      if (!e) return;
      ["title", "method", "summary", "url", "differentiator"].forEach(k => { entry[k] = str(e[k]); });
      if (Array.isArray(e.cells)) entry.cells = entry.cells.map((_, i) => str(e.cells[i]));
      if (Array.isArray(e.keyPoints)) entry.keyPoints = e.keyPoints.map(str).filter(Boolean).slice(0, 8);
    });
  } catch (err) { /* 저장된 값이 없거나 읽을 수 없음 */ }
  return s;
}

function saveState() {
  const status = $("save-status");
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      count: state.count, axes: state.axes,
      entries: [...state.prior, state.me].map(({ id, title, method, summary, keyPoints, cells, url, differentiator }) =>
        ({ id, title, method, summary, keyPoints, cells, url, differentiator }))
    }));
    const now = new Date();
    status.textContent = "자동 저장됨 · " + String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    status.classList.remove("off");
  } catch (err) {
    status.textContent = "이 브라우저에서는 자동 저장을 쓸 수 없어요. 새로고침하면 입력이 사라집니다.";
    status.classList.add("off");
  }
}

let state = loadState();

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else node.setAttribute(k, v);
  }
  (children || []).forEach(c => node.appendChild(c));
  return node;
}

// 상태 문구. busy이면 앞에 돌아가는 원을 붙인다.
function setStatus(id, msg, opt) {
  const s = $(id);
  if (!s) return;
  const o = opt || {};
  s.replaceChildren();
  if (o.busy) s.appendChild(el("span", { class: "spinner", "aria-hidden": "true" }));
  if (msg) s.appendChild(document.createTextNode(msg));
  s.classList.toggle("off", !!o.warn);
}

function field(id, labelText, value, placeholder, multiline, onInput, rows) {
  const input = el(multiline ? "textarea" : "input", { id, placeholder });
  if (multiline) input.rows = rows || 2; else input.type = "text";
  input.value = value;
  input.addEventListener("input", () => { onInput(input.value); render(); saveState(); });
  return el("div", {}, [el("label", { for: id, text: labelText }), input]);
}

const axisLabels = [];

function buildAxes() {
  const box = $("axes");
  state.axes.forEach((v, i) => {
    box.appendChild(field("axis" + i, "비교 축 " + (i + 1), v, DATA.axisPlaceholders[i], false,
      val => { state.axes[i] = val; updateAxisLabels(); }));
  });
}

// 논문 카드 맨 위: PDF 올리기 또는 주소 넣기 → AI로 분석
function sourceRow(entry) {
  const fileId = entry.id + "-file";
  const fileInput = el("input", { id: fileId, type: "file", accept: "application/pdf,.pdf", class: "file-input" });
  const fileName = el("span", { class: "file-name", text: files[entry.id] ? files[entry.id].name : "선택한 파일 없음" });
  fileInput.addEventListener("change", () => {
    const f = fileInput.files[0];
    if (f && f.size > DATA.maxPdfBytes) {
      setStatus(entry.id + "-status", "PDF가 3MB보다 커요. 논문 주소(arXiv 등)를 넣어 주세요.", { warn: true });
      fileInput.value = ""; return;
    }
    if (f) files[entry.id] = f; else delete files[entry.id];
    fileName.textContent = f ? f.name : "선택한 파일 없음";
    setStatus(entry.id + "-status", f ? "파일을 골랐어요. 'AI로 분석'을 누르세요. 파일이 주소보다 먼저 쓰입니다." : "");
  });
  const pick = el("label", { for: fileId, class: "file-btn", text: "PDF 올리기" });
  const url = el("input", { id: entry.id + "-url", type: "url", placeholder: "또는 논문 주소 (예: https://arxiv.org/abs/...)" });
  url.value = entry.url;
  url.addEventListener("input", () => { entry.url = url.value; saveState(); });
  const btn = el("button", { type: "button", id: entry.id + "-analyze", text: "AI로 분석" });
  btn.addEventListener("click", () => analyzeEntry(entry, true));
  return el("div", { class: "source" }, [
    el("div", { class: "source-row" }, [pick, fileInput, fileName]),
    el("p", { class: "send-note", text: "올린 파일은 분석을 위해 Claude API로 전송되며 저장되지 않습니다. 미공개 원고는 올리지 마세요." }),
    el("div", { class: "source-row" }, [el("label", { for: entry.id + "-url", class: "sr-only", text: "논문 주소" }), url, btn]),
    el("p", { class: "save-status", id: entry.id + "-status", "aria-live": "polite" })
  ]);
}

function buildPapers() {
  const box = $("papers");
  box.replaceChildren();
  axisLabels.length = 0;
  visible().forEach(entry => {
    const head = el("h3", { text: entry.label });
    if (entry.mine) head.appendChild(el("span", { class: "badge", text: "내 연구" }));
    const row2 = el("div", { class: "row2" }, [
      field(entry.id + "-title", "논문 제목 (또는 저자·연도)", entry.title, entry.mine ? "예: 내 논문 가제목" : "예: Kim et al., 2023", false,
        val => { entry.title = val; }),
      field(entry.id + "-method", "핵심 기법", entry.method, "한 줄로 적어 주세요", false, val => { entry.method = val; })
    ]);
    const summary = field(entry.id + "-summary", "핵심 요약", entry.summary, "논문의 문제·방법·결과를 짧게 (AI 분석 시 자동으로 채워져요)", true,
      val => { entry.summary = val; }, 3);
    summary.className = "full";
    const row3 = el("div", { class: "row3" });
    entry.cells.forEach((value, i) => {
      const wrap = field(entry.id + "-c" + i, "", value, "특징이나 한계", true, val => { entry.cells[i] = val; });
      axisLabels.push({ label: wrap.querySelector("label"), index: i });
      row3.appendChild(wrap);
    });
    const parts = [head, sourceRow(entry), row2, summary, row3];
    if (entry.mine) {
      const diff = field("me-diff", "내 연구의 차별점", entry.differentiator, "선행 연구와 무엇이 다른지 한두 문장으로 (비교 축 추천 시 비어 있으면 AI가 채워요)", true,
        val => { entry.differentiator = val; }, 2);
      diff.className = "full";
      parts.push(diff);
    }
    box.appendChild(el("div", { class: "paper" + (entry.mine ? " mine" : "") }, parts));
  });
  updateAxisLabels();
}

function updateAxisLabels() {
  axisLabels.forEach(({ label, index }) => {
    const name = state.axes[index].trim();
    label.textContent = (name ? name : "비교 축 " + (index + 1)) + " — 특징·한계";
  });
}

function cell(text) {
  const t = text.trim();
  return t ? el("td", {}, [el("span", { class: "cell", text: t })]) : el("td", { class: "empty", text: "—" });
}

function render() {
  const box = $("matrix");
  box.replaceChildren();
  const missing = state.axes.map((a, i) => a.trim() ? null : i + 1).filter(Boolean);
  $("copy-md-btn").disabled = missing.length > 0;
  $("copy-html-btn").disabled = missing.length > 0;
  if (missing.length) {
    box.appendChild(el("p", { class: "notice", text: "비교 축 " + missing.join(", ") + "번을 채우면 비교표가 만들어집니다. 논문을 분석한 뒤 '논문으로 비교 축 추천'을 눌러도 됩니다." }));
    return;
  }
  const headRow = el("tr", {}, [
    el("th", { scope: "col", text: "논문" }),
    el("th", { scope: "col", text: "핵심 기법" }),
    ...state.axes.map(a => el("th", { scope: "col", text: a.trim() }))
  ]);
  const rows = visible().map(entry => {
    const th = el("th", { scope: "row" }, [document.createTextNode(entry.title.trim() || entry.label)]);
    if (entry.mine) th.appendChild(el("span", { class: "badge", text: "내 연구" }));
    return el("tr", { class: entry.mine ? "mine" : "" }, [th, cell(entry.method), ...entry.cells.map(cell)]);
  });
  const diff = state.me.differentiator.trim();
  rows.push(el("tr", { class: "diff" }, [
    el("th", { scope: "row", text: "내 연구의 차별점" }),
    diff ? el("td", { colspan: "4" }, [el("span", { class: "cell", text: diff })]) : el("td", { colspan: "4", class: "empty", text: "— (내 연구 카드의 '차별점' 칸을 채우면 여기에 보입니다)" })
  ]));
  const table = el("table", {}, [el("thead", {}, [headRow]), el("tbody", {}, rows)]);
  box.appendChild(el("div", { class: "table-scroll" }, [table]));

  const withSummary = visible().filter(e => e.summary.trim());
  if (withSummary.length) {
    box.appendChild(el("h3", { class: "sum-title", text: "논문별 핵심 요약" }));
    box.appendChild(el("div", { class: "summaries" }, withSummary.map(e =>
      el("div", { class: "sum" + (e.mine ? " mine" : "") }, [el("b", { text: e.title.trim() || e.label }), el("p", { class: "cell", text: e.summary.trim() })]))));
  }
}

function buildAll() {
  $("axes").replaceChildren();
  $("prior-count").value = String(state.count);
  buildAxes();
  buildPapers();
  render();
}

// ---- 서버 호출 ----
async function postJSON(path, payload) {
  const res = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "요청을 처리하지 못했어요. 잠시 뒤 다시 시도해 주세요.");
  if (data.model) { modelName = data.model; showModel(); }
  return data;
}

function showModel() { $("model-name").textContent = modelName; }

function readAsBase64(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result).split(",")[1] || "");
    r.onerror = () => reject(new Error("파일을 읽지 못했어요."));
    r.readAsDataURL(file);
  });
}

// 논문 한 편을 AI로 분석해 제목·핵심 기법·요약(축이 있으면 칸까지)을 채운다. 성공하면 true.
async function analyzeEntry(entry, askFirst) {
  const sid = entry.id + "-status";
  if (isFile) { setStatus(sid, "AI 분석은 배포된 주소(Vercel)에서만 동작해요.", { warn: true }); return false; }
  const file = files[entry.id];
  const url = entry.url.trim();
  if (!file && !url) { setStatus(sid, "PDF를 올리거나 논문 주소를 먼저 넣어 주세요.", { warn: true }); return false; }
  const filled = entry.method.trim() || entry.summary.trim() || entry.cells.some(c => c.trim());
  if (askFirst && filled && !confirm("AI 분석 결과로 이 논문의 핵심 기법·요약·비교 칸을 새로 채울까요?\n지금 적힌 내용은 바뀝니다.")) return false;
  const btn = $(entry.id + "-analyze");
  if (btn) btn.disabled = true;
  setStatus(sid, modelName + "가 논문을 읽고 있어요… (보통 10~40초)", { busy: true });
  try {
    const source = file ? { type: "pdf", data: await readAsBase64(file) } : { type: "url", url };
    const axes = state.axes.every(a => a.trim()) ? state.axes.map(a => a.trim()) : null;
    const d = await postJSON("api/analyze", { action: "paper", source, title: entry.title.trim(), axes });
    const typed = entry.title.trim();
    entry.title = d.title; entry.method = d.method; entry.summary = d.summary; entry.keyPoints = d.keyPoints || [];
    if (d.cells) entry.cells = d.cells;
    buildPapers(); render(); saveState();
    const renamed = typed && typed !== d.title ? " 입력한 제목과 달라 논문에 적힌 제목으로 바꿨어요." : "";
    setStatus(sid, modelName + "로 분석을 마쳤어요." + renamed + (d.cells ? "" : " 비교 축을 정하면 칸도 채울 수 있어요."));
    return true;
  } catch (err) {
    setStatus(sid, err.message || "분석하지 못했어요.", { warn: true });
    return false;
  } finally {
    const b = $(entry.id + "-analyze");
    if (b) b.disabled = false;
  }
}

// 논문들의 요약을 보고 비교 축 3개를 추천받아 축과 칸을 채운다.
async function recommendAxes(askFirst) {
  const sid = "axes-status";
  if (isFile) { setStatus(sid, "비교 축 추천은 배포된 주소(Vercel)에서만 동작해요.", { warn: true }); return false; }
  const list = visible();
  if (list.some(e => !e.method.trim() && !e.summary.trim())) {
    setStatus(sid, "핵심 기법이나 요약이 빈 논문이 있어요. 각 논문을 'AI로 분석'하거나 직접 적어 주세요.", { warn: true }); return false;
  }
  const filled = state.axes.some(a => a.trim()) || list.some(e => e.cells.some(c => c.trim()));
  if (askFirst && filled && !confirm("추천받은 비교 축으로 바꾸고, 표의 칸도 새로 채울까요?\n지금 적힌 축과 칸 내용은 바뀝니다.")) return false;
  const btn = $("axes-btn");
  btn.disabled = true;
  setStatus(sid, modelName + "가 논문들을 비교해 축을 고르고 있어요…", { busy: true });
  try {
    const d = await postJSON("api/analyze", { action: "axes", papers: list.map(({ title, method, summary, keyPoints, mine, differentiator }) =>
      ({ title: title.trim(), method: method.trim(), summary: summary.trim(), keyPoints, mine, differentiator: differentiator.trim() })) });
    state.axes = d.axes;
    list.forEach((e, i) => { if (d.rows[i]) e.cells = d.rows[i]; });
    if (!state.me.differentiator.trim() && d.differentiator) state.me.differentiator = d.differentiator;
    buildAll(); saveState();
    setStatus(sid, modelName + "가 비교 축 3개를 추천하고 표의 칸을 채웠어요. 마음에 들지 않으면 직접 고쳐 쓰세요.");
    return true;
  } catch (err) {
    setStatus(sid, err.message || "추천하지 못했어요.", { warn: true });
    return false;
  } finally {
    btn.disabled = false;
  }
}

$("axes-btn").addEventListener("click", () => recommendAxes(true));

$("prior-count").addEventListener("change", e => {
  const n = Number(e.target.value);
  if (n >= DATA.minPrior && n <= DATA.maxPrior) { state.count = n; buildPapers(); render(); saveState(); }
});

$("reset-btn").addEventListener("click", () => {
  if (!confirm("입력한 비교 축과 논문 정보를 모두 지울까요?\n지운 내용은 되돌릴 수 없습니다.")) return;
  try { localStorage.removeItem(STORAGE_KEY); } catch (err) { /* 저장 공간을 쓸 수 없음 */ }
  Object.keys(files).forEach(k => delete files[k]);
  state = emptyState();
  buildAll();
  setDraft("");
  setStatus("gen-status", "");
  setStatus("axes-status", "");
  const status = $("save-status");
  status.textContent = "초기화했습니다. 새로 입력한 내용은 다시 자동으로 저장됩니다.";
  status.classList.remove("off");
});

// ---- 복사 ----
function tableRows() {
  return visible().map(e => ({
    name: (e.title.trim() || e.label) + (e.mine ? " (내 연구)" : ""),
    mine: e.mine,
    values: [e.method, ...e.cells].map(v => v.trim() || "—")
  }));
}

function toMarkdown() {
  const md = s => s.replace(/\|/g, "\\|").replace(/\r?\n/g, "<br>");
  const head = ["논문", "핵심 기법", ...state.axes.map(a => a.trim())];
  const lines = ["| " + head.map(md).join(" | ") + " |", "|" + head.map(() => " --- ").join("|") + "|"];
  tableRows().forEach(r => {
    const name = r.mine ? "**" + md(r.name) + "**" : md(r.name);
    lines.push("| " + [name, ...r.values.map(md)].join(" | ") + " |");
  });
  const diff = state.me.differentiator.trim();
  if (diff) lines.push("", "**내 연구의 차별점**: " + diff.replace(/\r?\n/g, " "));
  return lines.join("\n");
}

function toHTML() {
  const h = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/\r?\n/g, "<br>");
  const head = ["논문", "핵심 기법", ...state.axes.map(a => a.trim())];
  const out = ["<table>", "  <thead>", "    <tr>" + head.map(c => "<th>" + h(c) + "</th>").join("") + "</tr>", "  </thead>", "  <tbody>"];
  tableRows().forEach(r => {
    const name = r.mine ? "<strong>" + h(r.name) + "</strong>" : h(r.name);
    out.push("    <tr>" + ["<th>" + name + "</th>", ...r.values.map(v => "<td>" + h(v) + "</td>")].join("") + "</tr>");
  });
  const diff = state.me.differentiator.trim();
  if (diff) out.push("    <tr><th>내 연구의 차별점</th><td colspan=\"4\">" + h(diff) + "</td></tr>");
  out.push("  </tbody>", "</table>");
  return out.join("\n");
}

async function copyText(text, statusId, doneMsg) {
  let ok = false;
  try {
    await navigator.clipboard.writeText(text);
    ok = true;
  } catch (err) {
    // 클립보드 API를 쓸 수 없는 환경을 위한 대체 방법
    const ta = el("textarea", {});
    ta.value = text;
    ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
    ta.remove();
  }
  setStatus(statusId, ok ? doneMsg : "복사하지 못했어요. 직접 선택해서 복사해 주세요.", { warn: !ok });
}

$("copy-md-btn").addEventListener("click", () => copyText(toMarkdown(), "copy-status", "Markdown 표를 복사했어요."));
$("copy-html-btn").addEventListener("click", () => copyText(toHTML(), "copy-status", "HTML 표를 복사했어요."));

// ---- Related Work 문단 생성 ----
let draftText = "";
let draftLang = "ko";

function setDraft(text) {
  draftText = text;
  const box = $("draft");
  box.textContent = text;
  box.hidden = !text;
  $("copy-draft-md-btn").disabled = !text;
  $("copy-draft-txt-btn").disabled = !text;
  $("draft-copy-status").textContent = "";
}

const hasContent = e => !!(e.title.trim() || e.method.trim() || e.summary.trim() || e.cells.some(c => c.trim()));

$("gen-btn").addEventListener("click", async () => {
  if (state.axes.some(a => !a.trim())) { setStatus("gen-status", "비교 축 3개를 먼저 모두 채워 주세요.", { warn: true }); return; }
  const filled = state.prior.slice(0, state.count).filter(hasContent);
  const mine = state.me;
  if (filled.length < 2) { setStatus("gen-status", "선행 논문을 2편 이상 입력해 주세요.", { warn: true }); return; }
  if (!hasContent(mine)) { setStatus("gen-status", "내 연구 칸을 먼저 입력해 주세요.", { warn: true }); return; }
  if (isFile) {
    setStatus("gen-status", "AI 문단 만들기는 배포된 주소(Vercel)에서만 동작해요. 내 PC에서 파일로 열었을 때는 쓸 수 없습니다.", { warn: true });
    return;
  }
  const btn = $("gen-btn");
  btn.disabled = true;
  setStatus("gen-status", modelName + "로 문단을 만드는 중이에요… (보통 수십 초)", { busy: true });
  try {
    const data = await postJSON("api/generate", {
      lang: $("lang").value,
      tone: $("tone").value,
      axes: state.axes.map(a => a.trim()),
      entries: [...filled, mine].map(e => ({
        title: e.title.trim() || e.label, method: e.method.trim(), summary: e.summary.trim(),
        differentiator: e.mine ? e.differentiator.trim() : "", cells: e.cells.map(c => c.trim()), mine: e.mine
      }))
    });
    if (!data.text) throw new Error("문단을 만들지 못했어요. 잠시 뒤 다시 시도해 주세요.");
    draftLang = $("lang").value;
    setDraft(data.text);
    setStatus("gen-status", modelName + "가 초안을 만들었어요. 사실과 다른 부분이 없는지 꼭 확인하세요.");
  } catch (err) {
    setStatus("gen-status", err.message || "문단을 만들지 못했어요.", { warn: true });
  } finally {
    btn.disabled = false;
  }
});

$("copy-draft-md-btn").addEventListener("click", () => {
  const heading = draftLang === "en" ? "## Related Work" : "## 관련 연구";
  copyText(heading + "\n\n" + draftText, "draft-copy-status", "Markdown으로 복사했어요.");
});
$("copy-draft-txt-btn").addEventListener("click", () => copyText(draftText, "draft-copy-status", "텍스트로 복사했어요."));

// ---- 예시 데이터 ----
function hasInput() {
  return state.axes.some(a => a.trim()) || [...state.prior, state.me].some(e => hasContent(e) || e.url.trim());
}

function fill(entry, src) {
  Object.assign(entry, { title: src.title || "", method: src.method || "", summary: src.summary || "",
    keyPoints: [...(src.keyPoints || [])], cells: [...(src.cells || ["", "", ""])], url: src.url || "", differentiator: src.differentiator || "" });
}

function startFresh(msg) {
  if (hasInput() && !confirm(msg)) return false;
  Object.keys(files).forEach(k => delete files[k]);
  state = emptyState();
  state.count = 3;
  setDraft("");
  setStatus("gen-status", "");
  setStatus("axes-status", "");
  return true;
}

function fillSample() {
  if (!startFresh("지금 입력한 내용을 예시 데이터로 바꿀까요?\n바꾸기 전 내용은 되돌릴 수 없습니다.")) return false;
  state.axes = [...DATA.sample.axes];
  DATA.sample.prior.forEach((s, i) => fill(state.prior[i], s));
  fill(state.me, DATA.sample.me);
  buildAll();
  saveState();
  return true;
}

$("sample-btn").addEventListener("click", fillSample);

$("guide-sample-btn").addEventListener("click", () => {
  if (fillSample()) $("matrix-title").scrollIntoView({ behavior: "smooth" });
});

// 실제 논문 3편의 주소를 넣고, AI가 차례로 읽어 분석한 뒤 비교 축까지 추천한다.
$("real-btn").addEventListener("click", async () => {
  if (isFile) { setStatus("example-status", "실제 논문 예시는 AI가 논문을 읽어야 해서 배포된 주소(Vercel)에서만 동작해요.", { warn: true }); return; }
  if (!startFresh("지금 입력한 내용을 실제 논문 예시로 바꿀까요?\n바꾸기 전 내용은 되돌릴 수 없습니다.")) return;
  DATA.real.urls.forEach((url, i) => fill(state.prior[i], { url }));
  fill(state.me, DATA.real.me);
  buildAll();
  saveState();
  const btn = $("real-btn");
  btn.disabled = true;
  $("papers-title").scrollIntoView({ behavior: "smooth" });
  let ok = 0;
  for (let i = 0; i < DATA.real.urls.length; i++) {
    setStatus("example-status", "실제 논문 " + (i + 1) + "/" + DATA.real.urls.length + "편을 " + modelName + "가 읽는 중이에요…", { busy: true });
    if (await analyzeEntry(state.prior[i])) ok++;
  }
  if (ok >= 2) {
    setStatus("example-status", "논문 분석을 마쳤어요. 비교 축을 추천받는 중이에요…", { busy: true });
    const done = await recommendAxes(false);
    setStatus("example-status", done ? "실제 논문 예시를 채웠어요. 아래 비교표와 요약을 확인해 보세요." : "논문은 분석했지만 비교 축 추천에 실패했어요. '논문으로 비교 축 추천'을 다시 눌러 주세요.", { warn: !done });
    if (done) $("matrix-title").scrollIntoView({ behavior: "smooth" });
  } else {
    setStatus("example-status", "논문을 충분히 분석하지 못했어요. 각 논문 카드의 안내를 확인해 주세요.", { warn: true });
  }
  btn.disabled = false;
});

// 지금 쓰는 AI 모델 이름을 서버에서 받아 온다.
if (!isFile) {
  fetch("api/generate").then(r => r.json()).then(d => { if (d && d.label) { modelName = d.label; showModel(); } }).catch(() => {});
}

buildAll();
