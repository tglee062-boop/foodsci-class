# 외식조리제빵과 수업 길잡이

## 👉 [수업 사이트 바로가기](https://tglee062-boop.github.io/foodsci-class/)

**https://tglee062-boop.github.io/foodsci-class/**

로그인 없이 누구나 휴대폰·태블릿·PC에서 바로 열 수 있습니다.

| 바로가기 | 링크 |
|---|---|
| 🧪 식품학 3주차 · 탄수화물 | https://tglee062-boop.github.io/foodsci-class/#/week/foodsci-w03/pre |
| 🍞 실무제빵실습 1주차 · 식빵 | https://tglee062-boop.github.io/foodsci-class/#/week/baking-w01/pre |

---

수업 전 예습, 수업 중 실습(배합 계산·공정 타이머·화학구조 도식·3D 분자 모델), 수업 후 퀴즈를 한 곳에서 보는 정적 웹사이트입니다.
빌드나 npm 없이 HTML/CSS/JS만으로 동작하며 GitHub Pages에 그대로 올리면 됩니다.

```
index.html          화면 틀
css/style.css       디자인 (휴대폰·태블릿·PC 모드, 다크모드, 인쇄)
js/app.js           화면·진도·타이머·퀴즈
js/diagrams.js      화학구조·식 도식 (SVG)
js/mol3d.js         3D 분자 모델 (three.js, 화면에 보일 때만 불러옴)
data/index.json     과목·주차 목록  ← 새 수업은 여기 한 줄 추가
data/*.json         주차별 수업 내용
data/mol3d/*.json   3D 분자 좌표
```

---

## 1. 새 수업 추가하기 (3단계)

1. 기존 주차 파일(예: `data/baking-w01.json`)을 복사해서 `data/baking-w02.json`으로 저장합니다.
2. 내용을 고칩니다. 아래 형식 안내를 참고하세요.
3. `data/index.json`의 해당 과목 `weeks`에 한 줄을 추가합니다.
   ```json
   { "id": "baking-w02", "week": 2, "title": "단과자빵", "file": "baking-w02.json" }
   ```

GitHub에 올리면 1~2분 뒤 사이트에 새 주차가 나타납니다.

> 💡 교재·PDF를 주고 "프롬프트 B 형식으로 바꿔줘"라고 Claude에게 요청하면 이 JSON을 만들어 줍니다.

---

## 2. JSON 형식 안내

모든 글자 칸은 `"문자열"` 또는 `{ "ko": "한국어", "en": "English" }` 둘 다 됩니다. 영어를 쓰지 않으면 문자열만 써도 됩니다.

### data/index.json
```json
{
  "siteTitle": "외식조리제빵과 수업 길잡이",
  "intro": "첫 화면 소개 문장",
  "currentWeek": "foodsci-w03",
  "semesterStart": "2027-03-02",
  "courses": [
    { "id": "baking", "icon": "🍞", "title": "실무제빵실습", "desc": "설명",
      "weeks": [ { "id": "baking-w01", "week": 1, "title": "식빵", "file": "baking-w01.json", "date": "2027-03-05" } ] }
  ]
}
```
- `currentWeek`: 첫 화면 "이번 주 수업" 카드에 보일 주차 id. 비우면 `semesterStart`와 `date`로 자동 계산합니다.

### 주차 파일 (data/xxx.json)
```json
{
  "title": "식빵 — 스트레이트법",
  "date": "2027-03-05", "place": "제빵실습실", "notice": "상단 안내문(선택)",

  "pre": {
    "objectives": ["목표1", "목표2", "목표3"],
    "summary": ["요약1", "요약2", "요약3"],
    "checklist": [ { "category": "위생", "item": "위생모 착용" } ],
    "links": [ { "title": "참고 영상", "url": "https://..." } ]
  },

  "in": {
    "recipe": {
      "name": "식빵", "defaultMode": "piece",
      "baseFlour": 1000, "pieceWeight": 510, "pieceCount": 4,
      "ingredients": [ { "name": "강력분", "percent": 100 }, { "name": "물", "percent": 62, "note": "60~63" } ],
      "note": "배합 메모"
    },
    "process": [
      { "name": "1차 발효", "temp": "27℃", "humidity": "75~80%", "time": "60분",
        "point": "부피 3배", "image": "img/ferment.jpg", "timerMin": 60 }
    ],
    "concepts": [ ...아래 '개념 블록' ... ]
  },

  "post": {
    "quiz": [
      { "type": "mc", "question": "질문", "options": ["가","나","다","라"], "answer": 2, "explanation": "해설" },
      { "type": "ox", "question": "질문", "answer": "O", "explanation": "해설" }
    ],
    "review": ["스스로 점검할 질문"],
    "feedbackUrl": "https://forms.gle/..."
  },

  "glossary": [ { "ko": "호화", "en": "gelatinization", "def": "뜻" } ]
}
```
- `defaultMode`: `"flour"` = 밀가루 기준 계산, `"piece"` = 개당 무게 × 개수로 계산
- `answer`: 객관식은 **0부터 세는 번호**(첫 보기 = 0), OX는 `"O"` / `"X"`
- `timerMin`이 있는 공정에만 타이머가 생깁니다.
- 실습 수업은 `recipe`·`process`, 이론 수업은 `concepts`를 쓰면 됩니다. 둘 다 써도 됩니다.

### 개념 블록 (in.concepts) — 화학구조·식 시각화

모든 블록에 `"title"`, `"lead"`(위 설명), `"note"`(아래 메모), `"source"`(출처)를 넣을 수 있습니다.

