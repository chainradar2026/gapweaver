# GapWeaver

선행 논문을 같은 3가지 비교 축으로 정리하면, AI가 “A는 이렇고 B는 이런데, 내 연구는 이 빈틈을 메운다”는 **대비형 Related Work 문단** 초안을 써 주는 웹 도구입니다.

- 배포 주소: https://gapweaver.vercel.app
- 데모 영상(1분 13초): https://youtu.be/uKVN_YbQi8w
- GitHub: https://github.com/chainradar2026/gapweaver
- AI활용 및 고급실습 기말 제출과제 · GIST AI정책전략대학원 박사과정 이승기 20252044

## 할 수 있는 것

1. **논문 입력**: 비교할 선행 논문 수(2~6편)를 고르고, 논문마다 PDF를 올리거나 URL(arXiv, OpenReview 등 https 주소)을 넣습니다.
2. **AI 논문 분석**: “AI로 분석”을 누르면 AI가 논문 파일을 직접 읽고 제목·핵심 기법·요약을 채웁니다. 입력한 제목과 논문에 적힌 제목이 다르면 논문의 제목을 씁니다.
3. **비교 축 추천**: “논문으로 비교 축 추천”을 누르면 입력한 논문들을 보고 AI가 비교 축 3개와 각 칸의 내용을 추천합니다.
4. **3축 비교 매트릭스**: 논문별 비교표, 마지막 줄의 ‘내 논문의 차별점’, 논문별 핵심 요약을 보여 줍니다. Markdown/HTML 표로 복사할 수 있습니다.
5. **대비형 문단 생성**: 언어(국문/영문)와 문체(학회지용 간결체/학위논문용 상세체)를 골라 “문단 만들기”를 누르면 Related Work 문단 초안이 나옵니다.
6. **예시 버튼**: “예시 데이터 채우기”(가상 예시), “실제 논문 예시”(LoRA, RAG, Lost in the Middle 논문 3편 + 가상의 내 논문)를 눌러 바로 체험할 수 있습니다.

입력한 내용은 내 브라우저(localStorage)에만 저장됩니다. 로그인과 데이터베이스는 없습니다. 올린 논문은 분석을 위해 Claude API로 보내지며 서버에 저장하지 않습니다.

## 폴더 구성

```
README.md              이 파일
.env.example           필요한 환경변수 이름(값은 비어 있음)
기획서.md              기획서 (기획 이후 바뀐 점 포함)
CLAUDE.md              Claude Code 작업 규칙
.claude/skills/        작업에 쓴 스킬 (페이지 빌드, 퍼블리시, 보안 점검 등)
03_results/
  site/                배포되는 웹사이트 전체
    index.html         화면
    app.js             화면 동작
    package.json       서버 함수에 필요한 패키지 목록
    api/_lib.js        서버 함수 공통 코드 (주소로 열리지 않음)
    api/analyze.js     논문 분석, 비교 축 추천
    api/generate.js    대비형 문단 생성
  release_notes.md     배포 기록
04_memo/
  security_check.md    공개 전 보안 점검 결과
```

## AI 기능은 어떻게 동작하나

- 화면(`index.html`, `app.js`)이 같은 사이트의 서버 함수(`/api/analyze`, `/api/generate`)를 부르고, 서버 함수가 **Claude API**를 호출합니다.
- API 키는 서버의 환경변수에만 있고, 화면이나 코드에는 들어 있지 않습니다.
- 기본 모델은 `claude-haiku-5-5`입니다. 버튼을 누를 때마다 호출되므로 비용과 속도를 우선했습니다.
- 논문은 PDF를 직접 읽게 해서, AI가 기억으로 논문 내용을 지어내지 않도록 했습니다.

## 실행 방법

### 1) 바로 써 보기
https://gapweaver.vercel.app 에 접속합니다. 설치가 필요 없습니다.

### 2) 내 Vercel에 배포하기 (AI 기능 포함)
1. Vercel에서 새 프로젝트를 만들고 `03_results/site` 폴더를 그대로 올립니다. (vercel.com/drop에 폴더를 끌어다 놓아도 됩니다.)
2. Vercel 프로젝트 → Settings → Environment Variables에 `.env.example`에 적힌 이름으로 값을 넣습니다.
   - `ANTHROPIC_API_KEY`: Claude API 키 (console.anthropic.com에서 발급)
   - `ANTHROPIC_MODEL`: 비워 두면 `claude-haiku-5-5`
3. 다시 배포한 뒤 주소에 접속해 “실제 논문 예시”를 눌러 봅니다.

### 3) 내 PC에서 실행하기 (Node.js 18 이상 필요)
Windows 명령 프롬프트 기준입니다.

```
cd 03_results\site
copy ..\..\.env.example .env
```

`.env` 파일을 메모장으로 열어 `ANTHROPIC_API_KEY=` 뒤에 키를 넣고 저장한 뒤:

```
npm install
npx vercel dev
```

터미널에 나오는 주소(보통 http://localhost:3000)를 브라우저로 엽니다. `vercel dev`는 처음 한 번 Vercel 로그인을 요청합니다.

> 서버 없이 `index.html`만 브라우저로 열어도 입력과 비교표 만들기, 예시 데이터 채우기는 동작합니다. AI 버튼(분석, 축 추천, 문단 만들기)은 서버 함수가 있어야 동작합니다.

## 주의

- `.env` 파일과 실제 키는 저장소나 zip에 넣지 마세요. 이 저장소에는 `.env.example`(이름만)만 있습니다.
- 서버 함수 주소는 누구나 부를 수 있으므로, Anthropic 콘솔에서 월 사용 한도를 걸어 두기를 권합니다.

Claude와 함께 만들었습니다.
