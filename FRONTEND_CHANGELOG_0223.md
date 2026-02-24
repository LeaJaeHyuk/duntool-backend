# 🔄 프론트엔드 변경사항 안내 (2026-02-23)

> 백엔드 API 구조 변경에 따른 프론트엔드 대응 필요 사항입니다.  
> 상세 스펙은 `API_DOCS.md`를 참고해주세요.

---

## 1. 관리자 - 기준 등록 폼 변경

### 1-1. 칭호 / 크리처 / 오라 아바타 → 옵션 기반 등록으로 변경

기존에는 아이템 **이름**으로만 등록했지만, 이제 **옵션(name + value) 배열**로 등록해야 합니다.

**해당 카테고리**: `CREATURE`, `AURA_AVATAR`, `TITLE`

**기존 방식 (더 이상 사용하지 않음)**:
```json
{
  "category": "CREATURE",
  "itemName": "SD 흰 구름 전령 에를리히"
}
```

**변경된 방식**:
```json
{
  "category": "CREATURE",
  "itemName": "SD 흰 구름 전령 에를리히",
  "options": [
    { "name": "힘", "value": "200" },
    { "name": "지능", "value": "200" },
    { "name": "최종 데미지", "value": "15%" }
  ]
}
```

> ⚠️ `options`는 필수입니다. 비어있으면 등록 실패합니다.  
> ⚠️ 모험가 명성은 서버에서 자동 제외되므로 보내도 무관합니다.

### 1-2. `TITLE` 카테고리 신규 추가

칭호가 기존 장비 부위(`EQUIPMENT_SLOTS`)에서 분리되었습니다.

| 카테고리 | 의미 | 등록 방식 |
|----------|------|----------|
| `TITLE` | 최종급 칭호 | 옵션(name+value) 기반 |

**등록 예시**:
```json
{
  "category": "TITLE",
  "itemName": "최종급 칭호 이름",
  "options": [
    { "name": "모든 속성 강화", "value": "25" },
    { "name": "공격력 증가", "value": "10%" }
  ]
}
```

### 1-3. 모든 일반 기준 등록에 `position` 필드 추가

기존에는 마법부여만 포지션(D/B)을 지정할 수 있었는데, 이제 **모든 카테고리**에서 포지션을 지정할 수 있습니다.

| 값 | 의미 |
|---|------|
| `D` | 딜러 전용 |
| `B` | 버퍼 전용 |
| `ALL` | 공통 (기본값) |

**미입력 시 자동으로 `ALL`이 됩니다.**

```json
{
  "category": "BEST_EQUIPMENT",
  "position": "D",
  "slotName": "상의",
  "itemId": "...",
  "itemName": "찬란한 황금향의 플레이트 아머",
  "itemRarity": "태초"
}
```

> 분석 시 캐릭터 포지션에 맞는 기준 + ALL(공통) 기준이 함께 비교됩니다.

### 1-4. 모든 기준 등록에 `obtainType` / `obtainName` 필드 추가

아이템의 **획득처 정보**를 함께 등록할 수 있습니다. 선택 필드입니다.

| 필드 | 타입 | 필수 | 설명 | 예시 |
|------|------|:----:|------|------|
| `obtainType` | String | ❌ | 획득처 유형 | `"레기온, 레이드"` |
| `obtainName` | String | ❌ | 획득처 이름 | `"검은 질병의 디레지에"` |

```json
{
  "category": "BEST_EQUIPMENT",
  "position": "ALL",
  "slotName": "상의",
  "itemName": "찬란한 황금향의 플레이트 아머",
  "itemRarity": "태초",
  "obtainType": "레기온, 레이드",
  "obtainName": "검은 질병의 디레지에"
}
```

> 마법부여 등록(`/enchant`), 일반 등록(`/standard`), 배치 등록(`/batch`) 모두 동일하게 적용됩니다.

### 1-5. 배치 등록에도 `position` 추가

