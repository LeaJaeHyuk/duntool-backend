# 🆕 캐릭터 분석 기능 - 프론트엔드 개발 가이드

> **작성일**: 2026-02-22  
> **백엔드 상태**: 개발 완료, 배포 대기

---

## 📌 한줄 요약

관리자가 "최종급(종결급) 아이템 기준"을 등록하면, 일반 사용자가 자신의 캐릭터를 분석하여 **어떤 부위가 종결이고 어떤 부위가 아직인지** 한눈에 볼 수 있는 기능입니다.

---

## 🔐 관리자 인증

모든 `/api/admin/**` 요청에는 아래 헤더가 **필수**입니다.

```
X-Admin-Key: {발급받은 API Key}
```

| 상황 | 응답 |
|------|------|
| 헤더 누락 또는 Key 불일치 | `401 Unauthorized` |
| Key 일치 | 정상 처리 |

> 일반 사용자 API (`/api/dnf/**`)에는 인증이 필요 없습니다.

---

## 🧩 만들어야 할 페이지 (크게 2개)

### 페이지 1: 관리자 - 최종급 기준 등록/관리

### 페이지 2: 사용자 - 캐릭터 분석 결과 조회

---

## 📄 페이지 1: 관리자 - 최종급 기준 등록/관리

### 화면 흐름

```
[아이템 검색] → [검색 결과 목록] → [아이템 선택] → [등록 폼] → [등록 완료]
                                                          ↓
                                              [등록된 기준 목록 관리]
```

### 1-1. 아이템 검색

**API**: `GET /api/admin/item/search?itemName={검색어}`

- 관리자가 아이템 이름을 입력하면 검색 결과를 보여줌
- 검색 결과의 각 아이템에는 `itemTypeId`, `itemTypeDetailId`가 포함됨
- **프론트에서 이 값들로 등록 가능 여부를 판별해야 함** (아래 표 참고)

### 1-2. 등록 가능 조건 (프론트 검증)

| 등록하려는 것 | itemTypeId | itemTypeDetailId |
|-------------|-----------|-----------------|
| 마법부여 카드 | `8bcda5578720a4dc56b1736ccbe06c0f` | `0ec40bc4c624e1a4c498a6a99fbf0d19` |
| 마법부여 보주 | `8bcda5578720a4dc56b1736ccbe06c0f` | `661197ec3628a8476f5121d6209f41aa` |
| 융합석 | `d1298214d1d03b862d4f22f84f2a3870` | `0978137c6e1c6eef452d3095d3231755` |
| 장비 | `b09752bfff1935188ea2735cd925a872` | 부위별 상이 (API_DOCS.md 참고) |

> 예: 검색 결과에서 `itemTypeId`가 마법부여 카드 조건과 일치하면 → "마법부여 카드 등록" 버튼 활성화

### 1-3. 마법부여 등록 시 추가 작업

마법부여 카드/보주를 등록할 때는 **옵션 정보가 필요**합니다.

1. 검색 결과에서 아이템 선택
2. `GET /api/admin/item/{itemId}` 호출하여 상세 정보 가져옴
3. 응답의 `cardInfo.enchant` 배열에서 **upgrade 값이 가장 큰 것**의 `status`를 추출
4. 그 status 배열을 `enchantOptions`로 변환하여 등록 API에 보냄

```
예시) cardInfo.enchant 중 upgrade=2인 항목의 status:
  힘: 110, 지능: 110, 체력: 110, 정신력: 110, 캐스트속도: 7%, 모험가 명성: 210

→ enchantOptions:
  [
    { "name": "힘", "value": "110" },
    { "name": "지능", "value": "110" },
    { "name": "체력", "value": "110" },
    { "name": "정신력", "value": "110" },
    { "name": "캐스트속도", "value": "7%" },
    { "name": "모험가 명성", "value": "210" }
  ]
```

> ⚠️ **value는 반드시 문자열(String)으로 보내야 합니다.** 숫자여도 `"110"` 형태로.

### 1-4. 등록 API 정리

| 등록 대상 | API | category 값 | 추가 입력 |
|----------|-----|------------|----------|
| 마법부여 카드 | `POST /api/admin/analysis/standard/enchant` | `ENCHANT_CARD` | position(D/B), slotName, enchantOptions |
| 마법부여 보주 | `POST /api/admin/analysis/standard/enchant` | `ENCHANT_JEWEL` | position(D/B), slotName, enchantOptions |
| 융합석 | `POST /api/admin/analysis/standard` | `FUSION` | slotName |
| 최종급 장비 | `POST /api/admin/analysis/standard` | `BEST_EQUIPMENT` | slotName, itemRarity |
| 레거시 무기 | `POST /api/admin/analysis/standard` | `LEGACY_WEAPON` | slotName(무기) |
| 디레지에 업그레이드 | `POST /api/admin/analysis/standard` | `DIREGGIE_UPGRADE` | slotName(방어구), itemRarity |
| 크리처 | `POST /api/admin/analysis/standard` | `CREATURE` | - |
| 크리처 장비 | `POST /api/admin/analysis/standard` | `CREATURE_EQUIP` | - |
| 오라 아바타 | `POST /api/admin/analysis/standard` | `AURA_AVATAR` | - |

### 1-5. 등록된 기준 관리

| 기능 | API |
|------|-----|
| 전체 조회 | `GET /api/admin/analysis/standard` |
| 카테고리별 조회 | `GET /api/admin/analysis/standard/category/{category}` |
| 카테고리+부위별 조회 | `GET /api/admin/analysis/standard/category/{category}/slot?slotName={부위}` |
| 단건 조회 | `GET /api/admin/analysis/standard/{id}` |
| 삭제 | `DELETE /api/admin/analysis/standard/{id}` |

