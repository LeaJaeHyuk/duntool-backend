# API Documentation

## DNF 캐릭터 API

### 1. 캐릭터 종합 정보 조회 (DB 우선)
- **URL**: `GET /api/dnf/character`
- **설명**: 던전앤파이터 캐릭터의 종합 정보를 조회합니다.
- **조회 로직**:
  1. **DB에 해당 캐릭터가 이미 있는 경우** → DB에서만 조회하여 응답 (던파 API 호출 없음, 빠름)
  2. **DB에 해당 캐릭터가 없는 경우** → 던파 API 호출 → DB에 데이터 저장 → 응답
- **주의사항**:
  - DB 조회 시: `combatStats`(계산된 전투 스탯), `rawStatus`는 null. `itemDetail`은 DB에 저장된 데이터로 포함됨.
  - 던파 API 호출 시: `itemDetail`, `combatStats`, `rawStatus` 모두 포함
- **참고**: DB에 이미 있는 캐릭터의 데이터를 최신화하려면 `POST /api/dnf/character/db/update` API를 사용하세요.

#### Request Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| server | String | ✅ | 서버 ID (예: "cain", "diregie") |
| nickname | String | ✅ | 캐릭터명 |

#### Response (DnfCharacterFullInfoDto)
```json
{
  "serverId": "cain",
  "characterId": "3a463e6f579e84957d5db3ef4e0ca68d",
  "characterName": "갓파더",
  "level": 115,
  "jobId": "986c2b3d72ee0e4a0b7fcfbe786d4e02",
  "jobGrowId": "37495b941da3b1661bc900e68ef3b2c6",
  "jobName": "총검사",
  "jobGrowName": "眞 히트맨",
  "fame": 80508,
  "adventureName": "흑조군단",
  "guildId": "85c0b9f2b24d5f8ecc70b490bb7e4cfa",
  "guildName": "A  R  T",
  "characterImageUrl": "https://img-api.neople.co.kr/df/servers/cain/characters/3a463e6f579e84957d5db3ef4e0ca68d?zoom=1",
  "position": "D",
  "combatPower": 0,
  "status": {
    "hp": 100000,
    "mp": 50000,
    "strength": 5000,
    "intelligence": 5000,
    "vitality": 3000,
    "spirit": 3000,
    "physicalAttack": 10000,
    "magicalAttack": 10000,
    "independentAttack": 10000,
    "physicalCritical": 97.5,
    "magicalCritical": 97.5,
    "attackSpeed": 30.0,
    "castingSpeed": 30.0,
    "moveSpeed": 30.0,
    "cooldownReduction": 30.0,
    "cooldownRecovery": null,
    "finalCooldownReduction": null,
    "fireEnhancement": 200,
    "waterEnhancement": 200,
    "lightEnhancement": 200,
    "darkEnhancement": 200,
    "attackPowerIncrease": 100.0,
    "finalDamageIncrease": 50.0,
    "buffPower": 0,
    "buff": [
      {
        "name": "모험단 버프",
        "level": 46,
        "status": [
          { "name": "힘", "value": 290 },
          { "name": "지능", "value": 290 },
          { "name": "체력", "value": 290 },
          { "name": "정신력", "value": 290 }
        ]
      }
    ],
    "rawStatus": null
  },
  "equipment": [
    {
      "slotId": "WEAPON",
      "slotName": "무기",
      "itemId": "cee3d65f9b96bc9356a38f8fe37222bc",
      "itemName": "만월 : 월광야천도",
      "itemTypeId": "4ffb6f14b86f5c818a925bf58022686e",
      "itemType": "무기",
      "itemTypeDetailId": "522f20791f2dde6d3e63723b14ff1f35",
      "itemTypeDetail": "장도",
      "itemAvailableLevel": 115,
      "itemRarity": "태초",
      "setItemId": null,
      "setItemName": null,
      "reinforce": 13,
      "itemGradeName": "최상급",
      "amplificationName": "",
      "refine": 0,
      "enchant": {
        "status": [
          { "name": "모든 속성 강화", "value": 15 },
          { "name": "물리 공격력", "value": 30 }
        ],
        "reinforceSkill": [
          {
            "jobId": "...",
            "jobName": "공통",
            "skills": [
              { "skillId": "...", "name": "스킬명", "value": 1 }
            ]
          }
        ]
      },
      "fusionOption": {
        "options": [
          {
            "buff": 3360,
            "explain": "최종 데미지 11% 증가\n...",
            "explainDetail": "최종 데미지 11% 증가\n...",
            "buffExplain": "버프력 3360",
            "buffExplainDetail": "버프력 3360"
          }
        ]
      },
      "upgradeInfo": {
        "itemId": "...",
        "itemName": "업그레이드 아이템명",
        "itemRarity": "에픽",
        "setItemId": "",
        "setItemName": "",
        "setPoint": 0
      },
      "tune": [
        {
          "level": 2,
          "upgrade": false,
          "setPoint": 0,
          "status": [
            { "name": "최종 데미지", "value": "374.2%" }
          ]
        }
      ],
      "itemImageUrl": "https://img-api.neople.co.kr/df/items/cee3d65f9b96bc9356a38f8fe37222bc",
      "itemDetail": null
    }
  ],
  "setItemInfo": [
    {
      "setItemId": "e23286107ba4328af86c83aabc347e9e",
      "setItemName": "무리의 길잡이 세트",
      "setItemRarityName": "태초",
      "active": {
        "explain": "세트 효과 설명...",
        "explainDetail": "세트 효과 상세 설명...",
        "buffExplain": "버프 효과 설명...",
        "buffExplainDetail": "버프 효과 상세...",
        "status": [
          { "name": "모험가 명성", "value": 23000 },
          { "name": "버프력", "value": 50400 },
          { "name": "최종 데미지", "value": "359.0%" }
        ],
        "setPoint": { "current": 2555, "min": 2550, "max": 2550 }
      },
      "slotInfo": [
        { "itemNo": "660443400103e59e4c2563649e037608", "slotId": "JACKET", "slotName": "상의", "itemRarity": "에픽", "fusionStone": false }
      ]
    }
  ],
  "avatar": [
    {
      "slotId": "HEADGEAR",
      "slotName": "모자 아바타",
      "itemId": "7d06b3a6a5973a0bb4ff90c534ba4b94",
      "itemName": "레어 모자 클론 아바타",
      "itemRarity": "레어",
      "clone": { "itemId": "1e6574d446e6f15268817867ff9df77f", "itemName": "진 히트맨의 옅어진 상처[A타입]", "itemDetail": null },
      "optionAbility": "정신력 55 증가",
      "emblems": [
        { "slotNo": 1, "slotColor": "붉은빛", "itemId": "975098dc00892f81536e1115f2633ed9", "itemName": "찬란한 붉은빛 엠블렘[힘]", "itemRarity": "유니크", "itemDetail": null }
      ],
      "itemImageUrl": "",
      "itemDetail": null
    }
  ],
  "creature": {
    "itemId": "b2358abfe3ea375267720b1a9d3dd598",
    "itemName": "SD 흰 구름 전령 에를리히",
    "itemRarity": "레어",
    "clone": { "itemId": "9d9375bd93c3d647eb18a75e33e452aa", "itemName": "파핑파핑 8비트 진 히트맨", "itemDetail": null },
    "artifact": [
      { "slotColor": "RED", "itemId": "38902bca473e1a2f8c91e1ffa9ea5fdd", "itemName": "[이벤트]칠흑같은 황혼의 공명", "itemAvailableLevel": 0, "itemRarity": "유니크", "itemImageUrl": "", "itemDetail": null }
    ],
    "itemImageUrl": "",
    "itemDetail": null
  },
  "flag": {
    "itemId": "6b8c084337908366810e47f2913619cf",
    "itemName": "영광스러운 승리의 휘장",
    "itemRarity": "에픽",
    "reinforce": 12,
    "reinforceStatus": [
      { "name": "공격력 증가", "value": 467.5 },
      { "name": "버프력", "value": 567 },
      { "name": "모험가 명성", "value": 283 }
    ],
    "gems": [
      { "slotNo": 1, "itemId": "9ef04aeb40ec0a392d32a836388d51b7", "itemName": "찬란한 용기의 젬", "itemRarity": "레전더리", "itemImageUrl": "", "itemDetail": null }
    ],
    "itemImageUrl": "",
    "itemDetail": null
  },
  "mistAssimilation": {
    "level": 10,
    "expRate": "9.69%",
    "status": [
      { "name": "힘", "value": 100 },
      { "name": "지능", "value": 100 },
      { "name": "체력", "value": 100 },
      { "name": "정신력", "value": 100 },
      { "name": "모험가 명성", "value": 500 },
      { "name": "버프력", "value": 1000 },
      { "name": "최종 데미지", "value": "20.5%" }
    ]
  },
  "skillStyle": {
    "hash": "",
    "active": [
      { "skillId": "...", "name": "스킬명", "level": 30, "requiredLevel": 1 }
    ],
    "passive": [
      { "skillId": "...", "name": "패시브명", "level": 10, "requiredLevel": 1 }
    ]
  },
  "buffSkillEquip": {
    "skillInfo": {
      "skillId": "1721e94897e9961d5c98130a13392f17",
      "name": "전술 지휘",
      "option": {
        "level": 20,
        "desc": "버프 지속 시간 : {value1}초\n...",
        "values": ["-", "90", "20", "20", "20", "15", "15", "15"]
      }
    },
    "equipment": [],
    "avatar": [],
    "creature": null
  },
  "combatStats": null,
  "raidClearCount": [
    {
      "raidName": "바칼 레이드",
      "clearNormal": 5,
      "clearSingle": 3,
      "clearHard": 2,
      "clearMatching": 1,
      "totalClears": 11,
      "lastClearedAt": "2026-02-15 20:30"
    }
  ]
}
```

> **참고**
> - `combatStats`, `rawStatus`는 던파 API 직접 호출 시에만 포함됩니다. DB 조회 시에는 null입니다.
> - `itemDetail`은 DB 조회 시에도 DB에 저장된 데이터로 포함됩니다.
> - `combatPower`는 별도로 관리되는 값이며, 설정 전까지 null입니다.