**일반 배치 등록** 요청 구조가 변경되었습니다.

```json
{
  "category": "BEST_EQUIPMENT",
  "position": "D",
  "items": [
    {
      "position": "D",
      "slotName": "상의",
      "itemId": "...",
      "itemName": "찬란한 황금향의 플레이트 아머",
      "itemRarity": "태초",
      "obtainType": "레기온, 레이드",
      "obtainName": "검은 질병의 디레지에"
    },
    {
      "slotName": "하의",
      "itemId": "...",
      "itemName": "찬란한 황금향의 플레이트 아머 - 하의",
      "itemRarity": "태초"
    }
  ]
}
```

> 개별 item에 `position`이 있으면 그것을 사용하고, 없으면 상위의 공통 `position` 값을 사용합니다.

---

## 2. 관리자 - 기준 목록 조회 응답 변경

조회 응답(`StandardResponse`)에 아래 필드가 추가되었습니다.

| 추가된 필드 | 타입 | 설명 |
|------------|------|------|
| `obtainType` | String | 획득처 유형 (없으면 `null`) |
| `obtainName` | String | 획득처 이름 (없으면 `null`) |

```json
{
  "id": 2,
  "category": "FUSION",
  "position": "ALL",
  "slotName": "상의",
  "itemId": "09f9260d5f1acd3a78eba9d19b58456f",
  "itemName": "욕망 : 잃어버린 영혼",
  "itemRarity": null,
  "obtainType": "레기온, 레이드",
  "obtainName": "검은 질병의 디레지에",
  "createdAt": "2026-02-22T12:00:00",
  "enchantOptions": null
}
```

> 기존에 있던 필드는 그대로이고, `obtainType`과 `obtainName`만 추가된 것입니다.

---

## 3. 사용자 - 분석 결과 응답 구조 변경

### 3-1. `slotAnalysisList` → 12개 부위 (칭호 제외)

기존에 칭호가 부위 분석 목록에 포함되어 있었지만, 이제 별도 필드로 분리되었습니다.

**분석 대상 부위 (12개)**:
```
무기, 머리어깨, 상의, 하의, 벨트, 신발,
팔찌, 목걸이, 반지, 보조장비, 귀걸이, 마법석
```

### 3-2. `titleAnalysis` 필드 신규 추가

응답 최상위에 `titleAnalysis` 필드가 추가되었습니다.

```json
{
  "characterId": "...",
  "slotAnalysisList": [...],
  "creatureAnalysis": {...},
  "auraAvatarAnalysis": {...},
  "titleAnalysis": {
    "result": {
      "matched": true,
      "analysisType": "최종급 칭호",
      "currentItemId": "...",
      "currentItemName": "현재 장착 칭호 이름",
      "currentOptions": [
        { "name": "모든 속성 강화", "value": "25" },
        { "name": "공격력 증가", "value": "10%" }
      ],
      "matchedStandard": {
        "standardId": 70,
        "itemId": "...",
        "itemName": "등록된 칭호 기준 이름",
        "options": [
          { "name": "모든 속성 강화", "value": "25" },
          { "name": "공격력 증가", "value": "10%" }
        ]
      },
      "registeredStandards": [...]
    }
  },
  "summary": {...}
}
```

### 3-3. `creatureAnalysis.creatureResult` 타입 변경

크리처 본체 분석이 **이름 비교**에서 **옵션 비교**로 변경되었습니다.

**기존 (ItemAnalysisResult)**:
```json
{
  "creatureResult": {
    "matched": true,
    "analysisType": "최종급 크리처",
    "currentValue": "크리처명",
    "matchedStandardName": "크리처명",
    "registeredStandards": [{ "standardId": 50, "itemName": "크리처명" }]
  }
}
```

