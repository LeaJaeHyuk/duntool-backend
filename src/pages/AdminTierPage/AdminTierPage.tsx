import { useCallback, useEffect, useState } from 'react';
import { Loader2, Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  getAllTiers,
  createTier,
  updateTier,
  deleteTier,
} from '@/services/adminApi';
import type { TierInfo, SlotGroup } from '@/types/api';
import { ALL_SLOT_GROUPS, SLOT_GROUP_LABELS } from '@/lib/analysis';
import styles from './AdminTierPage.module.css';

// ---- 인라인 수정 행 ----
interface EditingState {
  slotGroup: SlotGroup;
  tier: number;
  tierName: string;
  description: string;
}

export default function AdminTierPage() {
  // ---- 목록 ----
  const [tiers, setTiers] = useState<TierInfo[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // ---- 등록 폼 ----
  const [newSlotGroup, setNewSlotGroup] = useState<SlotGroup>('ARMOR');
  const [newTier, setNewTier] = useState('');
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [creating, setCreating] = useState(false);
  const [createMsg, setCreateMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // ---- 수정 ----
  const [editing, setEditing] = useState<EditingState | null>(null);
  const [updating, setUpdating] = useState(false);

  // ---- 삭제 ----
  const [deletingKey, setDeletingKey] = useState<string | null>(null);

  // ---- 조회 ----
  const fetchTiers = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAllTiers();
      setTiers(res.tiers);
    } catch (err) {
      setError(err instanceof Error ? err.message : '목록 조회 실패');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTiers();
  }, [fetchTiers]);

  // ---- slotGroup별 그룹핑 ----
  const grouped = ALL_SLOT_GROUPS.map((sg) => ({
    slotGroup: sg,
    label: SLOT_GROUP_LABELS[sg],
    items: tiers.filter((t) => t.slotGroup === sg),
  }));

  // ---- 등록 ----
  const handleCreate = async () => {
    const tierNum = Number(newTier);
    const name = newName.trim();
    if (!tierNum || tierNum < 1 || !name) return;

    setCreating(true);
    setCreateMsg(null);
    try {
      await createTier({
        slotGroup: newSlotGroup,
        tier: tierNum,
        tierName: name,
        description: newDesc.trim() || undefined,
      });
      setNewTier('');
      setNewName('');
      setNewDesc('');
      setCreateMsg({ type: 'ok', text: `${SLOT_GROUP_LABELS[newSlotGroup]} 티어 ${tierNum} 등록 완료` });
      fetchTiers();
    } catch (err) {
      setCreateMsg({ type: 'err', text: err instanceof Error ? err.message : '등록 실패' });
    } finally {
      setCreating(false);
    }
  };

  // ---- 수정 시작 ----
  const startEdit = (t: TierInfo) => {
    setEditing({
      slotGroup: t.slotGroup,
      tier: t.tier,
      tierName: t.tierName,
      description: t.description ?? '',
    });
  };

  // ---- 수정 저장 ----
  const handleUpdate = async () => {
    if (!editing || !editing.tierName.trim()) return;
    setUpdating(true);
    try {
      await updateTier(editing.slotGroup, editing.tier, {
        tierName: editing.tierName.trim(),
        description: editing.description.trim() || undefined,
      });
      setEditing(null);
      fetchTiers();
    } catch (err) {
      setCreateMsg({ type: 'err', text: err instanceof Error ? err.message : '수정 실패' });
    } finally {
      setUpdating(false);
    }
  };

  // ---- 삭제 ----
  const handleDelete = async (slotGroup: SlotGroup, tier: number) => {
    if (!window.confirm(`${SLOT_GROUP_LABELS[slotGroup]} 티어 ${tier}을(를) 삭제하시겠습니까?`)) return;
    const key = `${slotGroup}_${tier}`;
    setDeletingKey(key);
    try {
      await deleteTier(slotGroup, tier);
      fetchTiers();
    } catch (err) {
      setCreateMsg({ type: 'err', text: err instanceof Error ? err.message : '삭제 실패' });
    } finally {
      setDeletingKey(null);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.headerBar}>
        <h1 className={styles.headerTitle}>티어 관리</h1>
      </div>

      {/* ===== 등록 폼 ===== */}
      <div className={styles.formCard}>
        <p className={styles.formTitle}>새 티어 등록</p>
        <div className={styles.formRow}>
          <div className={styles.formField}>
            <label className={styles.formLabel}>장비 부류</label>
            <select
              className={styles.formInput}
              value={newSlotGroup}
              onChange={(e) => setNewSlotGroup(e.target.value as SlotGroup)}
            >
              {ALL_SLOT_GROUPS.map((sg) => (
                <option key={sg} value={sg}>{SLOT_GROUP_LABELS[sg]}</option>
              ))}
            </select>
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>티어 레벨</label>
            <input
              type="number"
              className={styles.formInputSm}
              value={newTier}
              onChange={(e) => setNewTier(e.target.value)}
              placeholder="1"
              min={1}
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>티어 이름</label>
            <input
              className={styles.formInputMd}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="기본 최종급"
            />
          </div>
          <div className={styles.formField}>
            <label className={styles.formLabel}>설명 (선택)</label>
            <input
              className={styles.formInputLg}
              value={newDesc}
              onChange={(e) => setNewDesc(e.target.value)}
              placeholder="에픽 세트 장비 기본 단계"
            />
          </div>
          <div className={styles.formActions}>
            <Button
              size="sm"
              onClick={handleCreate}
              disabled={creating || !newTier || !newName.trim()}
              className="gap-1 text-xs"
            >
              {creating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Plus className="h-3 w-3" />}
              등록
            </Button>
          </div>
        </div>
        {createMsg && (
          <p className={createMsg.type === 'ok' ? styles.formSuccess : styles.formError}>
            {createMsg.text}
          </p>
        )}
      </div>

      {/* ===== 목록 (slotGroup별 그룹) ===== */}
      {loading && (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '24px 0' }}>
          <Loader2 className="h-5 w-5 animate-spin" style={{ color: 'var(--color-text-muted)' }} />
        </div>
      )}

      {error && <p className={styles.formError}>{error}</p>}

      {!loading && !error && grouped.map(({ slotGroup, label, items }) => (
        <div key={slotGroup} className={styles.tableCard}>
          <p className={styles.tableTitle}>
            {label} <span className={styles.slotGroupBadge}>{slotGroup}</span>
            <span className={styles.tierCount}>{items.length}</span>
          </p>

          <table className={styles.table}>
            <thead>
              <tr>
                <th style={{ width: '80px' }}>티어</th>
                <th>이름</th>
                <th>설명</th>
                <th style={{ width: '140px' }}>등록일</th>
                <th style={{ width: '80px' }}>관리</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 && (
                <tr>
                  <td colSpan={5} className={styles.emptyRow}>
                    등록된 티어가 없습니다.
                  </td>
                </tr>
              )}
              {items.map((t) => {
                const isEditing = editing?.slotGroup === t.slotGroup && editing?.tier === t.tier;
                const delKey = `${t.slotGroup}_${t.tier}`;

                return (
                  <tr key={t.id}>
                    <td>
                      <span className={styles.tierBadge}>{t.tier}</span>
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          className={styles.editInput}
                          value={editing.tierName}
                          onChange={(e) => setEditing({ ...editing, tierName: e.target.value })}
                          autoFocus
                        />
                      ) : (
                        <span className={styles.tierName}>{t.tierName}</span>
                      )}
                    </td>
                    <td>
                      {isEditing ? (
                        <input
                          className={styles.editInput}
                          value={editing.description}
                          onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                          placeholder="설명 (선택)"
                        />
                      ) : (
                        <span className={styles.tierDesc}>{t.description ?? '-'}</span>
                      )}
                    </td>
                    <td>
                      <span className={styles.tierDate}>
                        {new Date(t.createdAt).toLocaleDateString('ko-KR')}
                      </span>
                    </td>
                    <td>
                      <div className={styles.actionBtns}>
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              className={styles.actionBtn}
                              onClick={handleUpdate}
                              disabled={updating}
                              title="저장"
                            >
                              {updating ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
                            </button>
                            <button
                              type="button"
                              className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                              onClick={() => setEditing(null)}
                              title="취소"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              className={styles.actionBtn}
                              onClick={() => startEdit(t)}
                              title="수정"
                            >
                              <Pencil className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              className={`${styles.actionBtn} ${styles.actionBtnDanger}`}
                              onClick={() => handleDelete(t.slotGroup, t.tier)}
                              disabled={deletingKey === delKey}
                              title="삭제"
                            >
                              {deletingKey === delKey ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                <Trash2 className="h-3 w-3" />
                              )}
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
