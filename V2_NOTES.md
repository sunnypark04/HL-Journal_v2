# 버전 2 메모

2026-12-29 피드백을 바탕으로 원본([HwanHeeYOU/HL-Journal](https://github.com/HwanHeeYOU/HL-Journal))의 `b7c14f7` 커밋에 Gratitude Lens 코드를 합친 버전입니다. 2026-12-30에 원본 `main`에도 합쳐졌습니다(PR #1).

**2026-12-31에 바꾼 것 (원본에는 아직 없음):** [바뀐 코드 보기](https://github.com/sunnypark04/HL-Journal_v2/compare/47674ea...main)

감정 고르기 (노션 "감정 세분화" 문서를 따름)

- 처음에는 몽글이가 있는 카드 네 장만 보입니다. 카드를 누르면 그 카드의 세부 감정이 펼쳐지고, 여러 카드에서 함께 고를 수 있습니다.
- 세부 감정을 25개에서 18개로 줄였습니다. 목록에 없는 감정은 "Any other feelings?"를 눌러 직접 적습니다.
- 정도를 0–100에서 1–5로 바꿨습니다. 1–5를 읽는 말은 PANAS의 5점 척도 표현을 따랐습니다.
- 예전 기록은 읽을 때 자동으로 바뀝니다(60은 3). 없어진 감정 중 Irritated는 Angry로, Lethargic은 Tired로 합치고, 나머지는 사용자가 고른 말 그대로 직접 적은 감정에 남깁니다.
- 감정 캐릭터 8종 대신 몽글이가 네 감정을 연기합니다. 누른 카드의 몽글이만 움직입니다. 8종 그림 파일은 `public/characters`에 그대로 있습니다.

답변 (일기 하나에 알맞은 답변 하나)

- "Where this comes from"을 화면에서 뺐습니다. 이론과 책 근거는 DB(`SavorResult.frameworkIds`, `lensId`, `CBTInsight.bookInsights`)에 남아 있고, 논문에 쓸 근거는 팀 문서로 따로 정리합니다.
- 답변을 평가하거나 고치는 버튼("That's right / Not quite")과 반대쪽을 보는 버튼을 뺐습니다. 다 읽으면 "Done" 하나만 있습니다.
- 공감, 이어지는 말, 질문을 따로 나뉜 상자가 아니라 쪽지 한 장으로 보여 줍니다.
- 화면에서 Savor와 Reframe이라는 말을 뺐습니다. 코드와 논문에서만 씁니다.
- 힘든 날에는 공감 → 다시 보기 → 같은 일기 속 좋은 순간 → 그 순간을 여는 질문 순서로 이어집니다. 좋은 순간이 없으면 감사를 꺼내지 않습니다.
- 렌즈 문장을 "I seem to"에서 "You seem to"로 바꿨습니다. 사용자가 확인하던 문장이 몽글이 건네는 말이 되었기 때문입니다.
- 소품과 큰 발견은 확인 버튼 없이 일기를 쓰면 바로 셉니다.
- 질문에 남긴 한 줄에도 위기 확인을 합니다.

`b7c14f7`부터 달라진 곳 전체 보기: https://github.com/sunnypark04/HL-Journal_v2/compare/b7c14f7...main

## 흐름

감정 고르기 → 일기 쓰기 → 위기 확인 → 몽글이의 답변 하나 → 몽글이 반응

사용자는 방향을 고르지 않습니다. 안에서는 LLM이 일기에서 좋았던 구절과 힘들었던 구절을 뽑고, 서버가 그 구절이 일기에 정말 있는지 확인한 뒤 정해진 규칙으로 savor와 reframe 중 하나로 이어 갑니다(`lib/direction.ts`). 어느 쪽으로 갔는지는 `ReflectChoiceLog`에 남아서 지어낸 일기로 정확도를 잴 수 있습니다.
답변이 일기와 맞지 않아도 화면에서 바로잡는 방법은 없습니다. 일기를 고치면 새 답변을 받을 수 있습니다.

## 언어

화면, 감정 이름, 렌즈 문장, AI 답변, 샘플 일기는 모두 영어입니다. 일기를 한국어로 써도 답변은 영어로 나오고, 위기 확인은 영어와 한국어를 모두 봅니다.
렌즈 문장 38개 묶음은 Gratitude Lens의 한국어 문장을 옮긴 것이라 논문에 싣기 전에 사람이 한 번 검토해야 합니다.

## 어디서 온 코드인가

| 기능 | 출처 | 파일 |
|---|---|---|
| 감정 고르기 (카드 4장, 세부 감정 18개, 정도 1–5) | Gratitude Lens의 방식에 팀 문서 "감정 세분화"를 반영 | `lib/emotions.ts`, `components/write/EmotionPicker.tsx` |
| 음성 입력, 태그 제안 | HL-Journal | `hooks/useSpeechRecognition.ts`, `components/journal` |
| 위기 확인 | HL-Journal | `lib/crisis.ts` (번호를 109로 바꿈) |
| Savor 렌즈 38개 | Gratitude Lens (원본에 이미 옮겨져 있던 것) | `lib/savor-prompt.ts` |
| Reframe과 책 자료 검색 | HL-Journal | `lib/reframe-prompt.ts`, `lib/book-search.ts` |
| 몽글이 방, 소품, 스킨 | Gratitude Lens | `lib/mongle-closet.ts`, `components/mongle` |
| 달력, 인사이트, 큰 발견 | Gratitude Lens | `components/views` |
| 로그인 화면 | Gratitude Lens | `components/views/AuthView.tsx` |
| 로그인 서버 | 새로 씀 | `lib/auth.ts` |

Gratitude Lens의 로그인은 Supabase Auth를 씁니다. 여기서는 키 없이도 각자 컴퓨터에서 돌려 볼 수 있게, 이미 쓰는 Postgres에 이메일과 비밀번호 해시를 저장합니다. Supabase Auth로 바꿀 때는 `lib/auth.ts`와 `app/api/auth`를 바꾸면 됩니다.

## 원본에서 고친 것

- 로그인을 넣어 각자 자기 일기만 보이게 함
- Journal 탭에서 쓰면 위기 확인을 건너뛰던 문제
- 저장에 실패해도 "Saved"가 뜨던 문제
- Savor 답이 저장되지 않던 문제
- `npm run build` 실패
- 첫 마이그레이션 파일 맨 앞의 보이지 않는 글자(BOM)

## 버전 2에서 뺀 것 (원본에는 그대로 있음)

- 방향 선택 카드, 예전 Insight 화면, 단독 페이지 `/write`, `/insight`, `/insights`, `/profile`
- 로그인 확인이 없던 예전 API: `savor`, `reframe`, `insight`, `insights`, `reflect-choice`, `crisis-check`, `user`
- 다크 모드와 매일 알림 스위치

## 셋이 정할 것

1. **명세 고치기.** 명세 R1.4에는 아직 사용자가 카드 두 장 중에서 고른다고 적혀 있습니다.
2. **로그인 시기.** 명세에서는 Phase 3인데 앞으로 당겼습니다.
3. **Tense 카드의 세부 감정 이름.** 지금은 Tense, Anxious, Angry, Afraid입니다. 노션에는 Tense를 Stressed로 바꿀지가 논의사항으로 남아 있습니다.

## 실행

가장 쉬운 방법은 `bash start-local.sh`입니다. 내 컴퓨터 안의 연습용 DB로 켜지고 팀 Supabase에는 연결하지 않습니다. 직접 설정하려면 아래처럼 합니다.

```bash
npm ci
# .env.example을 .env로 복사해 값을 채운 뒤
npx prisma migrate deploy   # 빈 DB일 때. 이미 표가 있는 DB는 아래 참고
npm run dev
```

- **팀 Supabase에는 아직 적용하지 마세요.** 새 칸과 `Session` 표가 생깁니다. 추가만 하고 지우지는 않지만, 먼저 연습용 DB에서 확인하는 편이 안전합니다.
- 로그인 없이 쓰던 예전 일기는 지워지지 않지만, 새 계정에는 연결되지 않아 화면에 나오지 않습니다.
- `GEMINI_API_KEY`가 없으면 답변만 나오지 않고 나머지는 됩니다.
- `PINECONE_API_KEY`가 없으면 책 자료 30개를 `data/cbt_knowledge.json`에서 직접 찾습니다.
- 로그인 화면의 "Look around with sample entries"에 나오는 일기는 모두 지어낸 것입니다. 배포할 때는 `ENABLE_SAMPLE=1`을 넣어야만 보입니다.

## 아직 안 된 것

- 실제 Gemini로 답변의 품질과 방향의 정확도를 확인하지 않았습니다. 흐름은 흉내 낸 AI 응답으로 확인했습니다.
- 비밀번호 찾기, 이메일 확인, 로그인 시도 제한이 없습니다. 실제 사용자를 받기 전에 필요합니다.
- 영어 음성 입력은 실제 마이크로 확인하지 않았습니다.