**변경 (OptionAnalysisResult)**:
```json
{
  "creatureResult": {
    "matched": true,
    "analysisType": "최종급 크리처",
    "currentItemId": "b2358abfe3ea375267720b1a9d3dd598",
    "currentItemName": "SD 흰 구름 전령 에를리히",
    "currentOptions": [
      { "name": "힘", "value": "200" },
      { "name": "지능", "value": "200" },
      { "name": "최종 데미지", "value": "15%" }
    ],
    "matchedStandard": {
      "standardId": 50,
      "itemId": "b2358abfe3ea375267720b1a9d3dd598",
      "itemName": "SD 흰 구름 전령 에를리히",
      "options": [
        { "name": "힘", "value": "200" },
        { "name": "지능", "value": "200" },
        { "name": "최종 데미지", "value": "15%" }
      ]
    },
    "registeredStandards": [...]
  }
}
```

> 크리처 **장비(아티팩트)** 분석은 기존과 동일합니다 (이름 비교, `ItemAnalysisResult`).

### 3-4. `auraAvatarAnalysis.result` 타입 변경

오라 아바타도 크리처와 동일하게 **옵션 비교**로 변경되었습니다.

**변경 후**:
```json
{
  "auraAvatarAnalysis": {
    "result": {
      "matched": false,
      "analysisType": "최종급 오라 아바타",
      "currentItemId": "...",
      "currentItemName": "현재 오라명",
      "currentOptions": [
        { "name": "힘", "value": "100" },
        { "name": "지능", "value": "100" }
      ],
      "matchedStandard": null,
      "registeredStandards": [
        {
          "standardId": 60,
          "itemId": "...",
          "itemName": "최종 오라 기준",
          "itemRarity": null,
          "options": [
            { "name": "힘", "value": "200" },
            { "name": "지능", "value": "200" }
          ]
        }
      ]
    }
  }
}
```

### 3-5. `currentItemId` 필드 추가

모든 분석 결과에 현재 장착 아이템의 **아이템 ID**가 추가되었습니다.

| 위치 | 필드 |
|------|------|
| `slotAnalysisList[].currentItemId` | 장비 부위별 아이템 ID |
| `creatureAnalysis.creatureResult.currentItemId` | 크리처 아이템 ID |
| `auraAvatarAnalysis.result.currentItemId` | 오라 아바타 아이템 ID |
| `titleAnalysis.result.currentItemId` | 칭호 아이템 ID |

> 아이템 상세 페이지 링크, 아이콘 표시 등에 활용할 수 있습니다.

### 3-6. 기준 정보에 `itemId` 추가

분석 응답 내 기준 정보 객체들에 `itemId`가 추가되었습니다.

| 객체 | 추가 필드 |
|------|----------|
| `matchedStandard` | `itemId` |
| `registeredStandards[]` | `itemId` |
| `StandardItemInfo` (장비/융합석/업그레이드 등) | `itemId` |

### 3-7. 업그레이드 달성 시 최종급 장비 자동 달성

업그레이드 장비(디레지에 업그레이드, 디레지에 레거시 무기, 흑아 업그레이드)가 `matched: true`인 경우, 같은 부위의 **최종급 장비(`equipmentAnalysis`)도 자동으로 `matched: true`**가 됩니다.

**예시 상황**:
- 최종급 장비: "찬란한 황금향의 플레이트 아머"
- 디레지에 업그레이드: "잠식 : 찬란한 황금향의 플레이트 아머"
- 캐릭터가 "잠식 : 찬란한 황금향의 플레이트 아머"를 장착 중일 때:
  - `upgradeAnalysis.matched` = `true`
  - `equipmentAnalysis.matched` = `true` (자동 달성)
  - `equipmentAnalysis.matchedStandardName` = `"잠식 : 찬란한 황금향의 플레이트 아머 (상위 장비 달성)"`

**흑아 악세사리도 동일**:
- 최종급 장비: "최종급 팔찌"
- 캐릭터가 "흑아 : 최종급 팔찌"를 장착 중일 때:
  - `upgradeAnalysis.matched` = `true`
  - `equipmentAnalysis.matched` = `true` (자동 달성)

