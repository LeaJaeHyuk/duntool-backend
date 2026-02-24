import { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Users, AlertCircle, Loader2, Swords } from 'lucide-react';
import SearchBar from '@/components/common/SearchBar/SearchBar';
import { getAdventureCharacters, getAdventureClearCount, getCharacterFull } from '@/services/dnfApi';
import type {
  AdventureCharacterListResponse,
  AdventureClearCountResponse,
  DnfCharacterFullInfo,
} from '@/types/api';
import {
  isServerType,
  getCharacterImageUrl,
  formatFame,
  SERVER_NAME,
} from '@/lib/game';
import styles from './SearchResultPage.module.css';
import raidDiregie from '@/assets/dnf/raid/디레지에.png';
import raidInaeHwanghon from '@/assets/dnf/raid/이내황혼전.png';
import raidNabel from '@/assets/dnf/raid/나벨레이드.png';
import fameIconSrc from '@/assets/dnf/character/fame_icon.png';

/** 레이드명 → 이미지 매핑 (부분 매칭) */
function getRaidImage(raidName: string): string | undefined {
  if (raidName.includes('디레지에')) return raidDiregie;
  if (raidName.includes('황혼')) return raidInaeHwanghon;
  if (raidName.includes('나벨')) return raidNabel;
  return undefined;
}

/**
 * 모험단 검색 결과 페이지
 * - type = 'adventure' | 'all' → 모험단 검색
 * - type = 서버ID → 캐릭터 검색
 */