---

### 1-1. 캐릭터 종합 정보 조회 (DB 전용)
- **URL**: `GET /api/dnf/character/db`
- **설명**: DB에 저장된 캐릭터 종합 정보만 조회합니다. 던파 API를 호출하지 않으므로 빠릅니다.
- **주의**: 먼저 `GET /api/dnf/character` 또는 `POST /api/dnf/character/db/update`로 한 번 이상 조회하여 DB에 저장된 캐릭터만 가능합니다.

#### Request Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| server | String | ✅ | 서버 ID (예: "cain", "diregie") |
| nickname | String | ✅ | 캐릭터명 |

#### Response
- 1번 API와 동일한 `DnfCharacterFullInfoDto` 구조
- `itemDetail`: DB에 저장된 데이터로 포함
- `combatStats`, `rawStatus`: 항상 null

#### Error (캐릭터가 DB에 없는 경우)
- HTTP 400

---

### 1-2. 캐릭터 종합 정보 조회 (DB - characterId)
- **URL**: `GET /api/dnf/character/db/{characterId}`
- **설명**: characterId로 DB에 저장된 캐릭터 종합 정보를 조회합니다.

#### Path Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| characterId | String | ✅ | 캐릭터 ID (32자리 해시) |

#### Response
- 1-1과 동일

---

### 1-3. 캐릭터 데이터 업데이트 (강제 최신화)
- **URL**: `POST /api/dnf/character/db/update`
- **설명**: 던파 API를 호출하여 캐릭터 데이터를 **강제로 최신화**하고, 업데이트된 데이터를 반환합니다.
- **동작**: 던파 API 호출 → DB 전체 갱신 → 레이드 클리어 수 갱신 → 응답
- **용도**: DB에 이미 있는 캐릭터의 장비/능력치 등을 최신 상태로 갱신할 때 사용

#### Request Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| server | String | ✅ | 서버 ID |
| nickname | String | ✅ | 캐릭터명 |

#### Response
- `DnfCharacterFullInfoDto` 구조 (던파 API 호출이므로 `itemDetail`, `combatStats` 포함)

---

### 2. 캐릭터 검색
- **URL**: `GET /api/dnf/character/search`
- **설명**: 서버/캐릭터명으로 캐릭터를 검색합니다. 던파 API 조회 후 DB 동기화합니다.

#### Request Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| serverId | String | ✅ | 서버 ID |
| characterName | String | ✅ | 캐릭터명 |

#### Response (CharacterSearchResponse)
```json
{
  "success": true,
  "message": "캐릭터 조회 성공",
  "isNew": false,
  "adventureNameChanged": false,
  "previousAdventureName": null,
  "character": {
    "characterId": "3a463e6f579e84957d5db3ef4e0ca68d",
    "characterName": "갓파더",
    "position":"D",
    "serverId": "cain",
    "serverName": "카인",
    "adventureName": "흑조군단",
    "fame": 80508,
    "level": 115,
    "jobId": "...",
    "jobName": "총검사",
    "jobGrowId": "...",
    "jobGrowName": "眞 히트맨",
    "guildId": "...",
    "guildName": "A  R  T",
    "isRegistered": true,
    "updatedAt": "2026-02-21T10:30:00"
  }
}
```

---

### 3. 모험단 캐릭터 조회
- **URL**: `GET /api/dnf/character/adventure`
- **설명**: 모험단명으로 DB에 등록된 캐릭터 목록을 조회합니다.

#### Request Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| adventureName | String | ✅ | 모험단명 |

#### Response (AdventureCharacterListResponse)
```json
{
  "adventureName": "흑조군단",
  "totalCount": 3,
  "characters": [
    {
      "characterId": "3a463e6f579e84957d5db3ef4e0ca68d",
      "characterName": "갓파더",
      "serverId": "cain",
      "serverName": "카인",
      "position":"D", 
      "fame": 80508,
      "level": 115,
      "jobId": "...",
      "jobName": "총검사",
      "jobGrowId": "...",
      "jobGrowName": "眞 히트맨",
      "guildId": "...",
      "guildName": "A  R  T",
      "updatedAt": "2026-02-21T10:30:00"
    }
  ]
}
```

---

### 4. 모험단 클리어 수 조회
- **URL**: `GET /api/dnf/character/adventure/clear-count`
- **설명**: 모험단 내 모든 캐릭터의 레이드 클리어 수를 DB에서 조회합니다.

#### Request Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| adventureName | String | ✅ | 모험단명 |

#### Response (AdventureClearCountResponse)
```json
{
  "adventureName": "흑조군단",
  "characterCount": 3,
  "raidSummaries": [
    {
      "raidName": "바칼 레이드",
      "totalNormal": 10,
      "totalSingle": 5,
      "totalHard": 3,
      "totalMatching": 2,
      "grandTotal": 20
    }
  ],
  "characterDetails": [
    {
      "characterId": "3a463e6f579e84957d5db3ef4e0ca68d",
      "characterName": "갓파더",
      "fame": 80508,
      "jobGrowName": "眞 히트맨",
      "raidClears": [
        {
          "raidName": "바칼 레이드",
          "clearNormal": 5,
          "clearSingle": 3,
          "clearHard": 2,
          "clearMatching": 1,
          "total": 11,
          "lastClearedAt": "2026-02-15 20:30",
          "updatedAt": "2026-02-21T10:30:00"
        }
      ],
      "totalClears": 11
    }
  ]
}
```

---

### 5. 모험단 클리어 수 업데이트
- **URL**: `POST /api/dnf/character/adventure/clear-count/update`
- **설명**: 모험단 내 모든 캐릭터의 클리어 수를 던파 API로 조회하여 DB에 저장합니다.

#### Request Body
```json
{
  "adventureName": "흑조군단"
}
```

#### Response (AdventureClearUpdateResponse)
```json
{
  "success": true,
  "message": "3명 중 3명 업데이트 완료",
  "adventureName": "흑조군단",
  "updatedCharacterCount": 3,
  "failedCharacterCount": 0,
  "failedCharacters": []
}
```

---

### 6. 캐릭터 등록 (서버 기반)
- **URL**: `POST /api/dnf/character/register/server`
- **설명**: 서버 ID + 캐릭터명 목록으로 캐릭터를 일괄 등록합니다.

#### Request Body
```json
{
  "serverId": "cain",
  "characterNames": ["갓파더", "캐릭터2"]
}
```

#### Response (CharacterBulkRegisterResponse)
```json
{
  "success": true,
  "message": "2명 등록 완료",
  "adventureName": "흑조군단",
  "successCount": 2,
  "failedCount": 0,
  "registeredCharacters": [
    {
      "characterId": "...",
      "characterName": "갓파더",
      "serverId": "cain",
      "serverName": "카인",
      "fame": 80508,
      "level": 115,
      "jobId": "...",
      "jobName": "총검사",
      "jobGrowId": "...",
      "jobGrowName": "眞 히트맨",
      "guildId": "...",
      "guildName": "A  R  T",
      "updatedAt": "2026-02-21T10:30:00"
    }
  ],
  "failedCharacters": []
}
```

---

### 7. 캐릭터 추가 등록 (모험단 기반)
- **URL**: `POST /api/dnf/character/register/adventure`
- **설명**: 기존 모험단에 캐릭터를 추가 등록합니다. DB에서 서버 ID를 자동 조회합니다.
- **주의**: 해당 모험단에 이미 등록된 캐릭터가 1명 이상 있어야 합니다.

#### Request Body
```json
{
  "adventureName": "흑조군단",
  "characterNames": ["추가캐릭터1"]
}
```

#### Response
- 6번과 동일한 `CharacterBulkRegisterResponse` 구조

---

### 8. 캐릭터 삭제
- **URL**: `DELETE /api/dnf/character/{characterId}`
- **설명**: 캐릭터 정보 및 관련 데이터를 삭제합니다.

#### Path Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| characterId | String | ✅ | 캐릭터 ID (32자리 해시) |

#### Response (CharacterDeleteResponse)
```json
{
  "success": true,
  "message": "캐릭터 삭제 완료",
  "characterId": "3a463e6f579e84957d5db3ef4e0ca68d"
}
```

---

## DNF 레이드 API

### 1. 레이드 클리어 수 조회 (던파 API 직접)
- **URL**: `GET /api/dnf/raid/clear-count`
- **설명**: 던파 API를 직접 호출하여 캐릭터의 레이드 클리어 수를 조회합니다. DB에 저장하지 않습니다.

#### Request Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| serverId | String | ✅ | 서버 ID |
| characterName | String | ✅ | 캐릭터명 |

---

## DNF 랭킹 API

### 1. 전체 랭킹 조회
- **URL**: `GET /api/dnf/ranking/all`
- **설명**: 전체 캐릭터 랭킹을 `combatPower` 기준 내림차순으로 조회합니다.

#### Request Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|--------|------|
| page | int | ❌ | 0 | 페이지 번호 (0-based) |
| size | int | ❌ | 50 | 페이지 크기 |

#### Response (RankingResponse)
```json
{
  "rankingType": "ALL",
  "filterValue": null,
  "page": 0,
  "size": 50,
  "totalElements": 1000,
  "totalPages": 20,
  "rankings": [
    {
      "rank": 1,
      "characterId": "3a463e6f579e84957d5db3ef4e0ca68d",
      "serverId": "cain",
      "serverName": "카인",
      "characterName": "갓파더",
      "level": 115,
      "jobName": "총검사",
      "jobGrowName": "眞 히트맨",
      "fame": 80508,
      "combatPower": null,
      "position": "D",
      "adventureName": "흑조군단",
      "guildName": "A  R  T",
      "characterImageUrl": ""
    }
  ]
}
```

---

### 2. 딜러 랭킹 조회
- **URL**: `GET /api/dnf/ranking/dealer`
- **설명**: 딜러(position = "D") 캐릭터만 조회합니다.

#### Request Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|--------|------|
| page | int | ❌ | 0 | 페이지 번호 |
| size | int | ❌ | 50 | 페이지 크기 |

#### Response
- 전체 랭킹과 동일 (`rankingType: "DEALER"`)

---