> 프론트에서 `matchedStandardName`에 `"(상위 장비 달성)"` 텍스트가 포함될 수 있으므로, UI 표시 시 참고해주세요.

---

## 4. 변경 전후 비교 요약

### 카테고리 목록 (변경)

| category | 의미 | 등록 방식 | 변경사항 |
|----------|------|----------|---------|
| `ENCHANT_CARD` | 마법부여 카드 | 옵션 기반 | 변경 없음 |
| `ENCHANT_JEWEL` | 마법부여 보주 | 옵션 기반 | 변경 없음 |
| `FUSION` | 최종급 융합석 | 이름 기반 | `position` 추가 |
| `BEST_EQUIPMENT` | 최종급 장비 | 이름+레어리티 | `position` 추가 |
| `LEGACY_WEAPON` | 디레지에 레거시 무기 | 이름 기반 | `position` 추가 |
| `DIREGGIE_UPGRADE` | 디레지에 업그레이드 | 이름+레어리티 | `position` 추가 |
| `CREATURE` | 최종급 크리처 | ~~이름~~ → **옵션** | 🔴 **변경됨** |
| `CREATURE_EQUIP` | 최종급 크리처 장비 | 이름 기반 | `position` 추가 |
| `AURA_AVATAR` | 최종급 오라 아바타 | ~~이름~~ → **옵션** | 🔴 **변경됨** |
| `TITLE` | 최종급 칭호 | **옵션** | 🟢 **신규** |

### 분석 응답 구조 (변경)

| 필드 | 변경사항 |
|------|---------|
| `slotAnalysisList` | 12개 부위 (칭호 제외됨) |
| `slotAnalysisList[].currentItemId` | 🟢 **추가** |
| `creatureAnalysis.creatureResult` | 🔴 `ItemAnalysisResult` → `OptionAnalysisResult` |
| `auraAvatarAnalysis.result` | 🔴 `ItemAnalysisResult` → `OptionAnalysisResult` |
| `titleAnalysis` | 🟢 **신규 필드** |
| `matchedStandard.itemId` | 🟢 **추가** |
| `registeredStandards[].itemId` | 🟢 **추가** |
| `equipmentAnalysis` | 업그레이드 달성 시 자동 `matched: true` |

### 2026-02-24 추가 변경

| 필드 | 변경사항 |
|------|---------|
| `dominantSetId` | 🟢 **신규** - 분석 응답 최상위에 추가 (주력 세트 ID) |
| `dominantSetName` | 🟢 **신규** - 분석 응답 최상위에 추가 (주력 세트 이름) |
| `StandardItemInfo.setItemId` | 🟢 **추가** - registeredStandards에 세트 ID |
| `StandardItemInfo.setItemName` | 🟢 **추가** - registeredStandards에 세트 이름 |
| 기준 등록 요청에 `setItemId`/`setItemName` | 🟢 **추가** (선택 필드) |
| 기준 조회 응답에 `setItemId`/`setItemName` | 🟢 **추가** |

### 2026-02-24 대규모 구조 변경 (tier 기반)

#### 🔴 카테고리 통합
| 삭제된 카테고리 | 통합된 카테고리 |
|---------------|---------------|
| `BEST_EQUIPMENT` | → `EQUIPMENT` (tier: 1) |
| `LEGACY_WEAPON` | → `EQUIPMENT` (tier: 1 또는 2) |
| `DIREGGIE_UPGRADE` | → `EQUIPMENT` (tier: 2) |

- **흑아 장비**: 코드 하드코딩 제거 → 관리자가 `EQUIPMENT` tier 2로 등록

