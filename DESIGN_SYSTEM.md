# 던파도구 (DT) 디자인 시스템

> 디자인 키워드: **게임**, **도트**, **레트로**  
> 테마: 다크 레트로 게임  
> 대상 사용자: 20~40대 / PC + 모바일 반응형

---

## 색상 코드 (Color Palette)

### 🎨 배경 (Background)

| 이름 | CSS Variable | HEX | 용도 |
|------|-------------|-----|------|
| BG Primary | `--color-bg-primary` | `#0F0F1A` | 메인 배경 (페이지 전체) |
| BG Secondary | `--color-bg-secondary` | `#1A1B2F` | 카드, 패널 배경 |
| BG Tertiary | `--color-bg-tertiary` | `#252640` | 호버, 활성화된 표면 |
| BG Elevated | `--color-bg-elevated` | `#2E2F4A` | 모달, 드롭다운 |

### ✨ 브랜드/액센트 (Brand / Accent)

| 이름 | CSS Variable | HEX | 용도 |
|------|-------------|-----|------|
| Gold | `--color-accent-gold` | `#FFB800` | 주요 액센트 (DT 로고 매칭) |
| Gold Light | `--color-accent-gold-light` | `#FFD54F` | 호버, 하이라이트 |
| Gold Dim | `--color-accent-gold-dim` | `#FFB80033` | 반투명 골드 (배경 글로우) |

### 🔵 기능별 색상 (Functional)

| 이름 | CSS Variable | HEX | 용도 |
|------|-------------|-----|------|
| Blue | `--color-accent-blue` | `#4FA8FF` | 정보, 링크, 요약 패널 |
| Blue Light | `--color-accent-blue-light` | `#82C4FF` | 호버 상태 |
| Green | `--color-accent-green` | `#4ADE80` | 성공, 양호 상태 |
| Red | `--color-accent-red` | `#FF6B6B` | 오류, 위험, 크리티컬 부족 |
| Orange | `--color-accent-orange` | `#FF8A3D` | 경고, 명성(Fame) |
| Purple | `--color-accent-purple` | `#B388FF` | 특수 상태 |

### 📝 텍스트 (Text)

| 이름 | CSS Variable | HEX | 용도 |
|------|-------------|-----|------|
| Text Primary | `--color-text-primary` | `#EAEAF0` | 메인 텍스트 |
| Text Secondary | `--color-text-secondary` | `#9CA3AF` | 보조 텍스트, 설명 |
| Text Muted | `--color-text-muted` | `#6B7280` | 비활성화, 힌트 |
| Text Inverse | `--color-text-inverse` | `#0F0F1A` | 밝은 배경 위 텍스트 |

### 🔲 테두리 (Border)

| 이름 | CSS Variable | HEX | 용도 |
|------|-------------|-----|------|
| Border Default | `--color-border-default` | `#2D2E45` | 기본 테두리 |
| Border Hover | `--color-border-hover` | `#3D3E5C` | 호버 테두리 |
| Border Gold | `--color-border-gold` | `#FFB80040` | 골드 틴트 테두리 |
| Border Active | `--color-border-active` | `#FFB800` | 활성화된 요소 |

### 🧭 네비게이션 (Navigation)

| 이름 | CSS Variable | HEX | 용도 |
|------|-------------|-----|------|
| Nav BG | `--color-nav-bg` | `#0A0A14` | 네비게이션 배경 |
| Nav Border | `--color-nav-border` | `#FFB80060` | 네비게이션 하단 골드 라인 |

### 🃏 카드 (Card)

| 이름 | CSS Variable | HEX | 용도 |
|------|-------------|-----|------|
| Card BG | `--color-card-bg` | `#1A1B2F` | 카드 배경 |
| Card Hover | `--color-card-hover` | `#252640` | 카드 호버 |
| Card Border | `--color-card-border` | `#2D2E45` | 카드 테두리 |

### 🏆 던파 등급 색상 (DFO Rarity)