### 3. 버퍼 랭킹 조회
- **URL**: `GET /api/dnf/ranking/buffer`
- **설명**: 버퍼(position = "B") 캐릭터만 조회합니다.

#### Request Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|--------|------|
| page | int | ❌ | 0 | 페이지 번호 |
| size | int | ❌ | 50 | 페이지 크기 |

#### Response
- 전체 랭킹과 동일 (`rankingType: "BUFFER"`)

---

### 4. 직업별 랭킹 조회
- **URL**: `GET /api/dnf/ranking/job`
- **설명**: 특정 전직명의 캐릭터만 조회합니다.

#### Request Parameters
| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|--------|------|
| jobGrowName | String | ✅ | - | 전직명 (예: "眞 히트맨", "眞 크루세이더") |
| page | int | ❌ | 0 | 페이지 번호 |
| size | int | ❌ | 50 | 페이지 크기 |

#### Response
- 전체 랭킹과 동일 (`rankingType: "JOB"`, `filterValue: "眞 히트맨"`)

---

## 참고사항

### 포지션 판별 기준
| 포지션 | 값 | 해당 직업 |
|--------|-----|----------|
| 딜러 | D | 버퍼를 제외한 모든 직업 |
| 버퍼 | B | 眞 크루세이더(남), 眞 크루세이더(여), 眞 패러메딕, 眞 뮤즈, 眞 인챈트리스 |

### DB 조회 vs 던파 API 호출 차이
| 항목 | DB 조회 (1번/1-1/1-2) | 던파 API 호출 (1-3) |
|------|----------------------|-------------------|
| `itemDetail` | DB에 저장된 데이터로 포함 | 던파 API에서 실시간 조회 |
| `combatStats` | null | 포함 |
| `rawStatus` | null | 포함 |
| `raidClearCount` | DB 데이터 | 던파 API 최신 데이터 |
| 속도 | 빠름 (수십ms) | 느림 (수초, 외부 API 다수 호출) |

---

## 관리자 인증 API

> **인증**: 모든 `/api/admin/**` 요청에는 `X-Admin-Key` 헤더가 필요합니다.
> ```
> X-Admin-Key: {ADMIN_API_KEY}
> ```
> 인증 실패 시 `401 Unauthorized`를 반환합니다.

### 관리자 인증 확인
- **URL**: `GET /api/admin/verify`
- **설명**: 프론트엔드에서 관리자 페이지 진입 시 `X-Admin-Key`가 유효한지 확인합니다.
- **인증**: `X-Admin-Key` 헤더 필수

#### Request Headers
| 헤더 | 필수 | 설명 |
|------|------|------|
| X-Admin-Key | ✅ | 관리자 API Key |

#### Response (200 OK) - 인증 성공
```json
{
  "success": true,
  "message": "관리자 인증에 성공했습니다."
}
```

#### Response (401 Unauthorized) - 인증 실패
```json
{
  "success": false,
  "error": "UNAUTHORIZED",
  "message": "관리자 인증에 실패했습니다."
}
```

---

## DNF 아이템 API (관리자용, 인증 필요)

### 아이템 검색 (던파 API 프록시)
- **URL**: `GET /api/admin/item/search`
- **설명**: 던파 공식 API의 아이템 검색을 프록시합니다. 관리자가 최종급 아이템을 검색할 때 사용합니다.

#### Request Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| itemName | String | 조건부 | 아이템 이름 (검색어). `itemName` 또는 `hashtag` 중 하나 필수 |
| hashtag | String | 조건부 | 해시태그 (콤마로 다중 입력 가능). `itemName` 또는 `hashtag` 중 하나 필수 |
| limit | Integer | ❌ | 결과 수 (기본 10, 최대 30) |
| wordType | String | ❌ | 검색 타입 (기본 `match`). 아래 참고 |
| minLevel | Integer | ❌ | 최소 레벨 |
| maxLevel | Integer | ❌ | 최대 레벨 |
| rarity | String | ❌ | 레어리티 필터 (예: "에픽", "태초", "레전더리") |

#### wordType 값
| 값 | 동작 | 비고 |
|---|---|---|
| `match` | 동일 단어 검색 (입력 단어와 정확히 일치하는 단어를 포함) | 기본값 |
| `front` | 앞부분 일치 검색 (입력 문자열로 시작하는 아이템명) | |
| `full` | 전문 검색 (입력 문자열을 포함하는 모든 아이템) | **2~12자 제한** |

#### Response
```json
{
  "rows": [
    {
      "itemId": "0239b1478c2a8214e70eac57581cddd2",
      "itemName": "안개신의 무의식 카드",
      "itemRarity": "레전더리",
      "itemTypeId": "8bcda5578720a4dc56b1736ccbe06c0f",
      "itemType": "스태커블",
      "itemTypeDetailId": "0ec40bc4c624e1a4c498a6a99fbf0d19",
      "itemTypeDetail": "전문직업 재료",
      "itemAvailableLevel": "1",
      "fame": 210
    }
  ]
}
```

#### 아이템 타입 ID 참고 (프론트 등록 시 검증용)
| 카테고리 | itemTypeId | itemTypeDetailId | 설명 |
|---------|-----------|-----------------|------|
| 마법부여 카드 | `8bcda5578720a4dc56b1736ccbe06c0f` | `0ec40bc4c624e1a4c498a6a99fbf0d19` | 전문직업 재료 |
| 마법부여 보주 | `8bcda5578720a4dc56b1736ccbe06c0f` | `661197ec3628a8476f5121d6209f41aa` | 보주 |
| 융합석 | `d1298214d1d03b862d4f22f84f2a3870` | `0978137c6e1c6eef452d3095d3231755` | 융합석 |
| 장비 | `b09752bfff1935188ea2735cd925a872` | 부위별 상이 (아래 참고) | 방어구/무기/악세사리 등 |

#### 부위별 장비 itemTypeDetailId
| 부위 | itemTypeDetailId |
|------|-----------------|
| 상의 | `3da92241d44bdafcf7554057e6479c83` |
| 하의 | `7c4b28699ae7994798289f187d519992` |
| 머리어깨 | `f2976a25a516451e3e8667bac328b308` |
| 벨트 | `934ed2dea99f55f775df256fc29c5d56` |
| 신발 | `ef6fcc3b39b2bbcbf09a71da6cbafe06` |
| 목걸이 | `390e3966118b0c466ce9f8eae45e1629` |
| 팔찌 | `80bddf423629c28c7b4459c328fdffaf` |
| 반지 | `b04c7fb9b29b27b91a0a9e5a1822bc8f` |
| 보조장비 | `2fef5d81b7f59f0c75241890a8d941c9` |
| 마법석 | `fe5f3db78175f5a3196385c688d29681` |
| 귀걸이 | `601834074c49bb0e48cb65a75a8667bc` |
| 무기 | `a48f7d6487b35d63cfe676fc1a89f8b8` |
| 칭호 | `691933a06ff114348a7db936fb0aec66` |

---

### 아이템 상세 정보 조회 (던파 API 프록시)
- **URL**: `GET /api/admin/item/{itemId}`
- **설명**: 던파 공식 API의 아이템 상세 조회를 프록시합니다. 마법부여 카드/보주의 옵션 정보를 확인할 때 사용합니다.

#### Path Parameters
| 파라미터 | 타입 | 설명 |
|---------|------|------|
| itemId | String | 아이템 ID |

#### Response (마법부여 카드 예시)
```json
{
  "itemId": "0239b1478c2a8214e70eac57581cddd2",
  "itemName": "안개신의 무의식 카드",
  "itemRarity": "레전더리",
  "itemType": "스태커블",
  "itemTypeDetail": "전문직업 재료",
  "itemAvailableLevel": "1",
  "itemExplain": "",
  "itemExplainDetail": "",
  "itemFlavorText": "이곳에서... 나가...",
  "fame": 210,
  "cardInfo": {
    "slots": [{ "slotId": "WEAPON", "slotName": "무기" }],
    "enchant": [
      {
        "status": [
          { "name": "힘", "value": 100 },
          { "name": "지능", "value": 100 },
          { "name": "체력", "value": 100 },
          { "name": "정신력", "value": 100 },
          { "name": "캐스트속도", "value": "5%" },
          { "name": "모험가 명성", "value": 196 }
        ],
        "upgrade": 0
      },
      {
        "status": [
          { "name": "힘", "value": 110 },
          { "name": "지능", "value": 110 },
          { "name": "체력", "value": 110 },
          { "name": "정신력", "value": 110 },
          { "name": "캐스트속도", "value": "7%" },
          { "name": "모험가 명성", "value": 210 }
        ],
        "upgrade": 2
      }
    ]
  }
}
```
- **참고**: 마법부여 등록 시 `cardInfo.enchant` 배열에서 **가장 높은 upgrade 레벨**의 `status`를 사용해야 합니다.

---

## DNF 분석 기준 관리 API (관리자용, 인증 필요)

### 0. 티어 관리

> EQUIPMENT 카테고리에서 사용하는 tier의 이름(설명)을 **장비 부류(slotGroup)별로** 관리합니다.
> 같은 tier 번호라도 slotGroup이 다르면 다른 이름을 가질 수 있습니다.

#### slotGroup 값 목록
| slotGroup | 의미 | 해당 부위 |
|-----------|------|----------|
| `ARMOR` | 방어구 | 상의, 하의, 머리어깨, 벨트, 신발 |
| `ACCESSORY` | 악세사리 | 팔찌, 목걸이, 반지 |
| `SPECIAL` | 특수장비 | 보조장비, 마법석, 귀걸이 |
| `WEAPON` | 무기 | 무기 |

#### 0-1. 티어 전체 목록 조회
- **URL**: `GET /api/admin/analysis/standard/tier`
- **설명**: 등록된 모든 티어를 slotGroup → tier 오름차순으로 조회합니다.