#### 🟢 신규 필드
| 필드 | 설명 |
|------|------|
| 기준 등록/조회: `tier` | EQUIPMENT 카테고리 전용 (1=기본 최종급, 2=업그레이드급. 숫자가 클수록 상위) |
| 기준 등록: `obtains` | 획득처 **배열** (여러 개 등록 가능). 기존 `obtainType`/`obtainName` 단일 필드 삭제됨 |
| 기준 조회: `obtains` | 획득처 배열 응답 |

#### 🔴 분석 응답 구조 변경
| 이전 | 이후 |
|------|------|
| `equipmentAnalysis: ItemAnalysisResult` | `equipmentAnalysis: TierEquipmentAnalysis` |
| `upgradeAnalysis: ItemAnalysisResult` | **삭제** (equipmentAnalysis에 tier로 통합) |

#### TierEquipmentAnalysis 구조
```json
{
  "overallMatched": true,
  "highestMatchedTier": 2,
  "tierResults": [
    {
      "tier": 2,
      "matched": true,
      "autoPassedByHigherTier": false,
      "currentItemId": "...",
      "currentValue": "잠식 : 짙은 그림자를 입은 죽음 상의",
      "currentRarity": "태초",
      "matchedStandardItemId": "...",
      "matchedStandardName": "잠식 : 짙은 그림자를 입은 죽음 상의",
      "registeredStandards": [...]
    },
    {
      "tier": 1,
      "matched": true,
      "autoPassedByHigherTier": true,
      "currentItemId": "...",
      "currentValue": "잠식 : 짙은 그림자를 입은 죽음 상의",
      "currentRarity": "태초",
      "matchedStandardItemId": null,
      "matchedStandardName": "(상위 티어 달성)",
      "registeredStandards": [...]
    }
  ]
}
```

---

## 5. 프론트 작업 체크리스트

### 관리자 페이지
- [ ] 크리처/오라 아바타 등록 폼: 옵션(name+value) 입력 UI 추가
- [ ] `TITLE` 카테고리 등록 UI 추가 (옵션 기반)
- [ ] 모든 등록 폼에 `position` 선택 UI 추가 (D / B / ALL)
- [ ] 획득처를 **배열(`obtains`)** 형태로 등록 (여러 획득 경로 등록 가능)
- [ ] 배치 등록 시 공통 `position` + 개별 `position` override 처리
- [ ] 기준 목록 조회에서 `obtains` 배열 표시
- [ ] 장비 기준 등록 시 `setItemId`, `setItemName` 입력 필드 추가 (선택)
- [ ] 기준 목록 조회에서 `setItemId`, `setItemName` 표시
- [ ] 🔴 카테고리 `BEST_EQUIPMENT`/`LEGACY_WEAPON`/`DIREGGIE_UPGRADE` → `EQUIPMENT`로 변경
- [ ] 🔴 `EQUIPMENT` 등록 시 `tier` 필드 추가 (필수, 1 이상)

### 사용자 분석 페이지
- [ ] `titleAnalysis` 영역 추가 (칭호 분석 결과 표시)
- [ ] `creatureAnalysis.creatureResult` 표시 변경 (옵션 목록 표시)
- [ ] `auraAvatarAnalysis.result` 표시 변경 (옵션 목록 표시)
- [ ] `currentItemId`를 활용한 아이템 링크/아이콘 표시 (선택)
- [ ] 🔴 `equipmentAnalysis` → `TierEquipmentAnalysis` 타입으로 변경
- [ ] 🔴 `upgradeAnalysis` 제거 (더 이상 없음)
- [ ] 🔴 tier별 결과(`tierResults`) 표시 UI 구현
- [ ] `autoPassedByHigherTier` 처리 (상위 티어 달성 표시)
- [ ] `matchedStandardName`에 `"(상위 티어 달성)"` 포함 시 UI 처리
- [ ] 부위 목록에서 칭호 제거 (12개 부위만 표시)
- [ ] `dominantSetId`/`dominantSetName`으로 주력 세트 정보 표시



