import { useEffect, useState, useCallback, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Loader2,
  AlertCircle,
  ChevronLeft,
  Sword,
  Shield,
  RotateCcw,
  Swords,
  HelpCircle,
  CheckCircle2,
  XCircle,
  Eye,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { updateCharacter, getCharacterAnalysis, getCharacterBasic, getCharacterEquipment, getCharacterAvatar, getCharacterCreature, getCharacterSkill } from '@/services/dnfApi';
import type {
  Equipment,
  CharacterAnalysisResponse,
  SlotAnalysis,
  OptionBasedAnalysisResult,
  BaseAnalysisResult,
  CharacterBasicResponse,
  CharacterEquipmentResponse,
  CharacterAvatarResponse,
  CharacterCreatureResponse,
  CharacterSkillResponse,
  BuffSkillEquip,
} from '@/types/api';
import { formatFame, getCharacterImageUrl, getItemImageUrl, RARITY_COLOR, SERVER_NAME } from '@/lib/game';
import { REINFORCE_COLOR, AMPLIFICATION_COLOR, LEFT_SLOTS_GRID, RIGHT_SLOTS_COL1, RIGHT_SLOTS_COL2, getEquipmentBySlot, groupStatEnchants, getRarityColor, isGradientRarity, getRarityGradient, truncateText } from '@/components/constants/dnf.constants';
import styles from './CharacterDetailPage.module.css';
import fameIconSrc from '@/assets/dnf/character/fame_icon.png';

// ---- 등급 색상 텍스트 ----
function RarityText({ rarity, children }: { rarity: string; children: React.ReactNode }) {
  return <span style={{ color: RARITY_COLOR[rarity] ?? 'inherit' }}>{children}</span>;
}

// ---- 장비 슬롯 이름 매핑 ----
const SLOT_NAME_MAP: Record<string, string> = {
  WEAPON: '무기',
  TITLE: '칭호',
  SHOULDER: '머리어깨',
  JACKET: '상의',
  PANTS: '하의',
  WAIST: '허리',
  SHOES: '신발',
  WRIST: '팔찌',
  AMULET: '목걸이',
  RING: '반지',
  SUPPORT: '보조장비',
  EARRING: '귀걸이',
  MAGIC_STON: '마법석',
};

// ---- 타입 & 상수 ----
type TabId = 'combat' | 'equipment' | 'switching' | 'avatar' | 'creature' | 'skilltree';

const TABS: { id: TabId; label: string }[] = [
  { id: 'combat', label: '전투력' },
  { id: 'equipment', label: '장비' },
  { id: 'switching', label: '스위칭' },
  { id: 'avatar', label: '아바타' },
  { id: 'creature', label: '크리처' },
  { id: 'skilltree', label: '스킬트리' },
];

/** 미달성 항목 최대 표시 수 (요약 패널) */
const MAX_UNMATCHED_PREVIEW = 5;

// ---- 장비 배치 그리드 (인벤토리 레이아웃) ----
const LEFT_GRID: (string | null)[][] = [
  ['SHOULDER', 'JACKET'],
  ['PANTS', 'WAIST'],
  ['SHOES', null],
];
const RIGHT_GRID: (string | null)[][] = [
  ['WEAPON', 'TITLE'],
  ['WRIST', 'AMULET'],
  ['SUPPORT', 'RING'],
  ['EARRING', 'MAGIC_STON'],
];

// ---- 슬롯별 분석 항목 수집 헬퍼 ----
interface AnalysisItem {
  type: string;
  matched: boolean;
  from: string;
  to: string;
}

const ARMOR_SLOT_IDS = ['SHOULDER', 'JACKET', 'PANTS', 'WAIST', 'SHOES'];

function collectSlotAnalyses(slot: SlotAnalysis): AnalysisItem[] {
  const items: AnalysisItem[] = [];

  if (slot.equipmentAnalysis) {
    const ea = slot.equipmentAnalysis;
    for (const tr of ea.tierResults) {
      const isAutoPassed = tr.autoPassedByHigherTier;
      const label = tr.tierName || `T${tr.tier}`;
      items.push({
        type: isAutoPassed ? `${label} (상위 달성)` : label,
        matched: tr.matched,
        from: tr.currentValue ?? '없음',
        to: isAutoPassed
          ? '상위 티어로 자동 달성'
          : (tr.matchedStandardName ?? (tr.registeredStandards.length > 0 ? tr.registeredStandards.map(s => s.itemName).join(', ') : '기준 미등록')),
      });
    }
  }
  if (slot.enchantAnalysis) {
    const a = slot.enchantAnalysis;
    items.push({
      type: '마법부여',
      matched: a.matched,
      from: a.currentOptions.length > 0 ? a.currentOptions.map(o => `${o.name} ${o.value}`).join(', ') : '없음',
      to: a.matchedStandard ? a.matchedStandard.itemName : (a.registeredStandards.length > 0 ? a.registeredStandards.map(s => s.itemName).join(', ') : '기준 미등록'),
    });
  }
  if (slot.fusionAnalysis) {
    const a = slot.fusionAnalysis;
    items.push({
      type: a.analysisType || '융합석',
      matched: a.matched,
      from: a.currentValue ?? '없음',
      to: a.registeredStandards.length > 0 ? a.registeredStandards.map(s => s.itemName).join(', ') : '기준 미등록',
    });
  }

  return items;
}

// ---- 미니 장비 셀 (왼쪽 패널) ----
function MiniSlotCell({ slotId, slot, onClick, selected }: { slotId: string; slot: SlotAnalysis | undefined; onClick?: () => void; selected?: boolean }) {
  if (!slot) {
    return (
      <div className={`${styles.miniCell} ${selected ? styles.miniCellSelected : ''}`} onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') onClick?.(); }}>
        <div className={styles.miniCellEmpty}>
          <span className={styles.miniCellEmptyText}>{SLOT_NAME_MAP[slotId] ?? slotId}</span>
        </div>
        <span className={styles.miniCellLabel}>{SLOT_NAME_MAP[slotId] ?? slotId}</span>
      </div>
    );
  }
  const eqAnalyses = [slot.enchantAnalysis, slot.fusionAnalysis].filter(Boolean);
  const eqMatched = slot.equipmentAnalysis?.overallMatched ?? true;
  const subMatched = eqAnalyses.length > 0 && eqAnalyses.every(a => a!.matched);
  const allMatched = eqMatched && subMatched;
  const unmatchedCount = (!eqMatched ? 1 : 0) + eqAnalyses.filter(a => !a!.matched).length;
  return (
    <div
      className={`${styles.miniCell} ${allMatched ? styles.miniCellOk : styles.miniCellFail} ${selected ? styles.miniCellSelected : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') onClick?.(); }}
    >
      {unmatchedCount > 0 && <span className={styles.miniCellBadge}>{unmatchedCount}</span>}
      <img
        src={getItemImageUrl(slot.currentItemId)}
        alt={slot.slotName}
        className={styles.miniCellImg}
        onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
      />
      <span className={styles.miniCellLabel}>{slot.slotName}</span>
    </div>
  );
}

// ---- 미니 특수 항목 셀 (왼쪽 패널) ----
function MiniSpecialCell({ label, result, onClick, selected }: { label: string; result: OptionBasedAnalysisResult | null | undefined; onClick?: () => void; selected?: boolean }) {
  const isUnmatched = result && !result.matched;
  if (!result) {
    return (
      <div className={`${styles.miniCell} ${selected ? styles.miniCellSelected : ''}`} onClick={onClick} role="button" tabIndex={0} onKeyDown={(e) => { if (e.key === 'Enter') onClick?.(); }}>
        <div className={styles.miniCellEmpty}>
          <span className={styles.miniCellEmptyText}>{label[0]}</span>
        </div>
        <span className={styles.miniCellLabel}>{label}</span>
      </div>
    );
  }
  return (
    <div
      className={`${styles.miniCell} ${result.matched ? styles.miniCellOk : styles.miniCellFail} ${selected ? styles.miniCellSelected : ''}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter') onClick?.(); }}
    >
      {isUnmatched && <span className={styles.miniCellBadge}>!</span>}
      {result.currentItemId ? (
        <img
          src={getItemImageUrl(result.currentItemId)}
          alt={result.currentItemName ?? label}
          className={styles.miniCellImg}
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
      ) : (
        <div className={styles.miniCellEmpty}>
          <span className={styles.miniCellEmptyText}>{label[0]}</span>
        </div>
      )}
      <span className={styles.miniCellLabel}>{label}</span>
    </div>
  );
}

// ---- 슬롯 분석 카드 ----
function SlotAnalysisCard({ slot }: { slot: SlotAnalysis }) {
  const analyses = collectSlotAnalyses(slot);
  const allMatched = analyses.length > 0 && analyses.every(a => a.matched);
  const unmatchedItems = analyses.filter(a => !a.matched);

  return (
    <div className={`${styles.aCard} ${allMatched ? styles.aCardOk : styles.aCardFail}`}>
      <div className={styles.aCardHead}>
        <img
          src={getItemImageUrl(slot.currentItemId)}
          alt={slot.currentItemName}
          className={styles.aCardImg}
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        <div className={styles.aCardInfo}>
          <span className={styles.aCardSlot}>{slot.slotName}</span>
          <span className={styles.aCardName} style={{ color: RARITY_COLOR[slot.currentItemRarity] ?? 'inherit' }}>
            {slot.currentItemName}
          </span>
        </div>
        {allMatched ? (
          <span className={styles.aCardBadgeOk}>✓ 완벽</span>
        ) : (
          <span className={styles.aCardBadgeFail}>{unmatchedItems.length}개 미달성</span>
        )}
      </div>
      {!allMatched && (
        <div className={styles.aCardBody}>
          {analyses.map((a, i) => (
            <div key={i} className={`${styles.aCardRow} ${a.matched ? styles.aCardRowOk : styles.aCardRowFail}`}>
              <div className={styles.aCardRowHeader}>
                {a.matched ? (
                  <CheckCircle2 size={13} className={styles.analysisIconGreen} />
                ) : (
                  <XCircle size={13} className={styles.analysisIconRed} />
                )}
                <span className={styles.aCardType}>{a.type}</span>
              </div>
              {a.matched ? (
                <span className={styles.aCardOkText}>달성</span>
              ) : (
                <div className={styles.aCardDetail}>
                  <div className={styles.aCardDetailRow}>
                    <span className={styles.aCardDetailLabel}>현재</span>
                    <span className={styles.aCardDetailValue}>{a.from}</span>
                  </div>
                  <div className={styles.aCardDetailRow}>
                    <span className={styles.aCardDetailLabel}>필요</span>
                    <span className={styles.aCardDetailTarget}>{a.to}</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ---- 특수 항목 분석 카드 (크리처/오라/칭호) ----
function SpecialAnalysisCard({ label, result }: { label: string; result: OptionBasedAnalysisResult }) {
  return (
    <div className={`${styles.aCard} ${result.matched ? styles.aCardOk : styles.aCardFail}`}>
      <div className={styles.aCardHead}>
        {result.currentItemId ? (
          <img
            src={getItemImageUrl(result.currentItemId)}
            alt={result.currentItemName ?? label}
            className={styles.aCardImg}
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
          />
        ) : (
          <div className={styles.aCardEmptyImg}>
            <span className={styles.aCardEmptyLabel}>{label[0]}</span>
          </div>
        )}
        <div className={styles.aCardInfo}>
          <span className={styles.aCardSlot}>{label}</span>
          <span className={styles.aCardName}>{result.currentItemName ?? '없음'}</span>
        </div>
        {result.matched ? (
          <span className={styles.aCardBadgeOk}>✓ 달성</span>
        ) : (
          <span className={styles.aCardBadgeFail}>미달성</span>
        )}
      </div>
      {!result.matched && (
        <div className={styles.aCardBody}>
          <div className={`${styles.aCardRow} ${styles.aCardRowFail}`}>
            <div className={styles.aCardRowHeader}>
              <XCircle size={13} className={styles.analysisIconRed} />
              <span className={styles.aCardType}>{result.analysisType || label}</span>
            </div>
            <div className={styles.aCardDetail}>
              <div className={styles.aCardDetailRow}>
                <span className={styles.aCardDetailLabel}>현재</span>
                <span className={styles.aCardDetailValue}>{result.currentItemName ?? '없음'}</span>
              </div>
              <div className={styles.aCardDetailRow}>
                <span className={styles.aCardDetailLabel}>필요</span>
                <span className={styles.aCardDetailTarget}>
                  {result.registeredStandards.length > 0 ? result.registeredStandards.map(s => s.itemName).join(', ') : '기준 미등록'}
                </span>
              </div>
            </div>
          </div>
          {/* 옵션 비교 테이블 */}
          {result.currentOptions.length > 0 && (
            <div className={styles.optionCompareWrap}>
              <p className={styles.optionCompareTitle}>옵션 비교</p>
              <div className={styles.optionCompareTable}>
                {(() => {
                  // 기준 옵션: matchedStandard가 있으면 그것, 없으면 registeredStandards[0]
                  const stdOptions = result.matchedStandard?.options
                    ?? result.registeredStandards[0]?.options
                    ?? [];
                  const stdMap = new Map(stdOptions.map(o => [o.name, o.value]));
                  return result.currentOptions.map((opt, idx) => {
                    const stdVal = stdMap.get(opt.name);
                    const isMatch = stdVal !== undefined && stdVal === opt.value;
                    return (
                      <div key={idx} className={styles.optionCompareRow}>
                        <span className={styles.optionCompareName}>{opt.name}</span>
                        <span className={isMatch ? styles.optionCompareValOk : styles.optionCompareVal}>
                          {opt.value}
                        </span>
                        {stdVal !== undefined && !isMatch && (
                          <span className={styles.optionCompareStd}>→ {stdVal}</span>
                        )}
                      </div>
                    );
                  });
                })()}
              </div>
            </div>
          )}
        </div>
      )}
      {result.matched && result.currentOptions.length > 0 && (
        <div className={styles.aCardBody}>
          <div className={styles.optionCompareWrap}>
            <p className={styles.optionCompareTitle}>달성 옵션</p>
            <div className={styles.optionCompareTable}>
              {result.currentOptions.map((opt, idx) => (
                <div key={idx} className={styles.optionCompareRow}>
                  <span className={styles.optionCompareName}>{opt.name}</span>
                  <span className={styles.optionCompareValOk}>{opt.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---- 크리처 장비(아티팩트) 분석 카드 ----
function CreatureEquipAnalysisCard({ result }: { result: BaseAnalysisResult }) {
  return (
    <div className={`${styles.aCard} ${result.matched ? styles.aCardOk : styles.aCardFail}`}>
      <div className={styles.aCardHead}>
        {result.currentItemId ? (
          <img
            src={getItemImageUrl(result.currentItemId)}
            alt={result.currentValue ?? '아티팩트'}
            className={styles.aCardImg}
            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
          />
        ) : (
          <div className={styles.aCardEmptyImg}>
            <span className={styles.aCardEmptyLabel}>A</span>
          </div>
        )}
        <div className={styles.aCardInfo}>
          <span className={styles.aCardSlot}>{result.analysisType || '크리처 장비'}</span>
          <span className={styles.aCardName} style={{ color: result.currentRarity ? (RARITY_COLOR[result.currentRarity] ?? 'inherit') : 'inherit' }}>
            {result.currentValue ?? '없음'}
          </span>
        </div>
        {result.matched ? (
          <span className={styles.aCardBadgeOk}>✓ 달성</span>
        ) : (
          <span className={styles.aCardBadgeFail}>미달성</span>
        )}
      </div>
      {!result.matched && (
        <div className={styles.aCardBody}>
          <div className={`${styles.aCardRow} ${styles.aCardRowFail}`}>
            <div className={styles.aCardRowHeader}>
              <XCircle size={13} className={styles.analysisIconRed} />
              <span className={styles.aCardType}>{result.analysisType || '크리처 장비'}</span>
            </div>
            <div className={styles.aCardDetail}>
              <div className={styles.aCardDetailRow}>
                <span className={styles.aCardDetailLabel}>현재</span>
                <span className={styles.aCardDetailValue}>{result.currentValue ?? '없음'}</span>
              </div>
              <div className={styles.aCardDetailRow}>
                <span className={styles.aCardDetailLabel}>필요</span>
                <span className={styles.aCardDetailTarget}>
                  {result.registeredStandards.length > 0
                    ? result.registeredStandards.map(s => s.itemName).join(', ')
                    : '기준 미등록'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ---- 아바타 부위 순서 (3x3) ----
const AVATAR_GRID: string[][] = [
  ['머리', '모자', '얼굴'],
  ['목가슴', '상의', '피부'],
  ['허리', '하의', '신발'],
];

// ---- 분석 상세 모달 ----
type MiniTabId = 'equip' | 'avatarCreature' | 'switching';
const MINI_TABS: { id: MiniTabId; label: string }[] = [
  { id: 'equip', label: '장비' },
  { id: 'avatarCreature', label: '아바타&크리처' },
  { id: 'switching', label: '스위칭' },
];

type SelectedItem =
  | { type: 'slot'; slotId: string }
  | { type: 'special'; label: string }
  | { type: 'creatureEquip'; index: number }
  | null;

function AnalysisDetailModal({
  open,
  onClose,
  analysis,
  avatarData,
  equipData,
  creatureData,
}: {
  open: boolean;
  onClose: () => void;
  analysis: CharacterAnalysisResponse;
  avatarData?: CharacterAvatarResponse | null;
  equipData?: CharacterEquipmentResponse | null;
  creatureData?: CharacterCreatureResponse | null;
}) {
  const { summary, slotAnalysisList, creatureAnalysis, auraAvatarAnalysis, titleAnalysis } = analysis;
  const slotMap = new Map(slotAnalysisList.map(s => [s.slotId, s]));

  const [miniTab, setMiniTab] = useState<MiniTabId>('equip');
  const [selected, setSelected] = useState<SelectedItem>(null);

  // 아바타 데이터 매핑 (slotName 기준)
  const avatarMap = new Map((avatarData?.avatar ?? []).map(a => [a.slotName, a]));

  // 스위칭 장비 데이터
  const buffEquip = equipData?.buffSkillEquip;

  // ---- 선택 항목에 해당하는 분석 결과 렌더 ----
  const renderSelectedAnalysis = () => {
    if (!selected) {
      return <p className={styles.placeholder}>왼쪽에서 장비를 선택하면 분석 결과가 표시됩니다.</p>;
    }

    if (selected.type === 'slot') {
      const slot = slotMap.get(selected.slotId);
      if (!slot) return <p className={styles.placeholder}>해당 슬롯의 분석 데이터가 없습니다.</p>;
      return <SlotAnalysisCard slot={slot} />;
    }

    if (selected.type === 'special') {
      const { label } = selected;
      if (label === '칭호' && titleAnalysis?.result) {
        return <SpecialAnalysisCard label="칭호" result={titleAnalysis.result} />;
      }
      if (label === '크리처' && creatureAnalysis?.creatureResult) {
        return <SpecialAnalysisCard label="크리처" result={creatureAnalysis.creatureResult} />;
      }
      if (label === '오라' && auraAvatarAnalysis?.result) {
        return <SpecialAnalysisCard label="오라 아바타" result={auraAvatarAnalysis.result} />;
      }
      return <p className={styles.placeholder}>해당 항목의 분석 데이터가 없습니다.</p>;
    }

    if (selected.type === 'creatureEquip') {
      const results = creatureAnalysis?.creatureEquipResults ?? [];
      const result = results[selected.index];
      if (!result) return <p className={styles.placeholder}>해당 아티팩트의 분석 데이터가 없습니다.</p>;
      return <CreatureEquipAnalysisCard result={result} />;
    }

    return null;
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
      <DialogContent className="max-w-5xl">
        <DialogHeader>
          <DialogTitle>종결 분석 상세</DialogTitle>
          <DialogDescription>
            {analysis.characterName} · {analysis.jobGrowName}
          </DialogDescription>
        </DialogHeader>

        {/* 달성률 */}
        <div className={styles.modalGaugeWrap}>
          <div className={styles.modalGaugeBg}>
            <div
              className={styles.modalGaugeFill}
              style={{ width: `${Math.min(summary.achievementRate, 100)}%` }}
            />
          </div>
          <span className={styles.modalGaugeText}>
            {summary.achievementRate.toFixed(1)}%
            <span className={styles.modalGaugeSub}> ({summary.matchedItems} / {summary.totalItems})</span>
          </span>
          {analysis.dominantSetName && (
            <span className={styles.modalDominantSet}>주력 세트: {analysis.dominantSetName}</span>
          )}
        </div>

        {/* PC: 좌우 2단 / 모바일: 세로 나열 */}
        <div className={styles.modalTwoCol}>
          {/* ── 왼쪽 ── */}
          <aside className={styles.modalLeft}>
            {/* 미니 탭 */}
            <div className={styles.modalMiniTabs}>
              {MINI_TABS.map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  className={`${styles.modalMiniTab} ${miniTab === tab.id ? styles.modalMiniTabActive : ''}`}
                  onClick={() => { setMiniTab(tab.id); setSelected(null); }}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* ■ 장비 탭 */}
            {miniTab === 'equip' && (
              <div className={styles.miniLayout}>
                <div className={styles.miniGroup}>
                  <span className={styles.miniGroupLabel}>방어구</span>
                  <div className={styles.miniGridBox}>
                    {LEFT_GRID.flat().map((slotId, i) =>
                      slotId
                        ? <MiniSlotCell
                            key={slotId}
                            slotId={slotId}
                            slot={slotMap.get(slotId)}
                            selected={selected?.type === 'slot' && selected.slotId === slotId}
                            onClick={() => setSelected({ type: 'slot', slotId })}
                          />
                        : <div key={`le-${i}`} className={styles.miniCellPlaceholder} />
                    )}
                  </div>
                </div>
                <div className={styles.miniGroup}>
                  <span className={styles.miniGroupLabel}>무기 · 악세 · 특수</span>
                  <div className={styles.miniGridBox}>
                    {RIGHT_GRID.flat().map((slotId, i) =>
                      slotId
                        ? slotId === 'TITLE'
                          ? <MiniSpecialCell
                              key={slotId}
                              label="칭호"
                              result={titleAnalysis?.result}
                              selected={selected?.type === 'special' && selected.label === '칭호'}
                              onClick={() => setSelected({ type: 'special', label: '칭호' })}
                            />
                          : <MiniSlotCell
                              key={slotId}
                              slotId={slotId}
                              slot={slotMap.get(slotId)}
                              selected={selected?.type === 'slot' && selected.slotId === slotId}
                              onClick={() => setSelected({ type: 'slot', slotId })}
                            />
                        : <div key={`re-${i}`} className={styles.miniCellPlaceholder} />
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ■ 아바타&크리처 탭 */}
            {miniTab === 'avatarCreature' && (
              <div className={styles.miniAvatarCreatureWrap}>
                {/* 아바타 3x3 */}
                <div className={styles.miniAvatarSection}>
                  <span className={styles.miniGroupLabel}>아바타</span>
                  <div className={styles.miniAvatarGrid}>
                    {AVATAR_GRID.flat().map((slotName) => {
                      const av = avatarMap.get(slotName);
                      return (
                        <div key={slotName} className={styles.miniAvatarCell}>
                          {av ? (
                            <img
                              src={av.itemImageUrl || getItemImageUrl(av.itemId)}
                              alt={av.itemName}
                              className={styles.miniCellImg}
                              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                            />
                          ) : (
                            <div className={styles.miniCellEmpty}>
                              <span className={styles.miniCellEmptyText}>{slotName[0]}</span>
                            </div>
                          )}
                          <span className={styles.miniCellLabel}>{slotName}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                {/* 클론 3x3 */}
                <div className={styles.miniAvatarSection}>
                  <span className={styles.miniGroupLabel}>클론</span>
                  <div className={styles.miniAvatarGrid}>
                    {AVATAR_GRID.flat().map((slotName) => {
                      const av = avatarMap.get(slotName);
                      const clone = av?.clone;
                      return (
                        <div key={`clone-${slotName}`} className={styles.miniAvatarCell}>
                          {clone ? (
                            <img
                              src={getItemImageUrl(clone.itemId)}
                              alt={clone.itemName}
                              className={styles.miniCellImg}
                              title={clone.itemName}
                              onError={(e) => {
                                // 이미지 로드 실패 시 "C" 텍스트로 대체
                                const img = e.currentTarget as HTMLImageElement;
                                img.style.display = 'none';
                                const fallback = img.nextElementSibling;
                                if (fallback) (fallback as HTMLElement).style.display = 'flex';
                              }}
                            />
                          ) : null}
                          {/* 클론 이미지 실패 또는 클론 없을 때 표시 */}
                          <div
                            className={styles.miniCellEmpty}
                            style={{ display: clone ? 'none' : 'flex' }}
                          >
                            <span className={styles.miniCellEmptyText} title={clone?.itemName}>
                              {clone ? 'C' : '-'}
                            </span>
                          </div>
                          <span className={styles.miniCellLabel}>{slotName}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>
                {/* 크리처 + 아티팩트 */}
                <div className={styles.miniAvatarSection}>
                  <span className={styles.miniGroupLabel}>크리처</span>
                  <div className={styles.miniSpecialRow}>
                    <MiniSpecialCell
                      label="크리처"
                      result={creatureAnalysis?.creatureResult}
                      selected={selected?.type === 'special' && selected.label === '크리처'}
                      onClick={() => setSelected({ type: 'special', label: '크리처' })}
                    />
                    {/* 아티팩트 셀들 (creatureEquipResults 기반) */}
                    {(creatureAnalysis?.creatureEquipResults ?? []).map((art, idx) => {
                      const isSelected = selected?.type === 'creatureEquip' && selected.index === idx;
                      return (
                        <div
                          key={`artifact-${idx}`}
                          className={`${styles.miniCell} ${art.matched ? styles.miniCellOk : styles.miniCellFail} ${isSelected ? styles.miniCellSelected : ''}`}
                          onClick={() => setSelected({ type: 'creatureEquip', index: idx })}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => { if (e.key === 'Enter') setSelected({ type: 'creatureEquip', index: idx }); }}
                        >
                          {!art.matched && <span className={styles.miniCellBadge}>!</span>}
                          {art.currentItemId ? (
                            <img
                              src={getItemImageUrl(art.currentItemId)}
                              alt={art.currentValue ?? '아티팩트'}
                              className={styles.miniCellImg}
                              onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                            />
                          ) : (
                            <div className={styles.miniCellEmpty}>
                              <span className={styles.miniCellEmptyText}>A</span>
                            </div>
                          )}
                          <span className={styles.miniCellLabel}>아티팩트</span>
                        </div>
                      );
                    })}
                    {/* 아티팩트 분석 없고 크리처 데이터에 아티팩트가 있을 때 표시 */}
                    {(creatureAnalysis?.creatureEquipResults ?? []).length === 0 && creatureData?.creature?.artifact?.map((art) => (
                      <div key={art.itemId} className={styles.miniAvatarCell}>
                        <img
                          src={art.itemImageUrl || getItemImageUrl(art.itemId)}
                          alt={art.itemName}
                          className={styles.miniCellImg}
                          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                        />
                        <span className={styles.miniCellLabel}>아티팩트</span>
                      </div>
                    ))}
                  </div>
                </div>
                {/* 오라 아바타 */}
                <div className={styles.miniAvatarSection}>
                  <span className={styles.miniGroupLabel}>오라 아바타</span>
                  <div className={styles.miniSpecialRow}>
                    <MiniSpecialCell
                      label="오라"
                      result={auraAvatarAnalysis?.result}
                      selected={selected?.type === 'special' && selected.label === '오라'}
                      onClick={() => setSelected({ type: 'special', label: '오라' })}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ■ 스위칭 탭 */}
            {miniTab === 'switching' && (
              <div className={styles.miniSwitchingWrap}>
                {buffEquip && buffEquip.equipment.length > 0 ? (
                  <>
                    <span className={styles.miniGroupLabel}>스위칭 장비</span>
                    <div className={styles.miniGridBox}>
                      {buffEquip.equipment.map((eq) => (
                        <div key={eq.slotId} className={styles.miniCell}>
                          <img
                            src={eq.itemImageUrl ?? getItemImageUrl(eq.itemId)}
                            alt={eq.itemName}
                            className={styles.miniCellImg}
                            onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                          />
                          <span className={styles.miniCellLabel}>{eq.slotName}</span>
                        </div>
                      ))}
                    </div>
                  </>
                ) : (
                  <div className={styles.miniSwitchingEmpty}>
                    <span className={styles.miniSwitchingText}>스위칭 장비 없음</span>
                  </div>
                )}
              </div>
            )}
          </aside>

          {/* ── 오른쪽: 분석 결과 ── */}
          <section className={styles.modalRight}>
            <p className={styles.modalSectionLabel}>분석 결과</p>
            <div className={styles.analysisResultList}>
              {renderSelectedAnalysis()}
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ---- 레이더 차트 스코어 ----
function computeRadarScores(
  equipRes: CharacterEquipmentResponse | null,
  creatureRes: CharacterCreatureResponse | null,
): number[] {
  const equipment = equipRes?.equipment ?? [];
  const setItemInfo = equipRes?.setItemInfo ?? [];
  const creature = creatureRes?.creature ?? null;
  const flag = creatureRes?.flag ?? null;
  const rv: Record<string, number> = {
    '태초': 100, '에픽': 80, '레전더리': 60, '유니크': 40, '레어': 20, '언커먼': 10, '커먼': 5,
  };

  const equipScore = equipment.length > 0
    ? equipment.reduce((s, e) => s + (rv[e.itemRarity] ?? 5), 0) / equipment.length
    : 0;

  let tocScore = 0;
  const title = equipment.find(e => e.slotId === 'TITLE');
  if (title) tocScore += (rv[title.itemRarity] ?? 5) * 0.4;
  if (creature) tocScore += (rv[creature.itemRarity] ?? 5) * 0.4;
  if (flag) tocScore += 20;
  tocScore = Math.min(100, tocScore);

  const reinforceAvg = equipment.length > 0
    ? equipment.reduce((s, e) => s + e.reinforce, 0) / equipment.length
    : 0;
  const reinforceScore = Math.min(100, reinforceAvg * 7.5);
  const setScore = Math.min(100, setItemInfo.length * 25);

  const enchantable = equipment.filter(e => e.slotId !== 'TITLE');
  const enchanted = enchantable.filter(e => e.enchant && e.enchant.status.length > 0).length;
  const enchantScore = enchantable.length > 0 ? (enchanted / enchantable.length) * 100 : 0;

  return [equipScore, tocScore, reinforceScore, setScore, enchantScore];
}

// ---- 레이더 차트 SVG ----
const RADAR_LABELS = ['장비', '칭/오/크', '강화/증폭', '내실', '마법부여'];

function RadarChart({ values }: { values: number[] }) {
  const n = 5;
  const cx = 150;
  const cy = 150;
  const r = 110;

  const getPoint = (i: number, v: number) => {
    const a = (2 * Math.PI / n) * i - Math.PI / 2;
    return { x: cx + r * (v / 100) * Math.cos(a), y: cy + r * (v / 100) * Math.sin(a) };
  };

  const toPath = (pts: { x: number; y: number }[]) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') + 'Z';

  const outerPts = Array.from({ length: n }, (_, i) => getPoint(i, 100));
  const valPts = Array.from({ length: n }, (_, i) => getPoint(i, values[i]));
  const labelPts = Array.from({ length: n }, (_, i) => {
    const a = (2 * Math.PI / n) * i - Math.PI / 2;
    return { x: cx + (r + 28) * Math.cos(a), y: cy + (r + 28) * Math.sin(a) };
  });

  return (
    <svg viewBox="0 0 300 300" className={styles.radarSvg}>
      {[0.25, 0.5, 0.75, 1].map(s => {
        const pts = Array.from({ length: n }, (_, i) => getPoint(i, s * 100));
        return <path key={s} d={toPath(pts)} fill="none" stroke="var(--color-border-default)" strokeWidth="0.5" />;
      })}
      <path d={toPath(outerPts)} fill="none" stroke="var(--color-text-muted)" strokeWidth="1.5" />
      {outerPts.map((p, i) => (
        <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="var(--color-border-default)" strokeWidth="0.5" />
      ))}
      <path d={toPath(valPts)} fill="var(--color-accent-blue)" fillOpacity="0.35" stroke="var(--color-accent-blue)" strokeWidth="2" />
      <circle cx={cx} cy={cy} r={2.5} fill="var(--color-text-muted)" />
      {labelPts.map((p, i) => (
        <text key={i} x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" fill="var(--color-text-secondary)" fontSize="11">
          {RADAR_LABELS[i]}
        </text>
      ))}
    </svg>
  );
}

// ---- 장비 슬롯 셀 ----
function EquipSlotCell({
  slotId,
  item,
  onHover,
  onLeave,
}: {
  slotId: string;
  item: Equipment | undefined;
  onHover: (e: React.MouseEvent, item: Equipment) => void;
  onLeave: () => void;
}) {
  const slotLabel = SLOT_NAME_MAP[slotId] ?? slotId;

  if (!item) {
    return (
      <div className={styles.slotCell}>
        <div className={styles.slotEmpty}>
          <span className={styles.slotEmptyLabel}>{slotLabel}</span>
        </div>
      </div>
    );
  }

  // 강화/증폭 텍스트
  const reinforceText = item.reinforce > 0
    ? `+${item.reinforce}`
    : '';
  const reinforceColor = item.amplificationName ? AMPLIFICATION_COLOR : REINFORCE_COLOR;

  // 마법부여 요약
  const enchantSummary = item.enchant && item.enchant.status.length > 0
    ? groupStatEnchants(item.enchant.status, item.tune ?? undefined).grouped.slice(0, 2).join(', ')
    : '';

  // 등급 배경 스타일
  const borderColor = getRarityColor(item.itemRarity);
  const useGradient = isGradientRarity(item.itemRarity);
  const borderStyle = useGradient
    ? { borderImage: `${getRarityGradient(item.itemRarity)} 1`, borderWidth: '2px', borderStyle: 'solid' as const }
    : { borderColor, borderWidth: '2px', borderStyle: 'solid' as const };

  return (
    <div
      className={styles.slotCell}
      onMouseEnter={(e) => onHover(e, item)}
      onMouseLeave={onLeave}
    >
      <div className={styles.slotFilled} style={borderStyle}>
        <img
          src={getItemImageUrl(item.itemId)}
          alt={item.itemName}
          className={styles.slotImg}
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        {reinforceText && (
          <span className={styles.slotReinforce} style={{ color: reinforceColor }}>
            {reinforceText}
          </span>
        )}
      </div>
      <div className={styles.slotInfo}>
        <p className={styles.slotItemName} style={{ color: getRarityColor(item.itemRarity) }}>
          {truncateText(item.itemName, 8)}
        </p>
        {enchantSummary && (
          <p className={styles.slotEnchant}>{truncateText(enchantSummary, 14)}</p>
        )}
      </div>
    </div>
  );
}

// ---- 장비 툴팁 ----
function EquipTooltipContent({ item }: { item: Equipment }) {
  return (
    <>
      <div className={styles.tooltipHeader}>
        <img
          src={getItemImageUrl(item.itemId)}
          alt=""
          className={styles.tooltipImg}
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
        />
        <div>
          <p className={styles.tooltipName} style={{ color: RARITY_COLOR[item.itemRarity] ?? 'inherit' }}>
            {item.itemName}
          </p>
          <p className={styles.tooltipSub}>
            {item.itemRarity} · {item.slotName} · Lv.{item.itemAvailableLevel}
          </p>
        </div>
      </div>

      {/* 강화/증폭/연마 */}
      {(item.reinforce > 0 || item.amplificationName || item.refine > 0) && (
        <div className={styles.tooltipSection}>
          {item.reinforce > 0 && (
            <p style={{ color: item.amplificationName ? AMPLIFICATION_COLOR : REINFORCE_COLOR }}>
              {item.amplificationName ? `증폭 +${item.reinforce}` : `강화 +${item.reinforce}`}
            </p>
          )}
          {item.refine > 0 && (
            <p style={{ color: 'var(--color-accent-gold)' }}>연마 +{item.refine}</p>
          )}
        </div>
      )}

      {/* 마법부여 */}
      {item.enchant && item.enchant.status.length > 0 && (
        <div className={styles.tooltipSection}>
          <p className={styles.tooltipLabel}>마법부여</p>
          {item.enchant.status.map((s, i) => (
            <p key={i} className={styles.tooltipStat}>{s.name} +{s.value}</p>
          ))}
        </div>
      )}

      {/* 융합석 */}
      {item.fusionOption && item.fusionOption.options.length > 0 && (
        <div className={styles.tooltipSection}>
          <p className={styles.tooltipLabel}>융합석</p>
          {item.fusionOption.options.map((f, i) => (
            <p key={i} className={styles.tooltipStat}>{f.explain}</p>
          ))}
        </div>
      )}

      {/* 업그레이드 */}
      {item.upgradeInfo && (
        <div className={styles.tooltipSection}>
          <p className={styles.tooltipLabel}>업그레이드</p>
          <p className={styles.tooltipStat} style={{ color: RARITY_COLOR[item.upgradeInfo.itemRarity] ?? 'inherit' }}>
            {item.upgradeInfo.itemName}
          </p>
        </div>
      )}

      {/* 세트 아이템 */}
      {item.setItemName && (
        <div className={styles.tooltipSection}>
          <p className={styles.tooltipLabel}>세트</p>
          <p className={styles.tooltipStat} style={{ color: 'var(--color-accent-green)' }}>{item.setItemName}</p>
        </div>
      )}
    </>
  );
}

// ---- 장비 그리드 컴포넌트 ----
function EquipmentGrid({ equipment }: { equipment: Equipment[] }) {
  const [hoveredItem, setHoveredItem] = useState<Equipment | null>(null);
  const [tooltipPos, setTooltipPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);

  const handleHover = useCallback((e: React.MouseEvent, item: Equipment) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX - rect.left + 16;
    const y = e.clientY - rect.top - 10;
    setTooltipPos({ x, y });
    setHoveredItem(item);
  }, []);

  const handleLeave = useCallback(() => {
    setHoveredItem(null);
  }, []);

  if (equipment.length === 0) {
    return <p className={styles.placeholder}>장비 정보가 없습니다.</p>;
  }

  return (
    <div className={styles.equipGridContainer} ref={containerRef}>
      {/* 왼쪽: 방어구 그리드 */}
      <div className={styles.equipGridLeft}>
        <p className={styles.equipGridLabel}>방어구</p>
        <div className={styles.equipGridArmor}>
          {LEFT_SLOTS_GRID.map((row, ri) =>
            row.map((slotId, ci) => {
              if (!slotId) return <div key={`${ri}-${ci}`} className={styles.slotCell} />;
              const item = getEquipmentBySlot(equipment, slotId);
              return (
                <EquipSlotCell
                  key={slotId}
                  slotId={slotId}
                  item={item}
                  onHover={handleHover}
                  onLeave={handleLeave}
                />
              );
            })
          )}
        </div>
      </div>

      {/* 오른쪽: 무기/액세서리/특수장비 그리드 */}
      <div className={styles.equipGridRight}>
        <p className={styles.equipGridLabel}>무기 · 액세서리 · 특수장비</p>
        <div className={styles.equipGridAccessory}>
          {RIGHT_SLOTS_COL1.map((slotId, i) => {
            const item = getEquipmentBySlot(equipment, slotId);
            const slotId2 = RIGHT_SLOTS_COL2[i];
            const item2 = getEquipmentBySlot(equipment, slotId2);
            return (
              <div key={slotId} className={styles.equipGridRow}>
                <EquipSlotCell slotId={slotId} item={item} onHover={handleHover} onLeave={handleLeave} />
                <EquipSlotCell slotId={slotId2} item={item2} onHover={handleHover} onLeave={handleLeave} />
              </div>
            );
          })}
        </div>
      </div>

      {/* JS 기반 툴팁 (fixed 위치) */}
      {hoveredItem && (
        <div
          className={styles.equipTooltip}
          style={{ left: tooltipPos.x, top: tooltipPos.y }}
        >
          <EquipTooltipContent item={hoveredItem} />
        </div>
      )}
    </div>
  );
}

// ---- 스위칭(버프) 장비 패널 ----
function SwitchingPanel({ buffSkillEquip }: { buffSkillEquip: BuffSkillEquip }) {
  const { skillInfo, equipment, avatar, creature } = buffSkillEquip;
  const hasEquip = equipment.length > 0;
  const hasAvatar = avatar.length > 0;
  const hasCreature = !!creature;
  const hasContent = hasEquip || hasAvatar || hasCreature;

  if (!hasContent && !skillInfo) {
    return <p className={styles.placeholder}>스위칭 정보가 없습니다.</p>;
  }

  return (
    <div className={styles.switchingContainer}>
      {/* 버프 스킬 정보 */}
      {skillInfo && (
        <div className={styles.switchingSkillInfo}>
          <p className={styles.switchingSkillName}>{skillInfo.name}</p>
          {skillInfo.option && (
            <span className={styles.switchingSkillLevel}>Lv.{skillInfo.option.level}</span>
          )}
        </div>
      )}

      {/* 스위칭 장비 */}
      {hasEquip && (
        <div className={styles.switchingSection}>
          <p className={styles.switchingSectionLabel}>스위칭 장비</p>
          <div className={styles.switchingList}>
            {equipment.map(item => (
              <div key={item.slotId} className={styles.switchingItem}>
                <div className={styles.switchingItemImage}>
                  <img
                    src={getItemImageUrl(item.itemId)}
                    alt={item.itemName}
                    onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
                  />
                </div>
                <div className={styles.switchingItemInfo}>
                  <p className={styles.switchingItemName}>
                    <RarityText rarity={item.itemRarity}>{item.itemName}</RarityText>
                  </p>
                  <p className={styles.switchingItemMeta}>
                    {item.slotName}
                    {item.reinforce > 0 && (
                      <span style={{ color: item.amplificationName ? AMPLIFICATION_COLOR : REINFORCE_COLOR }}>
                        {' '}+{item.reinforce}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 스위칭 아바타 */}
      {hasAvatar && (
        <div className={styles.switchingSection}>
          <p className={styles.switchingSectionLabel}>스위칭 아바타</p>
          <div className={styles.switchingList}>
            {avatar.map(a => (
              <div key={a.slotId} className={styles.switchingItem}>
                <div className={styles.switchingItemInfo}>
                  <p className={styles.switchingItemName}>
                    <RarityText rarity={a.itemRarity}>{a.itemName}</RarityText>
                  </p>
                  <p className={styles.switchingItemMeta}>
                    {a.slotName}
                    {a.clone && <span style={{ color: 'var(--color-accent-purple)' }}> · 클론: {a.clone.itemName}</span>}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 스위칭 크리처 */}
      {hasCreature && creature && (
        <div className={styles.switchingSection}>
          <p className={styles.switchingSectionLabel}>스위칭 크리처</p>
          <div className={styles.switchingItem}>
            <div className={styles.switchingItemInfo}>
              <p className={styles.switchingItemName}>
                <RarityText rarity={creature.itemRarity}>{creature.itemName}</RarityText>
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * 캐릭터 상세 페이지
 * 프로토타입: 기본정보 + 종결 분석 요약 (상단 2분할) → 탭 (전투력/장비/스위칭/아바타/크리처/스킬트리)
 */
export default function CharacterDetailPage() {
  const { characterId = '' } = useParams<{ serverId: string; characterId: string }>();
  const navigate = useNavigate();

  // 기본정보 (항상 로드)
  const [character, setCharacter] = useState<CharacterBasicResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('combat');
  const [refreshKey, setRefreshKey] = useState(0);

  // 탭별 데이터 (lazy-load)
  const [equipData, setEquipData] = useState<CharacterEquipmentResponse | null>(null);
  const [equipLoading, setEquipLoading] = useState(false);
  const [avatarData, setAvatarData] = useState<CharacterAvatarResponse | null>(null);
  const [avatarLoading, setAvatarLoading] = useState(false);
  const [creatureData, setCreatureData] = useState<CharacterCreatureResponse | null>(null);
  const [creatureLoading, setCreatureLoading] = useState(false);
  const [skillData, setSkillData] = useState<CharacterSkillResponse | null>(null);
  const [skillLoading, setSkillLoading] = useState(false);

  // 분석 상태
  const [analysis, setAnalysis] = useState<CharacterAnalysisResponse | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // 기본정보 로드
  useEffect(() => {
    if (!characterId) return;
    let cancelled = false;
    setLoading(true);
    setError(null);

    getCharacterBasic(characterId)
      .then((data) => { if (!cancelled) setCharacter(data); })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : '조회 중 오류가 발생했습니다.');
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [characterId]);

  // 분석 데이터 로드
  useEffect(() => {
    if (!characterId) return;
    let cancelled = false;
    setAnalysisLoading(true);
    setAnalysisError(null);

    getCharacterAnalysis(characterId)
      .then((data) => { if (!cancelled) setAnalysis(data); })
      .catch((err) => {
        if (!cancelled) setAnalysisError(err instanceof Error ? err.message : '분석 조회 실패');
      })
      .finally(() => { if (!cancelled) setAnalysisLoading(false); });

    return () => { cancelled = true; };
  }, [characterId]);

  // 탭 전환 시 해당 데이터 lazy-load (fire-and-forget — 탭 전환해도 fetch 취소 안 함)
  useEffect(() => {
    if (!characterId) return;

    if ((activeTab === 'equipment' || activeTab === 'switching') && !equipData && !equipLoading) {
      setEquipLoading(true);
      getCharacterEquipment(characterId)
        .then(setEquipData)
        .catch(() => {})
        .finally(() => setEquipLoading(false));
    }

    if (activeTab === 'avatar' && !avatarData && !avatarLoading) {
      setAvatarLoading(true);
      getCharacterAvatar(characterId)
        .then(setAvatarData)
        .catch(() => {})
        .finally(() => setAvatarLoading(false));
    }

    if (activeTab === 'creature' && !creatureData && !creatureLoading) {
      setCreatureLoading(true);
      getCharacterCreature(characterId)
        .then(setCreatureData)
        .catch(() => {})
        .finally(() => setCreatureLoading(false));
    }

    if (activeTab === 'skilltree' && !skillData && !skillLoading) {
      setSkillLoading(true);
      getCharacterSkill(characterId)
        .then(setSkillData)
        .catch(() => {})
        .finally(() => setSkillLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeTab, characterId, refreshKey]);

  // 분석 모달 열릴 때 avatar / creature / equip 사전 로드
  useEffect(() => {
    if (!characterId || !modalOpen) return;

    if (!equipData && !equipLoading) {
      setEquipLoading(true);
      getCharacterEquipment(characterId)
        .then(setEquipData)
        .catch(() => {})
        .finally(() => setEquipLoading(false));
    }
    if (!avatarData && !avatarLoading) {
      setAvatarLoading(true);
      getCharacterAvatar(characterId)
        .then(setAvatarData)
        .catch(() => {})
        .finally(() => setAvatarLoading(false));
    }
    if (!creatureData && !creatureLoading) {
      setCreatureLoading(true);
      getCharacterCreature(characterId)
        .then(setCreatureData)
        .catch(() => {})
        .finally(() => setCreatureLoading(false));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalOpen, characterId]);

  const handleUpdate = async () => {
    if (!character) return;
    setUpdating(true);
    setError(null);
    try {
      await updateCharacter(character.serverId, character.characterName);
      // 최신화 후 모든 캐시 초기화하여 재로드
      setEquipData(null);
      setAvatarData(null);
      setCreatureData(null);
      setSkillData(null);
      setRefreshKey(k => k + 1);
      // 기본정보 다시 로드
      const basic = await getCharacterBasic(characterId);
      setCharacter(basic);
      // 분석도 다시 로드
      setAnalysisLoading(true);
      setAnalysisError(null);
      getCharacterAnalysis(characterId)
        .then(setAnalysis)
        .catch((err) => setAnalysisError(err instanceof Error ? err.message : '분석 조회 실패'))
        .finally(() => setAnalysisLoading(false));
    } catch (err) {
      setError(err instanceof Error ? err.message : '업데이트 중 오류가 발생했습니다.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 py-28">
        <Loader2 className="h-10 w-10 animate-spin text-[var(--color-accent-gold)]" />
        <p className="text-base text-[var(--color-text-muted)]">캐릭터 정보를 불러오는 중...</p>
      </div>
    );
  }

  if (error && !character) {
    return (
      <div className="space-y-4 py-8">
        <button type="button" onClick={() => navigate(-1)} className="flex items-center gap-1 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors">
          <ChevronLeft className="h-3.5 w-3.5" /> 뒤로
        </button>
        <div className="flex items-start gap-3 rounded-md border border-[var(--color-accent-red)]/40 bg-[var(--color-accent-red)]/10 px-5 py-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent-red)]" />
          <div>
            <p className="text-base text-[var(--color-accent-red)]">불러오기 실패</p>
            <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  if (!character) return null;

  const radarScores = computeRadarScores(equipData, creatureData);

  return (
    <div className={styles.container}>
      {/* 액션 바 */}
      <div className={styles.actionBar}>
        <button type="button" onClick={() => navigate(-1)} className="flex items-center gap-1 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors">
          <ChevronLeft className="h-3.5 w-3.5" /> 검색 결과로
        </button>
        <Button variant="outline" onClick={handleUpdate} disabled={updating} className="gap-2 text-sm">
          {updating ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />}
          최신화
        </Button>
      </div>

      {/* 에러 */}
      {error && (
        <div className="flex items-start gap-3 rounded-md border border-[var(--color-accent-red)]/40 bg-[var(--color-accent-red)]/10 px-5 py-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent-red)]" />
          <p className="text-sm text-[var(--color-text-muted)]">{error}</p>
        </div>
      )}

      {/* ---- 상단 2분할 ---- */}
      <div className={styles.topRow}>
        {/* 기본정보 */}
        <section className={styles.basicInfo}>
          <p className={styles.sectionLabel}>기본정보</p>
          <div className={styles.basicInfoContent}>
            <div className={styles.characterImageArea}>
              <img
                src={getCharacterImageUrl(character.serverId, character.characterId, 3)}
                alt={character.characterName}
                className={styles.characterImage}
                onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none'; }}
              />
            </div>
            <div className={styles.characterMeta}>
              <div className={styles.fameRow}>
                <img src={fameIconSrc} alt="명성" className={styles.fameIcon} />
                <span className={styles.fameValue}>{formatFame(character.fame)}</span>
              </div>
              <h1 className={styles.characterName}>{character.characterName}</h1>
              <div className={styles.characterJob}>
                <span>{character.jobGrowName}</span>
                {character.position && (
                  character.position === 'B'
                    ? <Shield size={14} />
                    : <Sword size={14} />
                )}
              </div>
              <p className={styles.serverInfo}>
                {SERVER_NAME[character.serverId] ?? character.serverId} · {character.adventureName}
                {character.guildName && ` · ${character.guildName}`}
              </p>
              <div className={styles.combatPowerBadge}>
                <Swords className={styles.combatPowerIcon} />
                <span className={styles.combatPowerValue}>
                  {(character.combatPower ?? 0).toLocaleString('ko-KR')}
                </span>
                <HelpCircle size={16} className="text-[var(--color-text-muted)]" />
              </div>
            </div>
          </div>
        </section>

        {/* 종결 분석 */}
        <section className={styles.summary}>
          <p className={styles.summaryLabel}>종결 분석</p>
          {analysisLoading ? (
            <div className={styles.summaryPlaceholder}>
              <Loader2 className="h-5 w-5 animate-spin inline-block mr-2" />
              분석 중...
            </div>
          ) : analysisError ? (
            <p className={styles.summaryPlaceholder}>{analysisError}</p>
          ) : analysis ? (
            <>
              {/* 달성률 게이지 */}
              <div className={styles.gaugeWrap}>
                <div className={styles.gaugeBg}>
                  <div
                    className={styles.gaugeFill}
                    style={{ width: `${Math.min(analysis.summary.achievementRate, 100)}%` }}
                  />
                </div>
                <span className={styles.gaugeText}>
                  {analysis.summary.achievementRate.toFixed(1)}%
                  <span className={styles.gaugeSub}>
                    {' '}({analysis.summary.matchedItems} / {analysis.summary.totalItems})
                  </span>
                </span>
              </div>

              {/* 미달성 항목 미리보기 */}
              {analysis.summary.unmatchedSlots.length > 0 && (
                <div className={styles.unmatchedList}>
                  {analysis.summary.unmatchedSlots.slice(0, MAX_UNMATCHED_PREVIEW).map((slot, i) => (
                    <div key={i} className={styles.unmatchedItem}>
                      <XCircle size={12} className={styles.analysisIconRed} />
                      <span>{slot}</span>
                    </div>
                  ))}
                  {analysis.summary.unmatchedSlots.length > MAX_UNMATCHED_PREVIEW && (
                    <span className={styles.unmatchedMore}>
                      + {analysis.summary.unmatchedSlots.length - MAX_UNMATCHED_PREVIEW}건 더
                    </span>
                  )}
                </div>
              )}

              {/* 상세보기 버튼 */}
              <button
                type="button"
                className={styles.detailBtn}
                onClick={() => setModalOpen(true)}
              >
                <Eye size={14} />
                상세보기
              </button>
            </>
          ) : (
            <p className={styles.summaryPlaceholder}>분석 데이터가 없습니다.</p>
          )}
        </section>
      </div>

      {/* ---- 탭 바 ---- */}
      <div className={styles.tabBar}>
        {TABS.map(tab => (
          <button
            key={tab.id}
            type="button"
            className={`${styles.tabBtn} ${activeTab === tab.id ? styles.tabBtnActive : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* ---- 탭 패널 ---- */}
      <div className={styles.tabPanel}>
        {/* 전투력 */}
        {activeTab === 'combat' && (
          <div className={styles.tabPanelSplit}>
            <div className={styles.radarArea}>
              <RadarChart values={radarScores} />
            </div>
            <div className={styles.calcArea}>
              <p className={styles.calcTitle}>전투력 계산 UI</p>
              <div className={styles.calcCombatPower}>
                <Swords className={styles.calcCombatIcon} />
                <span className={styles.calcCombatValue}>
                  {(character.combatPower ?? 0).toLocaleString('ko-KR')}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 장비 */}
        {activeTab === 'equipment' && (
          equipLoading ? (
            <div className={styles.tabLoading}><Loader2 className="h-5 w-5 animate-spin" /> 장비 정보 불러오는 중...</div>
          ) : equipData && equipData.equipment.length > 0 ? (
            <EquipmentGrid equipment={equipData.equipment} />
          ) : (
            <p className={styles.placeholder}>장비 정보가 없습니다.</p>
          )
        )}

        {/* 스위칭 */}
        {activeTab === 'switching' && (
          equipLoading ? (
            <div className={styles.tabLoading}><Loader2 className="h-5 w-5 animate-spin" /> 스위칭 정보 불러오는 중...</div>
          ) : equipData?.buffSkillEquip ? (
            <SwitchingPanel buffSkillEquip={equipData.buffSkillEquip} />
          ) : (
            <p className={styles.placeholder}>스위칭 정보가 없습니다.</p>
          )
        )}

        {/* 아바타 */}
        {activeTab === 'avatar' && (
          avatarLoading ? (
            <div className={styles.tabLoading}><Loader2 className="h-5 w-5 animate-spin" /> 아바타 정보 불러오는 중...</div>
          ) : avatarData && avatarData.avatar.length > 0 ? (
            <div className={styles.avatarList}>
              {avatarData.avatar.map(a => (
                <div key={a.slotId} className={styles.avatarItem}>
                  <p style={{ fontSize: '0.875rem' }}>
                    <RarityText rarity={a.itemRarity}>{a.itemName}</RarityText>
                  </p>
                  <p style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 2 }}>
                    {a.slotName}
                    {a.clone && <span style={{ color: 'var(--color-accent-purple)' }}> · 클론: {a.clone.itemName}</span>}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className={styles.placeholder}>아바타 정보가 없습니다.</p>
          )
        )}

        {/* 크리처 */}
        {activeTab === 'creature' && (
          creatureLoading ? (
            <div className={styles.tabLoading}><Loader2 className="h-5 w-5 animate-spin" /> 크리처 정보 불러오는 중...</div>
          ) : creatureData?.creature ? (
            <div className={styles.creatureCard}>
              <p style={{ fontSize: '1rem' }}>
                <RarityText rarity={creatureData.creature.itemRarity}>{creatureData.creature.itemName}</RarityText>
              </p>
              {creatureData.creature.clone && (
                <p style={{ fontSize: '0.875rem', color: 'var(--color-accent-purple)' }}>
                  클론: {creatureData.creature.clone.itemName}
                </p>
              )}
              {creatureData.creature.artifact.length > 0 && (
                <div>
                  <p style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginBottom: 8 }}>아티팩트</p>
                  {creatureData.creature.artifact.map(art => (
                    <p key={art.itemId} style={{ fontSize: '0.875rem' }}>
                      <RarityText rarity={art.itemRarity}>{art.itemName}</RarityText>
                      <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}> ({art.slotColor})</span>
                    </p>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <p className={styles.placeholder}>크리처 정보가 없습니다.</p>
          )
        )}

        {/* 스킬트리 */}
        {activeTab === 'skilltree' && (
          skillLoading ? (
            <div className={styles.tabLoading}><Loader2 className="h-5 w-5 animate-spin" /> 스킬 정보 불러오는 중...</div>
          ) : skillData?.skillStyle ? (
            <div className={styles.skillGrid}>
              <div>
                <p className={styles.skillSectionTitle}>액티브 스킬</p>
                {skillData.skillStyle.active.map(s => (
                  <div key={s.skillId} className={styles.skillRow}>
                    <span className={styles.skillName}>{s.name}</span>
                    <span className={styles.skillLevel}>Lv.{s.level}</span>
                  </div>
                ))}
              </div>
              <div>
                <p className={styles.skillSectionTitle}>패시브 스킬</p>
                {skillData.skillStyle.passive.map(s => (
                  <div key={s.skillId} className={styles.skillRow}>
                    <span className={styles.skillName}>{s.name}</span>
                    <span className={styles.skillLevel}>Lv.{s.level}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p className={styles.placeholder}>스킬트리 정보가 없습니다.</p>
          )
        )}
      </div>

      {/* 분석 상세 모달 */}
      {analysis && (
        <AnalysisDetailModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          analysis={analysis}
          avatarData={avatarData}
          equipData={equipData}
          creatureData={creatureData}
        />
      )}
    </div>
  );
}
