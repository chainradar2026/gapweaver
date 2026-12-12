# 배포 기록

- 프로젝트 이름: gapweaver
- 주소: https://gapweaver.vercel.app
- Vercel 팀: chainradar

| 날짜와 시각 | 주소 | 바뀐 점 | 점검 결과 |
|---|---|---|---|
| 2026-12-08 | https://gapweaver.vercel.app | 첫 배포: 비교 축·논문 입력, 3축 비교표, 표 복사(Markdown/HTML), 자동 저장·초기화, 예시 데이터, AI Related Work 문단 생성(서버 함수 api/generate.js) | 공개 전 점검 막음 없음, 보안 점검 확실한 문제 없음(04_memo/security_check.md). ANTHROPIC_API_KEY 미설정이라 AI 문단 생성은 아직 동작 안 함 |
| 2026-12-08 | https://gapweaver.vercel.app | AI 문단 생성을 Claude에서 Google Gemini(@google/genai, 기본 모델 gemini-3-flash-preview)로 변경. 화면(index.html)은 변경 없음 | 서버 함수 응답 확인(GEMINI_API_KEY 미설정 안내). 키를 넣은 뒤 재배포해야 AI 문단 생성 동작 |
| 2026-12-08 | https://gapweaver.vercel.app | AI 문단 생성을 Gemini(결제 문제 402)에서 Claude Haiku 5.5(@anthropic-ai/sdk, 기본 모델 claude-haiku-5-5)로 변경. 화면(index.html)은 변경 없음 | 실제 주소에서 페이지 동일 확인, 예시 데이터로 문단 생성 성공(200, 약 6초). ANTHROPIC_API_KEY 설정됨. GEMINI_API_KEY는 더 이상 쓰지 않음 |
| 2026-12-08 | https://gapweaver.vercel.app | 예시 데이터를 AI 주제 가상 예시(파인튜닝/RAG/긴 컨텍스트 vs 출처 검증 경량 RAG)로 교체, 첫 화면에 3단계 흐름 그림·나열식 vs 대비형 비교·"예시로 바로 체험하기" 버튼 추가. 서버 함수 변경 없음 | 공개 전 점검: 비밀값·외부 자원·innerHTML·[확인 필요] 없음. 실제 주소에서 페이지 동일 확인, 체험 버튼 → 문단 만들기로 국문 2문단 생성 성공 |
| 2026-12-08 | https://gapweaver.vercel.app | 논문 PDF 업로드·주소 분석(api/analyze.js), 비교 축 추천, 선행 논문 수 선택(2~6), 핵심 요약, 비교표 맨 아래 내 연구의 차별점 행, '실제 논문 예시'(LoRA·RAG·Lost in the Middle + 가상 내 논문), 작업 중 돌아가는 원과 모델 이름 표시 추가. JS를 app.js로, 서버 공통 부분을 api/_lib.js로 분리 | 보안 점검 확실한 문제 없음(04_memo/security_check.md 2차). 실제 주소에서 화면 파일 일치, api/_lib 비공개(404), 실제 논문 예시 35초에 분석·축 추천 완료, 문단 생성 성공 |
| 2026-12-08 | https://gapweaver.vercel.app | 제목 아래에 과제명("AI활용 및 고급실습 기말 제출과제")과 제출자 정보(GIST AI정책전략대학원 박사과정 이승기 20252044) 두 줄 추가. 다른 파일 변경 없음 | 비밀값·innerHTML·http 없음. 학번은 사용자 요청에 따른 본인 정보. 실제 주소에서 index.html·app.js 일치, 서버 함수 응답 확인 |
| 2026-12-12 17:58 (KST) | https://gapweaver.vercel.app | 업로드 칸마다 외부 전송 안내 문구 추가(Q2), 'AI로 분석'이 직접 쓴 칸을 덮어쓰기 전 확인 창(Q3) | 3차 보안 점검 확실한 문제 없음 · 공개 전 점검 통과 · 실제 사이트에서 파일 해시 일치, 안내 문구 4개, 확인 창 '취소' 시 요청 없음 확인 |
| 2026-12-12 21:55 (KST) | https://gapweaver.vercel.app | 상단 저장 안내 아래에 "데모 영상 보기" 버튼 추가(YouTube 새 탭) | 4차 보안 점검 확실한 문제 없음 · 공개 전 점검 통과 · 실제 사이트 index.html 해시 일치, 영상 링크 확인 |