---

## 📄 페이지 2: 사용자 - 캐릭터 분석 결과

### 화면 흐름

```
[캐릭터 조회] → characterId 획득 → [분석 API 호출] → [분석 결과 표시]
```

### 2-1. 캐릭터 조회 (기존 API)

```
GET /api/dnf/character?server=cain&nickname=갓파더
```

→ 응답에서 `characterId`를 가져옴 (DB에 없으면 자동 저장됨)

### 2-2. 분석 호출 (인증 불필요)

```
GET /api/dnf/analysis/{characterId}
```

### 2-3. 분석 응답 구조 요약

```
{
  characterId, characterName, position, jobGrowName, fame,

  slotAnalysisList: [         ← 부위별 분석 (13개 부위)
    {
      slotName: "무기",
      currentItemName: "흑야의 달빛",
      currentItemRarity: "태초",

      equipmentAnalysis: {    ← 최종급 장비 여부
        matched: true/false,
        currentValue: "현재 장비명",
        registeredStandards: [...]   ← 등록된 기준 목록
      },

      enchantAnalysis: {      ← 마법부여 분석
        matched: true/false,
        currentOptions: [...],       ← 현재 인챈트 옵션
        matchedStandard: {...},      ← 일치한 기준 (matched=true일 때)
        registeredStandards: [...]   ← 등록된 기준 목록
      },

      fusionAnalysis: {       ← 융합석 분석 (해당 부위만)
        matched: true/false,
        currentValue: "현재 융합석명",
        ...
      },

      upgradeAnalysis: {      ← 업그레이드 분석 (부위별 다름)
        matched: true/false,
        analysisType: "디레지에 레거시 무기" | "디레지에 업그레이드" | "흑아 업그레이드",
        ...
      }
    },
    ... (13개 부위 반복)
  ],

  creatureAnalysis: {         ← 크리처 분석
    creatureResult: { matched, currentValue, ... },
    creatureEquipResults: [ { matched, currentValue, ... }, ... ]
  },

  auraAvatarAnalysis: {       ← 오라 아바타 분석
    result: { matched, currentValue, ... }
  },

  summary: {                  ← 전체 요약
    totalItems: 25,
    matchedItems: 20,
    unmatchedItems: 5,
    achievementRate: 80.0,    ← 달성률 (%)
    unmatchedSlots: [         ← 미달성 목록
      "상의 - 마법부여",
      "오라 아바타"
    ]
  }
}
```

### 2-4. 부위별 분석 항목이 뭐가 있는지

| 부위 | 장비 | 마법부여 | 융합석 | 업그레이드 |
|------|:----:|:------:|:-----:|:---------:|
| **무기** | ✅ | ✅ | ❌ | 레거시 무기 |
| **머리어깨, 상의, 하의, 벨트, 신발** | ✅ | ✅ | ✅ | 디레지에 업그레이드 |
| **팔찌, 목걸이, 반지** | ✅ | ✅ | ✅ | 흑아 업그레이드 |
| **보조장비, 귀걸이, 마법석** | ✅ | ✅ | ✅ | ❌ |
| **칭호** | ✅ | ✅ | ❌ | ❌ |

> `null`인 항목은 해당 부위에 적용되지 않는 분석이므로 UI에 표시하지 않으면 됩니다.

### 2-5. UI 표현 제안

각 분석 항목의 `matched` 값으로 표시:
- `matched: true` → ✅ 종결 (초록)
- `matched: false` → ❌ 미달성 (빨강) + 현재 값과 기준 값을 보여줌

상단에 `summary.achievementRate`로 전체 달성률 게이지 표시 가능.

---

## 📋 전체 API 엔드포인트 요약

### 관리자 전용 (인증 필요: `X-Admin-Key` 헤더)

| Method | URL | 설명 |
|--------|-----|------|
| GET | `/api/admin/item/search?itemName={검색어}` | 아이템 검색 |
| GET | `/api/admin/item/{itemId}` | 아이템 상세 조회 |
| POST | `/api/admin/analysis/standard/enchant` | 마법부여 기준 등록 |
| POST | `/api/admin/analysis/standard` | 일반 기준 등록 |
| GET | `/api/admin/analysis/standard` | 전체 기준 조회 |
| GET | `/api/admin/analysis/standard/category/{category}` | 카테고리별 조회 |
| GET | `/api/admin/analysis/standard/category/{category}/slot?slotName={부위}` | 카테고리+부위별 조회 |
| GET | `/api/admin/analysis/standard/{id}` | 단건 조회 |
| DELETE | `/api/admin/analysis/standard/{id}` | 기준 삭제 |

### 공개 (인증 불필요)

| Method | URL | 설명 |
|--------|-----|------|
| GET | `/api/dnf/character?server={서버}&nickname={닉네임}` | 캐릭터 조회 (기존) |
| GET | `/api/dnf/analysis/{characterId}` | 캐릭터 분석 |

---

## ⚠️ 주의사항

1. **마법부여 옵션의 value는 문자열로 전송** — 숫자 `110`이 아닌 `"110"`, 퍼센트는 `"7%"`
2. **마법부여 등록 시 가장 높은 upgrade 레벨의 옵션을 사용** — enchant 배열에서 upgrade 값이 최대인 항목
3. **분석 API 호출 전에 캐릭터가 DB에 있어야 함** — 먼저 `GET /api/dnf/character`로 한 번 조회
4. **분석 응답에서 null인 항목은 해당 부위에 적용 안 됨** — UI에서 숨기면 됨
5. **상세 API 스펙은 `API_DOCS.md` 참고** — Request/Response 전체 JSON 예시 있음