| 이름 | CSS Variable | HEX | 용도 |
|------|-------------|-----|------|
| Rarity Common | `--color-rarity-common` | `#FFFFFF` | 커먼 |
| Rarity Uncommon | `--color-rarity-uncommon` | `#68D5ED` | 언커먼 |
| Rarity Rare | `--color-rarity-rare` | `#B36BFF` | 레어 |
| Rarity Unique | `--color-rarity-unique` | `#FF00FF` | 유니크 |
| Rarity Epic | `--color-rarity-epic` | `#FFB400` | 에픽 |
| Rarity Chronicle | `--color-rarity-chronicle` | `#FF6666` | 크로니클 |
| Rarity Legendary | `--color-rarity-legendary` | `#FF7800` | 레전더리 |
| Rarity Mythic | `--color-rarity-mythic` | `#FF00AA` | 신화 (그라데이션: `#FFB400` → `#ddad3f` → `#b834ae` → `#ce00ce`) |
| Rarity Taechu | `--color-rarity-taechu` | `#5AFF62` | 태초 (그라데이션: `#5aff62` → `#59e99d` → `#58c8fa` → `#3a67bf`) |

---

## 타이포그래피 (Typography)

| 구분 | 폰트 | 비고 |
|------|------|------|
| 본문 | `"Pretendard", system-ui, sans-serif` | 한국어 가독성 우수 |
| 레트로 포인트 | `"DungGeunMo", monospace` | 던전앤파이터 레트로 느낌 (둥근모꼴) |
| 숫자/데이터 | `"Pretendard", monospace` | 전투력 등 숫자 표시 |

---

## 레이아웃 브레이크포인트 (Breakpoints)

| 구분 | 크기 | 설명 |
|------|------|------|
| Mobile | `< 768px` | 모바일 (광고 숨김, 단일 컬럼) |
| Tablet | `768px ~ 1199px` | 태블릿 (사이드 광고 축소) |
| Desktop | `≥ 1200px` | 데스크탑 (좌/우 광고 표시) |

### 레이아웃 구조

```
┌──────────────────────────────────────────────┐
│                   Nav Bar                     │
├────────┬────────────────────────┬─────────────┤
│  광고   │      Main Content      │    광고     │
│ (160px) │    (max 960px)         │  (160px)    │
│         │                        │             │
└────────┴────────────────────────┴─────────────┘
```

- PC: 좌/우 광고 영역 포함 3단 레이아웃
- 모바일: 광고 숨김, 컨텐츠 풀 너비

---

## 그림자 / 효과 (Shadows & Effects)

| 이름 | CSS Variable | 값 | 용도 |
|------|-------------|-----|------|
| Shadow SM | `--shadow-sm` | `0 1px 3px rgba(0,0,0,0.3)` | 미세한 깊이 |
| Shadow MD | `--shadow-md` | `0 4px 12px rgba(0,0,0,0.4)` | 카드, 패널 |
| Shadow LG | `--shadow-lg` | `0 8px 24px rgba(0,0,0,0.5)` | 모달, 드롭다운 |
| Shadow Gold | `--shadow-gold` | `0 0 12px rgba(255,184,0,0.2)` | 골드 글로우 효과 |

---

## 라운딩 (Border Radius)

| 이름 | CSS Variable | 값 | 용도 |
|------|-------------|-----|------|
| Radius SM | `--radius-sm` | `4px` | 작은 요소 |
| Radius MD | `--radius-md` | `8px` | 카드, 버튼 |
| Radius LG | `--radius-lg` | `12px` | 패널, 검색바 |
| Radius Full | `--radius-full` | `9999px` | 원형, 태그 |

---

## 페이지별 주요 UI 컴포넌트

### 1. 메인 페이지 (Home)
- 대형 로고
- 검색바 (모험단 드롭다운 + 검색 인풋)
- 공지사항 패널

### 2. 모험단 검색결과 페이지
- 검색바 (상단 고정)
- 모험단 정보 패널
- 캐릭터 카드 그리드 (반응형: PC 4열 → 모바일 2열)

### 3. 캐릭터 상세 페이지
- 기본정보 영역 (캐릭터 이미지, 명성, 이름, 직업, 랭킹, 전투력)
- 요약 패널 (크리티컬, 마법부여, 장비, 칭호 진단)
- 탭 네비게이션 (전투력/장비/스위칭/아바타/크리처/스킬트리)
- 레이더 차트 (오각형: 장비, 칭/오/크, 강화/증폭, 내실, 마법부여)
- 전투력 계산 UI
