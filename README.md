# 🏢 들깨 비서실

체험단 일정, 블로그 현황, 출석·포인트, 주요 일정을 한 화면에서 보는 모바일 현황판입니다.
아이폰 사파리에서 열고 **공유 → 홈 화면에 추가**를 누르면 앱처럼 열립니다.

- 주소: https://mnb3002-blip.github.io/deulkkae-office/
- 화면 구성: 상단 헤더 · 움직이는 들깨(ㄷ 캐릭터) 비서실 씬 · 4칸 요약 바 · 2x2 카드(상세 바텀시트)

## 매일 갱신하는 방법

화면 내용은 전부 **`data.json` 한 파일**에서 읽어 옵니다. HTML/CSS는 건드릴 필요 없습니다.

```
data.json
├─ updatedLabel   "11월 30일 (월) 15:00"      마지막 업데이트 표시
├─ header         live 날짜 배지 ("11.30")
├─ office.bubble  기본 말풍선 문구
├─ office.bubbles 들깨를 톡 눌렀을 때 순환할 말풍선들
├─ summary        4칸 요약 (value · label · tone)
└─ cards          카드 4개
    ├─ icon / title / badge / tone
    ├─ highlights  카드에 보이는 2줄 요약
    └─ sections[]  상세 보기에서 보이는 목록
         └─ items[]  name · sub · side · dday · ddayTone(hot|done)
```

`data.json`만 고쳐서 commit·push하면 1~2분 뒤 홈 화면 앱에도 반영됩니다.

## 파일

| 파일 | 역할 |
|---|---|
| `index.html` | 화면 구조 + SVG 비서실 씬(캐릭터 애니메이션) |
| `styles.css` | 크림/베이지 테마, 반응형 카드, 바텀시트, 애니메이션 |
| `app.js` | `data.json` fetch 후 렌더링, 말풍선 순환, 상세 시트 |
| `data.json` | 표시할 모든 내용 |
| `manifest.json`, `icons/` | PWA 설정과 앱 아이콘 |

## 개인정보

이 저장소는 공개되어 있습니다. 실명, 전화번호, 상세 주소, 계좌·카드 정보, 보증금 액수 같은 민감한 내용은 `data.json`에 넣지 마세요.