export default function SearchResultPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const currentType = searchParams.get('type') ?? 'all';
  const currentQuery = searchParams.get('q') ?? '';

  // 모험단 검색 상태
  const [adventureData, setAdventureData] = useState<AdventureCharacterListResponse | null>(null);
  const [clearData, setClearData] = useState<AdventureClearCountResponse | null>(null);

  // 캐릭터 검색 상태 — getCharacterFull 반환 타입
  const [characterData, setCharacterData] = useState<DnfCharacterFullInfo | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isServerSearch = isServerType(currentType);

  useEffect(() => {
    if (!currentQuery) return;

    let cancelled = false;
    setLoading(true);
    setError(null);
    setAdventureData(null);
    setClearData(null);
    setCharacterData(null);

    async function fetchData() {
      try {
        if (isServerSearch) {
          // 서버 선택 → GET /api/dnf/character (DB 우선 종합 정보 조회)
          const result = await getCharacterFull(currentType, currentQuery);
          if (!cancelled) setCharacterData(result);
        } else {
          // 모험단명 검색 (all / adventure)
          const [advResult, clearResult] = await Promise.all([
            getAdventureCharacters(currentQuery),
            getAdventureClearCount(currentQuery),
          ]);
          if (!cancelled) {
            setAdventureData(advResult);
            setClearData(clearResult);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : '조회 중 오류가 발생했습니다.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchData();
    return () => { cancelled = true; };
  }, [currentType, currentQuery, isServerSearch]);

  return (
    <div className="space-y-6">
      {/* 검색바 */}
      <SearchBar defaultType={currentType} defaultQuery={currentQuery} />

      {/* 로딩 */}
      {loading && (
        <div className="flex flex-col items-center justify-center gap-4 py-20">
          <Loader2 className="h-10 w-10 animate-spin text-[var(--color-accent-gold)]" />
          <p className="text-base text-[var(--color-text-muted)]">검색 중입니다...</p>
        </div>
      )}

      {/* 에러 */}
      {!loading && error && (
        <div className="flex items-start gap-3 rounded-md border border-[var(--color-accent-red)]/40 bg-[var(--color-accent-red)]/10 px-5 py-4">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent-red)]" />
          <div>
            <p className="text-base text-[var(--color-accent-red)]">검색 실패</p>
            <p className="mt-0.5 text-sm text-[var(--color-text-muted)]">{error}</p>
          </div>
        </div>
      )}

      {/* 빈 쿼리 안내 */}
      {!loading && !error && !currentQuery && (
        <div className="flex flex-col items-center justify-center gap-2 py-20">
          <p className="text-base text-[var(--color-text-muted)]">검색어를 입력해주세요.</p>
        </div>
      )}

      {/* ---- 모험단 검색 결과 ---- */}
      {!loading && !error && adventureData && (
        <>
          {/* 모험단 헤더 */}
          <section className="rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-elevated)]">
            <div className="flex items-center gap-3 border-b border-[var(--color-border-default)] px-5 py-4">
              <Users className="h-5 w-5 text-[var(--color-accent-gold)]" />
              <div>
                <p className="text-lg text-[var(--color-text-primary)]">
                  {adventureData.adventureName}
                </p>
                <p className="text-sm text-[var(--color-text-muted)]">
                  캐릭터 {adventureData.totalCount}명
                </p>
              </div>
            </div>

            {/* 레이드 클리어 카드 */}
            {clearData && clearData.raidSummaries.length > 0 && (
              <div className={styles.raidCardsGrid}>
                {clearData.raidSummaries.map((s) => {
                  const img = getRaidImage(s.raidName);
                  return (
                    <div key={s.raidName} className={styles.raidCard}>
                      <div className={styles.raidCardImageWrap}>
                        {img && (
                          <img
                            src={img}
                            alt={s.raidName}
                            className={styles.raidCardImage}
                          />
                        )}
                        <div className={styles.raidCardImageOverlay} />
                      </div>
                      <div className={styles.raidCardStats}>
                        <div className={styles.raidStat}>
                          <span className={styles.raidStatLabelNormal}>노말</span>
                          <span className={styles.raidStatValue}>{s.totalNormal}</span>
                        </div>
                        <div className={styles.raidStat}>
                          <span className={styles.raidStatLabelHard}>하드</span>
                          <span className={styles.raidStatValue}>{s.totalHard}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* 캐릭터 그리드 */}
          <section>
            <h2 className="flex items-center gap-2 px-1 py-3 text-base text-[var(--color-text-primary)]">
              <span className="h-2 w-2 rounded-full bg-[var(--color-accent-blue)]" />
              모험단 캐릭터
            </h2>
            <div className={styles.characterGrid}>
              {adventureData.characters.map((char) => (
                <button
                  key={char.characterId}
                  type="button"
                  onClick={() => navigate(`/character/${char.serverId}/${char.characterId}`)}
                  className={styles.characterCard}
                >
                  {/* 헤더: 직업 | 서버 */}
                  <div className={styles.characterCardHeader}>
                    <span>{char.jobGrowName}</span>
                    <span>{SERVER_NAME[char.serverId] ?? char.serverId}</span>
                  </div>
                  {/* 바디: 이미지 + 닉네임 + 명성 */}
                  <div className={styles.characterCardBody}>
                    <div className={styles.characterCardImageWrap}>
                      <img
                        src={getCharacterImageUrl(char.serverId, char.characterId, 3)}
                        alt={char.characterName}
                        className={styles.characterCardImage}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <p className={styles.characterCardName}>{char.characterName}</p>
                    <div className={styles.characterCardFame}>
                      <img src={fameIconSrc} alt="명성" className={styles.fameIcon} />
                      <span>{formatFame(char.fame)}</span>
                    </div>
                  </div>
                  {/* 전투력 */}
                  <div className={styles.characterCardFooter}>
                    <Swords className={styles.combatIcon} />
                    <span>{(char.combatPower ?? 0).toLocaleString('ko-KR')}</span>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </>
      )}

      {/* ---- 캐릭터 검색 결과 (단일) ---- */}
      {!loading && !error && characterData && (
        <section>
          <h2 className="flex items-center gap-2 px-1 py-3 text-base text-[var(--color-text-primary)]">
            <span className="h-2 w-2 rounded-full bg-[var(--color-accent-gold)]" />
            검색 결과
          </h2>
          <div className={styles.characterGrid}>
            {(() => {
              const c = characterData;
              return (
                <button
                  key={c.characterId}
                  type="button"
                  onClick={() => navigate(`/character/${c.serverId}/${c.characterId}`)}
                  className={styles.characterCard}
                >
                  {/* 헤더: 직업 | 서버 */}
                  <div className={styles.characterCardHeader}>
                    <span>{c.jobGrowName}</span>
                    <span>{SERVER_NAME[c.serverId] ?? c.serverId}</span>
                  </div>
                  {/* 바디: 이미지 + 닉네임 + 명성 */}
                  <div className={styles.characterCardBody}>
                    <div className={styles.characterCardImageWrap}>
                      <img
                        src={getCharacterImageUrl(c.serverId, c.characterId, 3)}
                        alt={c.characterName}
                        className={styles.characterCardImage}
                        onError={(e) => {
                          (e.currentTarget as HTMLImageElement).style.display = 'none';
                        }}
                      />
                    </div>
                    <p className={styles.characterCardName}>{c.characterName}</p>
                    <div className={styles.characterCardFame}>
                      <img src={fameIconSrc} alt="명성" className={styles.fameIcon} />
                      <span>{formatFame(c.fame)}</span>
                    </div>
                  </div>
                  {/* 전투력 */}
                  <div className={styles.characterCardFooter}>
                    <Swords className={styles.combatIcon} />
                    <span>{(c.combatPower ?? 0).toLocaleString('ko-KR')}</span>
                  </div>
                </button>
              );
            })()}
          </div>
        </section>
      )}

      {/* 결과 없음 */}
      {!loading && !error && currentQuery && !adventureData && !characterData && (
        <div className="flex flex-col items-center justify-center gap-2 py-20">
          <p className="text-base text-[var(--color-text-muted)]">
            '<span className="text-[var(--color-text-secondary)]">{currentQuery}</span>' 에 대한 검색 결과가 없습니다.
          </p>
        </div>
      )}
    </div>
  );
}