##### Response
```json
{
  "totalCount": 4,
  "tiers": [
    {
      "id": 1,
      "slotGroup": "ACCESSORY",
      "tier": 1,
      "tierName": "기본 최종급",
      "description": "에픽 세트 악세사리 기본 단계",
      "createdAt": "2026-02-24T12:00:00"
    },
    {
      "id": 2,
      "slotGroup": "ACCESSORY",
      "tier": 2,
      "tierName": "흑아 악세사리",
      "description": "흑아 업그레이드 악세사리",
      "createdAt": "2026-02-24T12:00:00"
    },
    {
      "id": 3,
      "slotGroup": "ARMOR",
      "tier": 1,
      "tierName": "기본 최종급",
      "description": "에픽 세트 방어구 기본 단계",
      "createdAt": "2026-02-24T12:00:00"
    },
    {
      "id": 4,
      "slotGroup": "ARMOR",
      "tier": 2,
      "tierName": "디레지에 업그레이드",
      "description": "디레지에 레이드 업그레이드 방어구",
      "createdAt": "2026-02-24T12:00:00"
    }
  ]
}
```

#### 0-1-1. 장비 부류별 티어 목록 조회
- **URL**: `GET /api/admin/analysis/standard/tier/{slotGroup}`
- **설명**: 특정 장비 부류의 티어만 조회합니다.

##### Path Parameters
| 파라미터 | 타입 | 설명 |
|---------|------|------|
| slotGroup | String | 장비 부류 (`ARMOR`, `ACCESSORY`, `SPECIAL`, `WEAPON`) |

##### Response
- 전체 조회와 동일한 구조 (해당 slotGroup만 필터링)

#### 0-2. 티어 등록
- **URL**: `POST /api/admin/analysis/standard/tier`
- **설명**: 새로운 티어를 등록합니다. 동일한 `slotGroup + tier` 조합은 중복 등록 불가합니다.

