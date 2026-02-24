import { useState, useCallback } from 'react';

const STORAGE_KEY = 'duntool_search_history';
const MAX_HISTORY = 10;

export interface SearchHistoryItem {
  query: string;
  type: string;
  searchedAt: number;
}

function loadHistory(): SearchHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as SearchHistoryItem[]) : [];
  } catch {
    return [];
  }
}

function saveHistory(items: SearchHistoryItem[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // localStorage 사용 불가 환경 무시
  }
}

export function useSearchHistory() {
  const [history, setHistory] = useState<SearchHistoryItem[]>(loadHistory);

  /** 검색 시 기록 추가 (중복 제거 후 맨 앞에 삽입) */
  const addHistory = useCallback((query: string, type: string) => {
    const trimmed = query.trim();
    if (!trimmed) return;

    setHistory((prev) => {
      const filtered = prev.filter(
        (item) => !(item.query === trimmed && item.type === type)
      );
      const next = [
        { query: trimmed, type, searchedAt: Date.now() },
        ...filtered,
      ].slice(0, MAX_HISTORY);
      saveHistory(next);
      return next;
    });
  }, []);

  /** 특정 항목 삭제 */
  const removeHistory = useCallback((index: number) => {
    setHistory((prev) => {
      const next = prev.filter((_, i) => i !== index);
      saveHistory(next);
      return next;
    });
  }, []);

  /** 전체 삭제 */
  const clearHistory = useCallback(() => {
    setHistory([]);
    saveHistory([]);
  }, []);

  return { history, addHistory, removeHistory, clearHistory };
}