| type | 용도 | 핵심 필드 |
|---|---|---|
| `heading` | 소제목 (3개 이상이면 목차 자동 생성) | `title` |
| `equation` | 반응식 | `left`/`right`: `[{ "f":"6CO₂", "label":"이산화탄소", "highlight":true }]`, `above`, `below` |
| `fischer` | 피셔 투영식 | `items`: `[{ "name", "top":"CHO", "rows":[["H","OH"],["HO","H"],"C=O"], "bottom":"CH₂OH", "caption", "mirrorName" }]`, `"mirror":true`(D↔L 버튼), `"compare":true`(첫 분자와 다른 곳 강조) |
| `isomers` | 부제탄소 n → 2ⁿ 슬라이더 | `max`, `start`, `examples`: `{ "1":"...", "4":"..." }` |
| `haworth` | 하스 고리식 + α/β 전환 + 변선광 | `ring`:`pyranose`/`furanose`, `atoms`, `anomers`, `mutarotation` (예시는 foodsci-w03.json 참고) |
| `disaccharide` | 이당류 결합·환원성·가수분해 | `left`/`right`: `{ "name","short","ring" }`, `bond`:`"α-1,4"`, `reducing`: true/false |
| `chain` | 전분·섬유소 사슬 + 효소 실험 | `units`, `bond`, `branch`: `{ "at":8, "units":5 }`, `flip`:true(β결합), `enzymes`: `["alpha","beta","gluco"]` |
| `helix` | 아밀로오스 나선 + 요오드 반응 | `desc` |
| `flow` | 단계 흐름도 (누르면 설명) | `steps`: `[{ "label","sub","desc","art","tone":"good"/"bad" }]`, `arrows` |
| `compare` | 좌우 비교 카드 | `sides`: `[{ "title","tone":"a"/"b","art","chips":[],"items":[] }]` |
| `bars` | 막대그래프 | `items`: `[{ "label","value","min" }]`, `max`, `unit` |
| `table` | 표 | `columns`, `rows` |
| `points` | 글머리표 | `items` |
| `mol3d` | 3D 분자 모델 (사슬 → 고리) | `src`: `"mol3d/sugars.json"`, `start`: `"glc_a"` |

`flow`의 `art` 그림: `bundle` `swell` `sol` `gel` `retro` `dextrin` `fruit1` `fruit2` `fruit3`
`compare`의 `art` 그림: `hm-gel` `lm-gel`

---

## 3. 내 컴퓨터에서 미리 보기

JSON을 불러오기 때문에 파일을 더블클릭하면 열리지 않습니다. 터미널에서:

```bash
cd 빵만들기
python3 -m http.server 8000
```
브라우저에서 http://localhost:8000 을 엽니다. (끄기: Ctrl + C)

---

## 4. 기기별 확인 방법

Chrome에서 F12(맥: ⌘+⌥+I) → 왼쪽 위 휴대폰 아이콘(기기 툴바)을 누르고 크기를 바꿔 봅니다.

| 확인할 모드 | 크기 예 | 확인할 것 |
|---|---|---|
| 📱 휴대폰 | 390 × 844 (iPhone) | 아래 탭바, 배합표 세로 카드, 3D 모델 손가락 회전 |
| 📲 태블릿 | 1180 × 820 (iPad 가로) | 배합 계산기 왼쪽, 공정 타이머 오른쪽, "화면 꺼짐 방지" 버튼 |
| 💻 PC | 1440 × 900 | 왼쪽 사이드바, 단축키 1·2·3·4, P(인쇄) |

- 상단 [휴대폰][태블릿][노트북·PC][자동] 버튼으로 강제로 바꿔 볼 수 있습니다. 선택은 기기에 저장됩니다.
- 실습실 태블릿에서는 "화면 꺼짐 방지"를 눌러 두면 화면이 꺼지지 않습니다.
- 인쇄(P 또는 인쇄 버튼)를 하면 '수업 중' 실습지만 A4로 나옵니다.

---

## 5. GitHub Pages로 공개하기 (처음 하는 분용)

1. https://github.com 에 로그인 → 오른쪽 위 **+** → **New repository**
2. 이름 입력(예: `foodsci-class`) → **Public** 선택 → **Create repository**
3. **uploading an existing file** 링크 → 이 폴더 안의 파일·폴더를 모두 끌어다 놓기 → **Commit changes**
4. 저장소의 **Settings → Pages** → Source: **Deploy from a branch**, Branch: **main** / **(root)** → **Save**
5. 1~2분 뒤 `https://<아이디>.github.io/foodsci-class/` 주소가 나옵니다. 이 주소를 학생들에게 공유하세요.

수정할 때는 GitHub에서 파일을 열고 연필(✏️) 아이콘 → 고치고 → **Commit changes** 하면 됩니다.

> ⚠️ **저작권 주의**: 무료 GitHub Pages는 저장소가 **공개(Public)**여야 하며, 누구나 내용을 볼 수 있습니다.
> 교재 그림·문장을 그대로 넣지 말고 요약·재구성한 내용만 올리세요. 교재 PDF 파일 자체는 절대 올리지 마세요.

> 💡 JS·CSS를 고친 뒤 학생 화면이 바뀌지 않으면 `index.html`의 `?v=1`을 `?v=2`처럼 올려 주세요. (JSON 수업 자료는 항상 새로 불러옵니다.)

---

## 6. 저장되는 것

로그인이 없고, 진도·체크·퀴즈 결과·화면 모드·언어·다크모드는 **각자 기기의 브라우저(localStorage)**에만 저장됩니다. 다른 기기나 다른 브라우저와는 공유되지 않습니다.