##### Request Body
```json
{
  "slotGroup": "ARMOR",
  "tier": 2,
  "tierName": "디레지에 업그레이드",
  "description": "디레지에 레이드 업그레이드 방어구"
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| slotGroup | String | ✅ | 장비 부류 (`ARMOR`, `ACCESSORY`, `SPECIAL`, `WEAPON`) |
| tier | Integer | ✅ | 티어 레벨 (1 이상, 숫자가 클수록 상위 장비) |
| tierName | String | ✅ | 티어 이름 |
| description | String | ❌ | 티어 설명 |

##### Response
```json
{
  "id": 4,
  "slotGroup": "ARMOR",
  "tier": 2,
  "tierName": "디레지에 업그레이드",
  "description": "디레지에 레이드 업그레이드 방어구",
  "createdAt": "2026-02-24T12:00:00"
}
```

#### 0-3. 티어 수정
- **URL**: `PUT /api/admin/analysis/standard/tier/{slotGroup}/{tier}`
- **설명**: 기존 티어의 이름/설명을 수정합니다.

##### Path Parameters
| 파라미터 | 타입 | 설명 |
|---------|------|------|
| slotGroup | String | 장비 부류 |
| tier | Integer | 수정할 티어 레벨 |

##### Request Body
```json
{
  "tierName": "수정된 이름",
  "description": "수정된 설명"
}
```

##### Response
- 등록 응답과 동일한 구조

#### 0-4. 티어 삭제
- **URL**: `DELETE /api/admin/analysis/standard/tier/{slotGroup}/{tier}`
- **설명**: 티어를 삭제합니다. 해당 slotGroup+tier를 사용 중인 기준 데이터가 있으면 삭제 불가합니다.

##### Path Parameters
| 파라미터 | 타입 | 설명 |
|---------|------|------|
| slotGroup | String | 장비 부류 |
| tier | Integer | 삭제할 티어 레벨 |

##### Response
- `204 No Content`

##### Error (사용 중인 tier 삭제 시도)
- `400 Bad Request`: `"해당 티어를 사용 중인 기준 데이터가 있어 삭제할 수 없습니다. (ARMOR tier 2)"`

#### 등록 예시 시나리오
```
POST /api/admin/analysis/standard/tier  →  { "slotGroup": "ARMOR",     "tier": 1, "tierName": "기본 최종급" }
POST /api/admin/analysis/standard/tier  →  { "slotGroup": "ARMOR",     "tier": 2, "tierName": "디레지에 업그레이드" }
POST /api/admin/analysis/standard/tier  →  { "slotGroup": "ACCESSORY", "tier": 1, "tierName": "기본 최종급" }
POST /api/admin/analysis/standard/tier  →  { "slotGroup": "ACCESSORY", "tier": 2, "tierName": "흑아 악세사리" }
POST /api/admin/analysis/standard/tier  →  { "slotGroup": "SPECIAL",   "tier": 1, "tierName": "기본 최종급" }
POST /api/admin/analysis/standard/tier  →  { "slotGroup": "WEAPON",    "tier": 1, "tierName": "기본 최종급" }
POST /api/admin/analysis/standard/tier  →  { "slotGroup": "WEAPON",    "tier": 2, "tierName": "레거시 무기" }
```

> **분석 시 동작**: 장비 기준 등록 시 `slotName`(예: "상의")에서 자동으로 `slotGroup`(ARMOR)을 판별하여, 해당 그룹의 tier 이름을 사용합니다.

---

### 0-5. 간편 등록 (아이템 ID만으로 자동 등록)

> 프론트에서 **카테고리 + 아이템 ID** 만 보내면,
> 서버가 던파 API로 아이템 상세 조회 후 아래 항목을 **모두 자동으로 채워** 저장합니다:
> - `itemName`, `itemRarity`, `setItemId`, `setItemName`
> - `slotName` (itemType/itemTypeDetail에서 자동 추출)
> - `obtains` 획득처 목록 (obtainInfo에서 자동 파싱)
> - `enchantOptions` / `options` (itemStatus에서 자동 추출)
>
> 기존 수동 등록 API와 동일한 결과를 더 간편하게 얻을 수 있습니다.

#### 0-5-1. 간편 단건 등록
- **URL**: `POST /api/admin/analysis/standard/simple`
- **설명**: 아이템 ID 하나를 보내면 서버가 던파 API로 조회 후 자동 등록

##### Request Body
```json
{
  "category": "EQUIPMENT",
  "itemId": "0239b1478c2a8214e70eac57581cddd2",
  "tier": 1
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| category | AnalysisCategory | ✅ | 카테고리 (EQUIPMENT, FUSION, ENCHANT_CARD, ENCHANT_JEWEL, CREATURE, CREATURE_EQUIP, AURA_AVATAR, TITLE) |
| itemId | String | ✅ | 던파 아이템 ID |
| position | String | ❌ | 포지션 (D/B/ALL, 미입력 시 ALL. 마법부여는 D 또는 B 필수) |
| slotName | String | ❌ | 장비 부위 (**미입력 시 던파 API에서 자동 추출**. 직접 지정하면 해당 값 우선) |
| tier | Integer | ❌ | 티어 (EQUIPMENT 카테고리 전용, 1 이상) |

> **obtains, slotName은 보내지 않아도 됩니다.** 서버가 던파 API 응답의 `obtainInfo`, `itemType`, `itemTypeDetail`에서 자동으로 추출합니다.

##### Response
- 기존 등록 응답(StandardResponse)과 동일

##### 카테고리별 서버 자동 처리
| 카테고리 | 서버가 자동으로 채우는 값 |
|----------|------------------------|
| EQUIPMENT | itemName, itemRarity, setItemId, setItemName, slotName, obtains |
| FUSION | itemName, itemRarity, slotName, obtains |
| ENCHANT_CARD / ENCHANT_JEWEL | itemName, itemRarity, slotName, enchantOptions (itemStatus에서 추출), obtains |
| CREATURE / AURA_AVATAR / TITLE | itemName, itemRarity, options (itemStatus에서 추출), obtains |
| CREATURE_EQUIP | itemName, itemRarity, obtains |

##### slotName 자동 매핑 규칙
| 던파 API itemType | 매핑 결과 |
|------------------|----------|
| "무기" | "무기" |
| "방어구" | itemTypeDetail에서 "상의", "하의", "머리어깨", "벨트", "신발" 키워드 추출 |
| "악세서리" | itemTypeDetail에서 "팔찌", "목걸이", "반지" 키워드 추출 |
| "특수장비" | itemTypeDetail에서 "보조장비", "마법석", "귀걸이" 키워드 추출 |
| "칭호" | "칭호" |
| "오라 아바타" | "오라 아바타" |
| "크리처" | null |

#### 0-5-2. 간편 배치 등록
- **URL**: `POST /api/admin/analysis/standard/simple/batch`
- **설명**: 같은 카테고리로 여러 아이템 ID를 한 번에 등록

##### Request Body
```json
{
  "category": "EQUIPMENT",
  "position": "ALL",
  "items": [
    { "itemId": "aaa111bbb222ccc333ddd444eee555ff", "tier": 1 },
    { "itemId": "bbb222ccc333ddd444eee555fff666aa", "tier": 1 },
    { "itemId": "ccc333ddd444eee555fff666aaa111bb", "tier": 2 }
  ]
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| category | AnalysisCategory | ✅ | 카테고리 |
| position | String | ❌ | 공통 포지션 (개별 item에서 덮어쓸 수 있음) |
| items[].itemId | String | ✅ | 던파 아이템 ID |
| items[].position | String | ❌ | 개별 포지션 (미입력 시 상위 position 사용) |
| items[].slotName | String | ❌ | 장비 부위 (미입력 시 자동 추출) |
| items[].tier | Integer | ❌ | 티어 |

> **items[].obtains 필드는 없습니다.** 서버가 각 아이템마다 던파 API를 호출하여 획득처를 자동으로 채웁니다.

##### Response
- 기존 배치 등록 응답(BatchRegisterResponse)과 동일

---

### 1. 최종급 마법부여 기준 등록
- **URL**: `POST /api/admin/analysis/standard/enchant`
- **설명**: 관리자가 최종급(종결급) 마법부여를 등록합니다. 포지션(D/B)별로 구분됩니다.
- **등록 가능 조건**: 아이템 검색 API에서 `itemTypeId`와 `itemTypeDetailId`가 마법부여 카드/보주 조건을 만족하는 아이템만 가능합니다.

#### Request Body
```json
{
  "category": "ENCHANT_CARD",
  "position": "D",
  "slotName": "무기",
  "itemId": "0239b1478c2a8214e70eac57581cddd2",
  "itemName": "안개신의 무의식 카드",
  "itemRarity": "레전더리",
  "enchantOptions": [
    { "name": "힘", "value": "110" },
    { "name": "지능", "value": "110" },
    { "name": "체력", "value": "110" },
    { "name": "정신력", "value": "110" },
    { "name": "캐스트속도", "value": "7%" },
    { "name": "모험가 명성", "value": "210" }
  ]
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| category | String | ✅ | `ENCHANT_CARD` 또는 `ENCHANT_JEWEL` |
| position | String | ✅ | `D`(딜러) 또는 `B`(버퍼) |
| slotName | String | ✅ | 장비 부위 (무기, 상의, 머리어깨, 하의, 벨트, 신발, 팔찌, 목걸이, 반지, 보조장비, 마법석, 귀걸이, 칭호) |
| itemId | String | ✅ | 던파 아이템 ID |
| itemName | String | ✅ | 아이템 이름 |
| itemRarity | String | ❌ | 아이템 레어리티 |
| enchantOptions | Array | ✅ | 마법부여 옵션 목록 (최대 upgrade 레벨 기준의 name+value) |
| enchantOptions[].name | String | ✅ | 옵션 이름 (힘, 지능 등) |
| enchantOptions[].value | String | ✅ | 옵션 값 (110, 7% 등) |
| obtainType | String | ❌ | 획득처 유형 (레기온/레이드, 상급 던전 등) |
| obtainName | String | ❌ | 획득처 이름 (검은 질병의 디레지에 등) |

#### Response
```json
{
  "id": 1,
  "category": "ENCHANT_CARD",
  "position": "D",
  "slotName": "무기",
  "itemId": "0239b1478c2a8214e70eac57581cddd2",
  "itemName": "안개신의 무의식 카드",
  "itemRarity": "레전더리",
  "obtainType": null,
  "obtainName": null,
  "createdAt": "2026-02-22T12:00:00",
  "enchantOptions": [
    { "name": "힘", "value": "110" },
    { "name": "지능", "value": "110" },
    { "name": "체력", "value": "110" },
    { "name": "정신력", "value": "110" },
    { "name": "캐스트속도", "value": "7%" },
    { "name": "모험가 명성", "value": "210" }
  ]
}
```

---

### 2. 일반 기준 등록 (융합석/장비/크리처/오라아바타 등)
- **URL**: `POST /api/admin/analysis/standard`
- **설명**: 마법부여 이외의 최종급 기준을 등록합니다.

#### Request Body
```json
{
  "category": "FUSION",
  "position": "D",
  "slotName": "상의",
  "itemId": "09f9260d5f1acd3a78eba9d19b58456f",
  "itemName": "욕망 : 잃어버린 영혼",
  "itemRarity": null
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| category | String | ✅ | 카테고리 (아래 참고) |
| position | String | ❌ | 공통 포지션 (`D`/`B`/`ALL`). 미입력 시 `ALL` |
| slotName | String | 조건부 | 장비 부위 (카테고리에 따라 필수) |
| items[].tier | Integer | 조건부 | EQUIPMENT 카테고리 전용 (1=기본 최종급, 2=업그레이드급. 필수) |
| itemId | String | ❌ | 던파 아이템 ID |
| itemName | String | ✅ | 아이템/기준 이름 |
| itemRarity | String | 조건부 | 아이템 레어리티 (카테고리에 따라 필수) |
| setItemId | String | ❌ | 세트 아이템 ID (EQUIPMENT 시 선택) |
| setItemName | String | ❌ | 세트 아이템 이름 (EQUIPMENT 시 선택) |
| options | Array | 조건부 | 옵션 목록 (CREATURE, AURA_AVATAR, TITLE 시 필수) |
| obtains | Array | ❌ | 획득처 배열 (여러 경로 등록 가능) |
| obtains[].obtainType | String | ❌ | 획득처 유형 |
| obtains[].obtainName | String | ❌ | 획득처 이름 |

#### Response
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

---

### 2-1. 마법부여 기준 배치 등록
- **URL**: `POST /api/admin/analysis/standard/enchant/batch`
- **설명**: 같은 카테고리/포지션으로 **여러 마법부여 아이템을 한 번에 등록**합니다.
- **특징**: 개별 아이템 등록 실패 시 해당 건만 실패 처리하고 나머지는 정상 등록됩니다.

#### Request Body
```json
{
  "category": "ENCHANT_CARD",
  "position": "D",
  "items": [
    {
      "slotName": "무기",
      "itemId": "0239b1478c2a8214e70eac57581cddd2",
      "itemName": "안개신의 무의식 카드",
      "itemRarity": "레전더리",
      "enchantOptions": [
        { "name": "힘", "value": "110" },
        { "name": "지능", "value": "110" },
        { "name": "캐스트속도", "value": "7%" }
      ]
    },
    {
      "slotName": "상의",
      "itemId": "abc123...",
      "itemName": "XXX 카드",
      "itemRarity": "레전더리",
      "enchantOptions": [
        { "name": "힘", "value": "110" },
        { "name": "지능", "value": "110" }
      ]
    }
  ]
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| category | String | ✅ | `ENCHANT_CARD` 또는 `ENCHANT_JEWEL` |
| position | String | ✅ | `D`(딜러) 또는 `B`(버퍼) |
| items | Array | ✅ | 등록할 아이템 목록 |
| items[].slotName | String | ✅ | 장비 부위 |
| items[].itemId | String | ✅ | 던파 아이템 ID |
| items[].itemName | String | ✅ | 아이템 이름 |
| items[].itemRarity | String | ❌ | 아이템 레어리티 |
| items[].enchantOptions | Array | ✅ | 마법부여 옵션 목록 (name+value) |
| items[].obtains | Array | ❌ | 획득처 배열 (여러 경로 등록 가능) |
| items[].obtains[].obtainType | String | ❌ | 획득처 유형 |
| items[].obtains[].obtainName | String | ❌ | 획득처 이름 |

#### Response (BatchRegisterResponse)
```json
{
  "successCount": 2,
  "failedCount": 0,
  "registered": [
    {
      "id": 1,
      "category": "ENCHANT_CARD",
      "position": "D",
      "slotName": "무기",
      "itemId": "0239b1478c2a8214e70eac57581cddd2",
      "itemName": "안개신의 무의식 카드",
      "itemRarity": "레전더리",
      "createdAt": "2026-02-23T12:00:00",
      "enchantOptions": [
        { "name": "힘", "value": "110" },
        { "name": "지능", "value": "110" },
        { "name": "캐스트속도", "value": "7%" }
      ]
    }
  ],
  "failed": []
}
```

#### 일부 실패 시 Response 예시
```json
{
  "successCount": 1,
  "failedCount": 1,
  "registered": [
    { "id": 2, "category": "ENCHANT_CARD", "position": "D", "slotName": "상의", "tier": null, "tierName": null, "itemId": "abc123", "itemName": "성공한 카드", "itemRarity": "레전더리", "setItemId": null, "setItemName": null, "obtains": [], "createdAt": "2026-02-23T12:00:00", "enchantOptions": [{ "name": "힘", "value": "110" }] }
  ],
  "failed": [
    {
      "itemName": "XXX 카드",
      "reason": "이미 등록된 마법부여 아이템입니다: XXX 카드"
    }
  ]
}
```

---

### 2-2. 일반 기준 배치 등록
- **URL**: `POST /api/admin/analysis/standard/batch`
- **설명**: 같은 카테고리로 **여러 아이템을 한 번에 등록**합니다. (마법부여 제외)
- **특징**: 개별 아이템 등록 실패 시 해당 건만 실패 처리하고 나머지는 정상 등록됩니다.

#### Request Body
```json
{
  "category": "EQUIPMENT",
  "items": [
    {
      "slotName": "상의",
      "tier": 1,
      "itemId": "item1...",
      "itemName": "짙은 그림자를 입은 죽음 상의",
      "itemRarity": "에픽",
      "setItemId": "3af7c961e7d8cd8b5b42c5f82af2a0ad",
      "setItemName": "그림자에 숨은 죽음 세트",
      "obtains": [{ "obtainType": "레기온, 레이드", "obtainName": "검은 질병의 디레지에" }]
    },
    {
      "slotName": "하의",
      "tier": 1,
      "itemId": "item2...",
      "itemName": "짙은 그림자를 입은 죽음 하의",
      "itemRarity": "에픽"
    }
  ]
}
```

| 필드 | 타입 | 필수 | 설명 |
|------|------|------|------|
| category | String | ✅ | 카테고리 (ENCHANT_CARD/ENCHANT_JEWEL 제외) |
| position | String | ❌ | 공통 포지션 (`D`/`B`/`ALL`). 미입력 시 `ALL` |
| items | Array | ✅ | 등록할 아이템 목록 |
| items[].position | String | ❌ | 개별 포지션 (미입력 시 공통 position 사용) |
| items[].slotName | String | 조건부 | 장비 부위 (카테고리에 따라 필수) |
| items[].tier | Integer | 조건부 | EQUIPMENT 카테고리 전용 (1=기본 최종급, 2=업그레이드급. 필수) |
| items[].itemId | String | ❌ | 던파 아이템 ID |
| items[].itemName | String | ✅ | 아이템/기준 이름 |
| items[].itemRarity | String | 조건부 | 아이템 레어리티 (카테고리에 따라 필수) |
| items[].setItemId | String | ❌ | 세트 아이템 ID (EQUIPMENT 시 선택) |
| items[].setItemName | String | ❌ | 세트 아이템 이름 (EQUIPMENT 시 선택) |
| items[].options | Array | 조건부 | 옵션 목록 (CREATURE, AURA_AVATAR, TITLE 시 필수) |
| items[].obtains | Array | ❌ | 획득처 배열 (여러 경로 등록 가능) |
| items[].obtains[].obtainType | String | ❌ | 획득처 유형 |
| items[].obtains[].obtainName | String | ❌ | 획득처 이름 |

#### Response
- `BatchRegisterResponse` 구조 (2-1과 동일, `enchantOptions`는 null)

---

### 3. 기준 데이터 전체 조회
- **URL**: `GET /api/admin/analysis/standard`
- **설명**: 등록된 모든 분석 기준 데이터를 조회합니다.

#### Response
```json
{
  "totalCount": 5,
  "standards": [
    {
      "id": 1,
      "category": "ENCHANT_CARD",
      "position": "D",
      "slotName": "무기",
      "itemId": "0239b1478c2a8214e70eac57581cddd2",
      "itemName": "안개신의 무의식 카드",
      "itemRarity": "레전더리",
      "obtainType": null,
      "obtainName": null,
      "createdAt": "2026-02-22T12:00:00",
      "enchantOptions": [
        { "name": "힘", "value": "110" },
        { "name": "지능", "value": "110" }
      ]
    },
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
  ]
}
```

---

### 4. 카테고리별 기준 데이터 조회
- **URL**: `GET /api/admin/analysis/standard/category/{category}`
- **설명**: 특정 카테고리의 기준 데이터만 조회합니다.

#### Path Parameters
| 파라미터 | 타입 | 설명 |
|---------|------|------|
| category | String | 카테고리 (ENCHANT_CARD, ENCHANT_JEWEL, FUSION, EQUIPMENT, CREATURE, CREATURE_EQUIP, AURA_AVATAR, TITLE) |

#### Response
- 전체 조회와 동일한 구조 (해당 카테고리만 필터링)

---

### 5. 카테고리 + 부위별 기준 데이터 조회
- **URL**: `GET /api/admin/analysis/standard/category/{category}/slot?slotName={slotName}`
- **설명**: 특정 카테고리 + 부위의 기준 데이터만 조회합니다.

#### Parameters
| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| category | Path | ✅ | 카테고리 |
| slotName | Query | ✅ | 장비 부위 |

---

### 6. 단건 조회
- **URL**: `GET /api/admin/analysis/standard/{id}`

#### Path Parameters
| 파라미터 | 타입 | 설명 |
|---------|------|------|
| id | Long | 기준 데이터 PK |

---

### 7. 기준 데이터 삭제
- **URL**: `DELETE /api/admin/analysis/standard/{id}`
- **설명**: 기준 데이터를 삭제합니다. 마법부여인 경우 옵션 데이터도 함께 삭제됩니다.

#### Path Parameters
| 파라미터 | 타입 | 설명 |
|---------|------|------|
| id | Long | 기준 데이터 PK |

#### Response
- `204 No Content`

---

## DNF 캐릭터 분석 API

### 캐릭터 분석
- **URL**: `GET /api/dnf/analysis/{characterId}`
- **설명**: DB에 저장된 캐릭터의 장비/인챈트/융합석/크리처/오라아바타를 관리자가 등록한 최종급 기준과 대조하여 부위별 달성 여부를 분석합니다.
- **주의사항**: DB에 이미 저장된 캐릭터만 분석 가능합니다. 먼저 `GET /api/dnf/character` 또는 `POST /api/dnf/character/db/update`로 캐릭터 데이터를 저장/갱신한 후 호출하세요.

#### Path Parameters
| 파라미터 | 타입 | 설명 |
|---------|------|------|
| characterId | String | 캐릭터 ID (32자리 해시) |

#### Response
```json
{
  "characterId": "3a463e6f579e84957d5db3ef4e0ca68d",
  "characterName": "갓파더",
  "serverId": "cain",
  "position": "D",
  "jobGrowName": "眞 히트맨",
  "fame": 80508,
  "dominantSetId": "3af7c961e7d8cd8b5b42c5f82af2a0ad",
  "dominantSetName": "그림자에 숨은 죽음 세트",
  "slotAnalysisList": [
    {
      "slotId": "WEAPON",
      "slotName": "무기",
      "currentItemId": "cee3d65f9b96bc9356a38f8fe37222bc",
      "currentItemName": "흑야의 달빛",
      "currentItemRarity": "태초",
      "equipmentAnalysis": {
        "overallMatched": true,
        "highestMatchedTier": 2,
        "tierResults": [
          {
            "tier": 2, "tierName": "디레지에 업그레이드", "matched": true, "autoPassedByHigherTier": false,
            "currentItemId": "cee3d65f9b96bc9356a38f8fe37222bc",
            "currentValue": "흑야의 달빛", "currentRarity": "태초",
            "matchedStandardItemId": "cee3d65f9b96bc9356a38f8fe37222bc",
            "matchedStandardName": "흑야의 달빛",
            "registeredStandards": [
              { "standardId": 20, "itemId": "cee3d65f9b96bc9356a38f8fe37222bc", "itemName": "흑야의 달빛", "itemRarity": null, "setItemId": null, "setItemName": null, "obtains": [{ "obtainType": "레기온/레이드", "obtainName": "검은 질병의 디레지에" }] }
            ]
          },
          {
            "tier": 1, "tierName": "기본 최종급", "matched": true, "autoPassedByHigherTier": true,
            "currentItemId": "cee3d65f9b96bc9356a38f8fe37222bc",
            "currentValue": "흑야의 달빛", "currentRarity": "태초",
            "matchedStandardItemId": null,
            "matchedStandardName": "(상위 티어 달성)",
            "registeredStandards": [
              { "standardId": 10, "itemId": "a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4", "itemName": "기본 최종급 무기", "itemRarity": "에픽", "setItemId": null, "setItemName": null, "obtains": [{ "obtainType": "레기온/레이드", "obtainName": "검은 질병의 디레지에" }] }
            ]
          }
        ]
      },
      "enchantAnalysis": {
        "matched": true,
        "currentOptions": [
          { "name": "모든 속성 강화", "value": 15 },
          { "name": "물리 공격력", "value": 30 },
          { "name": "마법 공격력", "value": 30 },
          { "name": "독립 공격력", "value": 30 }
        ],
        "matchedStandard": {
          "standardId": 1,
          "itemId": "0239b1478c2a8214e70eac57581cddd2",
          "itemName": "안개신의 무의식 카드",
          "options": [
            { "name": "모든 속성 강화", "value": "15" },
            { "name": "물리 공격력", "value": 30 },
            { "name": "마법 공격력", "value": 30 },
            { "name": "독립 공격력", "value": 30 }
          ]
        },
        "registeredStandards": [
          {
            "standardId": 1,
            "itemId": "0239b1478c2a8214e70eac57581cddd2",
            "itemName": "안개신의 무의식 카드",
            "itemRarity": "레전더리",
            "options": [
              { "name": "모든 속성 강화", "value": "15" },
              { "name": "물리 공격력", "value": 30 },
              { "name": "마법 공격력", "value": 30 },
              { "name": "독립 공격력", "value": 30 }
            ],
            "obtains": [{ "obtainType": "상급 던전", "obtainName": "안개신의 심연" }]
          }
        ]
      },
      "fusionAnalysis": null
    },
    {
      "slotId": "JACKET",
      "slotName": "상의",
      "currentItemId": "660443400103e59e4c2563649e037608",
      "currentItemName": "짙은 그림자를 입은 죽음 상의",
      "currentItemRarity": "에픽",
      "equipmentAnalysis": {
        "overallMatched": true,
        "highestMatchedTier": 1,
        "tierResults": [
          {
            "tier": 2, "tierName": "디레지에 업그레이드", "matched": false, "autoPassedByHigherTier": false,
            "currentItemId": "660443400103e59e4c2563649e037608",
            "currentValue": "짙은 그림자를 입은 죽음 상의", "currentRarity": "에픽",
            "matchedStandardItemId": null, "matchedStandardName": null,
            "registeredStandards": [
              { "standardId": 40, "itemId": "d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1", "itemName": "잠식 : 짙은 그림자를 입은 죽음 상의", "itemRarity": "태초", "setItemId": "3af7c961e7d8cd8b5b42c5f82af2a0ad", "setItemName": "그림자에 숨은 죽음 세트", "obtains": [{ "obtainType": "레기온/레이드", "obtainName": "검은 질병의 디레지에" }] }
            ]
          },
          {
            "tier": 1, "tierName": "기본 최종급", "matched": true, "autoPassedByHigherTier": false,
            "currentItemId": "660443400103e59e4c2563649e037608",
            "currentValue": "짙은 그림자를 입은 죽음 상의", "currentRarity": "에픽",
            "matchedStandardItemId": "660443400103e59e4c2563649e037608",
            "matchedStandardName": "짙은 그림자를 입은 죽음 상의",
            "registeredStandards": [
              { "standardId": 10, "itemId": "660443400103e59e4c2563649e037608", "itemName": "짙은 그림자를 입은 죽음 상의", "itemRarity": "에픽", "setItemId": "3af7c961e7d8cd8b5b42c5f82af2a0ad", "setItemName": "그림자에 숨은 죽음 세트", "obtains": [{ "obtainType": "레기온/레이드", "obtainName": "검은 질병의 디레지에" }] }
            ]
          }
        ]
      },
      "enchantAnalysis": {
        "matched": false,
        "currentOptions": [
          { "name": "힘", "value": "80" },
          { "name": "지능", "value": "80" }
        ],
        "matchedStandard": null,
        "registeredStandards": [
          {
            "standardId": 3,
            "itemId": "b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5",
            "itemName": "XXX 카드",
            "itemRarity": "레전더리",
            "options": [
              { "name": "힘", "value": "110" },
              { "name": "지능", "value": "110" }
            ],
            "obtains": [{ "obtainType": "상급 던전", "obtainName": "안개신의 심연" }]
          }
        ]
      },
      "fusionAnalysis": {
        "matched": true,
        "analysisType": "최종급 융합석",
        "currentItemId": "660443400103e59e4c2563649e037608",
        "currentValue": "욕망 : 잃어버린 영혼",
        "currentRarity": null,
        "matchedStandardItemId": "09f9260d5f1acd3a78eba9d19b58456f",
        "matchedStandardName": "욕망 : 잃어버린 영혼",
        "registeredStandards": [
          { "standardId": 30, "itemId": "09f9260d5f1acd3a78eba9d19b58456f", "itemName": "욕망 : 잃어버린 영혼", "itemRarity": null, "obtains": [{ "obtainType": "교환", "obtainName": "골드 상점" }] }
        ]
      }
    },
    {
      "slotId": "WRIST",
      "slotName": "팔찌",
      "currentItemId": "e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
      "currentItemName": "흑아 : 최종급 팔찌",
      "currentItemRarity": "에픽",
      "equipmentAnalysis": {
        "overallMatched": true,
        "highestMatchedTier": 2,
        "tierResults": [
          {
            "tier": 2, "tierName": "디레지에 업그레이드", "matched": true, "autoPassedByHigherTier": false,
            "currentItemId": "e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
            "currentValue": "흑아 : 최종급 팔찌", "currentRarity": "에픽",
            "matchedStandardItemId": "e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
            "matchedStandardName": "흑아 : 최종급 팔찌",
            "registeredStandards": [
              { "standardId": 50, "itemId": "e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2", "itemName": "흑아 : 최종급 팔찌", "itemRarity": "에픽", "setItemId": null, "setItemName": null, "obtains": [{ "obtainType": "레기온/레이드", "obtainName": "흑아 레이드" }] }
            ]
          },
          {
            "tier": 1, "tierName": "기본 최종급", "matched": true, "autoPassedByHigherTier": true,
            "currentItemId": "e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
            "currentValue": "흑아 : 최종급 팔찌", "currentRarity": "에픽",
            "matchedStandardItemId": null,
            "matchedStandardName": "(상위 티어 달성)",
            "registeredStandards": [
              { "standardId": 11, "itemId": "f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3", "itemName": "최종급 팔찌", "itemRarity": "에픽", "setItemId": null, "setItemName": null, "obtains": [{ "obtainType": "레기온/레이드", "obtainName": "검은 질병의 디레지에" }] }
            ]
          }
        ]
      },
      "enchantAnalysis": {
        "matched": true,
        "currentOptions": [
          { "name": "모든 속성 강화", "value": "12" },
          { "name": "힘", "value": "110" },
          { "name": "지능", "value": "110" }
        ],
        "matchedStandard": {
          "standardId": 5,
          "itemId": "c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6",
          "itemName": "최종 팔찌 카드",
          "options": [
            { "name": "모든 속성 강화", "value": "12" },
            { "name": "힘", "value": "110" },
            { "name": "지능", "value": "110" }
          ]
        },
        "registeredStandards": [
          {
            "standardId": 5,
            "itemId": "c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6",
            "itemName": "최종 팔찌 카드",
            "itemRarity": "레전더리",
            "options": [
              { "name": "모든 속성 강화", "value": "12" },
              { "name": "힘", "value": "110" },
              { "name": "지능", "value": "110" }
            ],
            "obtains": [{ "obtainType": "상급 던전", "obtainName": "안개신의 심연" }]
          }
        ]
      },
      "fusionAnalysis": {
        "matched": true,
        "analysisType": "최종급 융합석",
        "currentItemId": "e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2",
        "currentValue": "욕망 : 잃어버린 영혼",
        "currentRarity": null,
        "matchedStandardItemId": "09f9260d5f1acd3a78eba9d19b58456f",
        "matchedStandardName": "욕망 : 잃어버린 영혼",
        "registeredStandards": [
          { "standardId": 31, "itemId": "09f9260d5f1acd3a78eba9d19b58456f", "itemName": "욕망 : 잃어버린 영혼", "itemRarity": null, "obtains": [{ "obtainType": "교환", "obtainName": "골드 상점" }] }
        ]
      }
    }
  ],
  "creatureAnalysis": {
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
      "registeredStandards": [
        {
          "standardId": 50,
          "itemId": "b2358abfe3ea375267720b1a9d3dd598",
          "itemName": "SD 흰 구름 전령 에를리히",
          "itemRarity": null,
          "options": [
            { "name": "힘", "value": "200" },
            { "name": "지능", "value": "200" },
            { "name": "최종 데미지", "value": "15%" }
          ],
          "obtains": [{ "obtainType": "교환", "obtainName": "크리처 상점" }]
        }
      ]
    },
    "creatureEquipResults": [
      {
        "matched": true,
        "analysisType": "최종급 크리처 장비",
        "currentItemId": "artifact_red_001",
        "currentValue": "붉은 아티팩트",
        "currentRarity": "에픽",
        "matchedStandardItemId": "artifact_red_001",
        "matchedStandardName": "붉은 아티팩트",
        "registeredStandards": [
          { "standardId": 55, "itemId": "artifact_red_001", "itemName": "붉은 아티팩트", "itemRarity": "에픽", "obtains": [{ "obtainType": "레기온/레이드", "obtainName": "검은 질병의 디레지에" }] }
        ]
      }
    ]
  },
  "auraAvatarAnalysis": {
    "result": {
      "matched": false,
      "analysisType": "최종급 오라 아바타",
      "currentItemId": "aura_avatar_001",
      "currentItemName": "현재 오라명",
      "currentOptions": [
        { "name": "힘", "value": "100" },
        { "name": "지능", "value": "100" }
      ],
      "matchedStandard": null,
      "registeredStandards": [
        {
          "standardId": 60,
          "itemId": "aura_standard_001",
          "itemName": "최종 오라 기준",
          "itemRarity": null,
          "options": [
            { "name": "힘", "value": "200" },
            { "name": "지능", "value": "200" }
          ],
          "obtains": [{ "obtainType": "패키지", "obtainName": "시즌 패키지" }]
        }
      ]
    }
  },
  "titleAnalysis": {
    "result": {
      "matched": true,
      "analysisType": "최종급 칭호",
      "currentItemId": "title_001",
      "currentItemName": "현재 칭호명",
      "currentOptions": [
        { "name": "모든 속성 강화", "value": "25" },
        { "name": "공격력 증가", "value": "10%" }
      ],
      "matchedStandard": {
        "standardId": 70,
        "itemId": "title_standard_001",
        "itemName": "최종급 칭호 기준",
        "options": [
          { "name": "모든 속성 강화", "value": "25" },
          { "name": "공격력 증가", "value": "10%" }
        ]
      },
      "registeredStandards": [
        {
          "standardId": 70,
          "itemId": "title_standard_001",
          "itemName": "최종급 칭호 기준",
          "itemRarity": null,
          "options": [
            { "name": "모든 속성 강화", "value": "25" },
            { "name": "공격력 증가", "value": "10%" }
          ],
          "obtains": [{ "obtainType": "이벤트", "obtainName": "시즌 이벤트" }]
        }
      ]
    }
  },
  "summary": {
    "totalItems": 25,
    "matchedItems": 20,
    "unmatchedItems": 5,
    "achievementRate": 80.0,
    "unmatchedSlots": [
      "상의 - 마법부여",
      "상의 - 장비(tier 2)",
      "오라 아바타"
    ]
  }
}
```

#### 분석 항목별 설명

| 분석 항목 | 필드명 | 대상 부위 | 판별 기준 |
|----------|-------------|----------|----------|
| 최종급 장비 (tier 기반) | equipmentAnalysis | 장비 전 부위 (칭호 제외) | 이름 + 레어리티 일치 (tier별 비교, 상위 tier 달성 시 하위 자동 달성) |
| 마법부여 | enchantAnalysis | 장비 전 부위 (칭호 제외) | 인챈트 옵션 name+value 완전 일치 (포지션별, 카드/보주 구분 없음) |
| 융합석 | fusionAnalysis | 방어구+악세+특수장비 | 융합석 이름 일치 |
| 크리처 | creatureAnalysis.creatureResult | 크리처 | **옵션(name+value) 비교** |
| 크리처 장비 | creatureAnalysis.creatureEquipResults | 크리처 아티팩트 | 이름 일치 |
| 오라 아바타 | auraAvatarAnalysis.result | 오라 아바타 | **옵션(name+value) 비교** |
| 칭호 | titleAnalysis.result | 칭호 | **옵션(name+value) 비교** |

> **획득처 정보 (obtains)**
> - 모든 `registeredStandards` 항목에 `obtains` 배열이 포함됩니다.
> - 관리자가 기준 등록 시 입력한 획득처 정보이며, 사용자에게 "이 아이템을 어디서 얻을 수 있는지" 안내할 때 사용합니다.
> - `obtainType`: 획득처 유형 (레기온/레이드, 상급 던전, 교환, 패키지, 이벤트 등)
> - `obtainName`: 획득처 이름 (검은 질병의 디레지에, 안개신의 심연 등)
> - 획득처가 없으면 빈 배열 `[]`입니다.

> **옵션 비교 분석 항목 (크리처, 오라 아바타, 칭호)**
> - 관리자가 등록한 기준 옵션이 캐릭터 아이템의 `itemDetail.itemStatus` 옵션에 모두 포함되면 `matched: true`
> - 모험가 명성은 비교 대상에서 자동 제외됩니다.

> **포지션 필터링**
> - 모든 분석 카테고리에서 캐릭터 포지션(D/B)에 해당하는 기준 + ALL(공통) 기준을 함께 비교합니다.
> - 기준 등록 시 `position`을 `D`, `B`, `ALL` 중 선택하여 포지션별로 다른 최종급 기준을 설정할 수 있습니다.

> **tier 기반 장비 분석 (equipmentAnalysis)**
> - tier 값이 높을수록 상위 장비입니다 (예: tier 1 = 기본 최종급, tier 2 = 업그레이드급).
> - 상위 tier가 달성(`matched: true`)되면 하위 tier는 자동으로 `autoPassedByHigherTier`: true가 됩니다.
> - 예: tier 2 "흑아 : 최종급 팔찌"를 장착 → tier 1 "최종급 팔찌"도 자동 달성
> - 이 경우 `matchedStandardName`에 `"(상위 티어 달성)"` 표시가 붙습니다.

#### 분석 흐름
1. `GET /api/dnf/character?server=cain&nickname=갓파더` → 캐릭터 조회 (DB에 없으면 자동 저장)
2. 응답의 `characterId` 값을 사용하여
3. `GET /api/dnf/analysis/{characterId}` → 분석 실행

---

## DNF 캐릭터 항목별 조회 API

> 기존 종합 조회 API(`GET /api/dnf/character/db/{characterId}`)는 그대로 유지하며,  
> 아래 API는 필요한 항목만 가볍게 조회할 때 사용합니다.  
> 모두 **DB에 저장된 데이터만** 사용하며, 던파 API를 호출하지 않습니다.

---

### 1. 캐릭터 기본정보 조회

- **URL**: `GET /api/dnf/character/db/{characterId}/basic`
- **설명**: 캐릭터 기본 정보 + 능력치 + 레이드 클리어 수

#### Response
```json
{
  "serverId": "cain",
  "characterId": "3a463e6f579e84957d5db3ef4e0ca68d",
  "characterName": "갓파더",
  "level": 110,
  "jobId": "3dece77e1ac0a35c3fbe3340e4bfd8fa",
  "jobGrowId": "37cdc1e665ddfd0b80a0503c0e4e82df",
  "jobName": "거너(남)",
  "jobGrowName": "眞 히트맨",
  "fame": 80508,
  "adventureName": "모험단명",
  "guildId": "a1b2c3d4e5f6a7b8",
  "guildName": "길드명",
  "characterImageUrl": "",
  "position": "D",
  "combatPower": null,
  "status": {
    "hp": 12345, "mp": 6789,
    "strength": 3000, "intelligence": 3200, "vitality": 2500, "spirit": 2400,
    "physicalAttack": 5000, "magicalAttack": 4800, "independentAttack": 4500,
    "physicalCritical": 97.5, "magicalCritical": 97.5,
    "attackSpeed": 30.0, "castingSpeed": 50.0, "moveSpeed": 45.0, "cooldownReduction": 0.0,
    "fireEnhancement": 250, "waterEnhancement": 250, "lightEnhancement": 250, "darkEnhancement": 250,
    "attackPowerIncrease": 80.0, "finalDamageIncrease": 65.0, "buffPower": 0, "fame": 80508,
    "buff": [{ "name": "모험단 버프", "level": 46, "status": [{ "name": "힘", "value": 290 }, { "name": "지능", "value": 290 }] }],
    "rawStatus": null
  },
  "raidClearCount": [
    { "raidName": "검은 질병의 디레지에", "clearNormal": 5, "clearSingle": 0, "clearHard": 3, "clearMatching": 0, "totalClears": 8, "lastClearedAt": "2026-02-20T12:00:00" }
  ]
}
```

---

### 2. 캐릭터 장착장비 조회

- **URL**: `GET /api/dnf/character/db/{characterId}/equipment`
- **설명**: 장착 장비 + 세트 아이템 + 스위칭(버프) 장비. 각 장비에 `itemDetail`(아이템 상세 정보) 포함.
- **스위칭 장비**: `buffSkillEquip` 필드가 스위칭 장비 정보입니다. (DB의 `usage_type = BUFF`인 아이템)
  - `buffSkillEquip.equipment` → 스위칭 장착 장비
  - `buffSkillEquip.avatar` → 스위칭 장착 아바타
  - `buffSkillEquip.creature` → 스위칭 장착 크리처

#### Response
```json
{
  "characterId": "3a463e6f579e84957d5db3ef4e0ca68d",
  "equipment": [
    {
      "slotId": "WEAPON", "slotName": "무기",
      "itemId": "cee3d65f9b96bc9356a38f8fe37222bc", "itemName": "흑야의 달빛", "itemRarity": "태초",
      "reinforce": 12,
      "enchant": { "status": [{ "name": "모든 속성 강화", "value": 15 }, { "name": "물리 공격력", "value": 30 }], "reinforceSkill": [] },
      "fusionOption": { "options": [{ "buff": 3360, "explain": "최종 데미지 11% 증가", "explainDetail": "", "buffExplain": "버프력 3360", "buffExplainDetail": "" }] },
      "upgradeInfo": { "itemId": "", "itemName": "", "itemRarity": "", "setItemId": "", "setItemName": "", "setPoint": 0 },
      "tune": [{ "level": 2, "upgrade": false, "setPoint": 0, "status": [{ "name": "최종 데미지", "value": "374.2%" }] }],
      "itemImageUrl": "https://img-api.neople.co.kr/df/items/cee3d65f9b96bc9356a38f8fe37222bc",
      "itemDetail": {
        "itemExplain": "태초의 힘이 깃든 자동권총", "itemExplainDetail": "", "itemFlavorText": "",
        "fame": 11500, "jobs": [{ "jobId": "3dece77e1ac0a35c3fbe3340e4bfd8fa", "jobName": "거너(남)" }],
        "itemStatus": [{ "name": "힘", "value": "300" }], "tune": [], "hashtag": [],
        "obtainInfo": { "dungeon": [{ "type": "레기온/레이드", "rows": [{ "name": "검은 질병의 디레지에" }] }] },
        "weight": 0, "durability": 0, "coolTime": 0, "usableTime": 0, "growInfo": null
      }
    }
  ],
  "setItemInfo": [
    {
      "setItemId": "3af7c961e7d8cd8b5b42c5f82af2a0ad", "setItemName": "무리 사냥의 길잡이 세트",
      "slotInfo": [{ "slotId": "JACKET", "slotName": "상의", "itemId": "660443400103e59e4c2563649e037608", "itemName": "짙은 그림자를 입은 죽음 상의", "itemRarity": "에픽" }],
      "statusInfo": [{ "name": "힘", "value": "200" }, { "name": "지능", "value": "200" }]
    }
  ],
  "buffSkillEquip": {
    "skillInfo": { "skillId": "skill123abc", "name": "퍼니셔", "option": null },
    "equipment": [],
    "avatar": [],
    "creature": null
  }
}
```

---

### 3. 캐릭터 아바타 조회

- **URL**: `GET /api/dnf/character/db/{characterId}/avatar`
- **설명**: 장착 아바타 + 클론 + 엠블렘. 각 아이템에 `itemDetail` 포함.

#### Response
```json
{
  "characterId": "3a463e6f579e84957d5db3ef4e0ca68d",
  "avatar": [
    {
      "slotId": "HEADGEAR", "slotName": "모자",
      "itemId": "a1b2c3d4e5f6", "itemName": "아바타 모자", "itemRarity": "레어", "optionAbility": "",
      "clone": {
        "itemId": "clone001", "itemName": "클론 아바타 모자",
        "itemDetail": { "itemExplain": "클론 아바타 설명", "fame": 0, "jobs": [], "itemStatus": [] }
      },
      "emblems": [
        {
          "slotNo": 0, "slotColor": "RED", "itemId": "emblem001", "itemName": "레드 엠블렘", "itemRarity": "언커먼",
          "itemDetail": { "itemExplain": "엠블렘 설명", "fame": 0, "jobs": [], "itemStatus": [{ "name": "힘", "value": "30" }] }
        }
      ],
      "itemImageUrl": "https://img-api.neople.co.kr/df/items/a1b2c3d4e5f6",
      "itemDetail": { "itemExplain": "레어 아바타 모자", "fame": 0, "jobs": [], "itemStatus": [{ "name": "캐스트속도", "value": "3%" }] }
    }
  ]
}
```

---

### 4. 캐릭터 크리처 조회

- **URL**: `GET /api/dnf/character/db/{characterId}/creature`
- **설명**: 크리처 + 아티팩트 + 휘장 + 젬 + 안개 융화. 각 아이템에 `itemDetail` 포함.

#### Response
```json
{
  "characterId": "3a463e6f579e84957d5db3ef4e0ca68d",
  "creature": {
    "itemId": "b2358abfe3ea375267720b1a9d3dd598", "itemName": "SD 흰 구름 전령 에를리히", "itemRarity": "에픽",
    "clone": { "itemId": "clone_creature_001", "itemName": "클론 크리처" },
    "artifact": [
      {
        "slotColor": "RED", "itemId": "artifact_red_001", "itemName": "붉은 아티팩트",
        "itemAvailableLevel": 110, "itemRarity": "에픽", "itemImageUrl": "",
        "itemDetail": { "itemExplain": "붉은 아티팩트 설명", "fame": 500, "jobs": [], "itemStatus": [{ "name": "힘", "value": "100" }, { "name": "지능", "value": "100" }] }
      }
    ],
    "itemImageUrl": "",
    "itemDetail": { "itemExplain": "크리처 설명", "fame": 2000, "jobs": [], "itemStatus": [{ "name": "힘", "value": "200" }, { "name": "지능", "value": "200" }] }
  },
  "flag": {
    "itemId": "flag_001", "itemName": "최종 휘장", "itemRarity": "에픽",
    "reinforce": 7,
    "reinforceStatus": [{ "name": "힘", "value": 50 }, { "name": "지능", "value": 50 }],
    "gems": [
      {
        "slotNo": 0, "itemId": "gem_red_001", "itemName": "붉은 젬", "itemRarity": "에픽", "itemImageUrl": "",
        "itemDetail": { "itemExplain": "붉은 젬 설명", "fame": 100, "jobs": [], "itemStatus": [{ "name": "힘", "value": "50" }] }
      }
    ],
    "itemImageUrl": "",
    "itemDetail": { "itemExplain": "최종 휘장 설명", "fame": 800, "jobs": [], "itemStatus": [{ "name": "힘", "value": "100" }, { "name": "지능", "value": "100" }] }
  },
  "mistAssimilation": {
    "level": 10,
    "expRate": "50.00%",
    "status": [
      { "name": "힘", "value": 120 }, { "name": "지능", "value": 120 },
      { "name": "체력", "value": 120 }, { "name": "정신력", "value": 120 },
      { "name": "모험가 명성", "value": 300 }
    ]
  }
}
```

---

### 5. 캐릭터 스킬 스타일 조회

- **URL**: `GET /api/dnf/character/db/{characterId}/skill`
- **설명**: 스킬 스타일 정보

#### Response
```json
{
  "characterId": "3a463e6f579e84957d5db3ef4e0ca68d",
  "skillStyle": {
    "hash": "abc123def456",
    "active": [
      { "skillId": "skill_001", "name": "더블 건호크", "level": 30, "requiredLevel": 1 },
      { "skillId": "skill_002", "name": "퍼니셔", "level": 25, "requiredLevel": 20 }
    ],
    "passive": [
      { "skillId": "skill_p01", "name": "듀얼 트리거", "level": 10, "requiredLevel": 1 }
    ]
  }
}
```

---

