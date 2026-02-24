import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Clock, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useSearchHistory } from '@/hooks/useSearchHistory';
import { cn } from '@/lib/utils';

const SEARCH_PLACEHOLDERS: Record<string, string> = {
  all: '모험단명 또는 캐릭터명을 입력하세요',
  adventure: '모험단명을 입력하세요',
  cain: '캐릭터명을 입력하세요',
  diregie: '캐릭터명을 입력하세요',
  siroco: '캐릭터명을 입력하세요',
  prey: '캐릭터명을 입력하세요',
  casillas: '캐릭터명을 입력하세요',
  hilder: '캐릭터명을 입력하세요',
  anton: '캐릭터명을 입력하세요',
  bakal: '캐릭터명을 입력하세요',
};

const SERVER_LABEL: Record<string, string> = {
  all: '전체',
  adventure: '모험단',
  cain: '카인',
  diregie: '디레지에',
  siroco: '시로코',
  prey: '프레이',
  casillas: '카시야스',
  hilder: '힐더',
  anton: '안톤',
  bakal: '바칼',
};

interface SearchBarProps {
  /** 검색바 초기값 */
  defaultType?: string;
  defaultQuery?: string;
  /** 추가 className */
  className?: string;
}

/**
 * 공통 검색바 컴포넌트
 * - 서버/타입 셀렉트
 * - 검색 인풋
 * - 검색 버튼
 * - 최근 검색 내역
 */
export default function SearchBar({ defaultType = 'all', defaultQuery = '', className }: SearchBarProps) {
  const [searchType, setSearchType] = useState(defaultType);
  const [searchQuery, setSearchQuery] = useState(defaultQuery);
  const [isFocused, setIsFocused] = useState(false);

  const navigate = useNavigate();
  const { history, addHistory, removeHistory, clearHistory } = useSearchHistory();

  const handleSearch = (query = searchQuery, type = searchType) => {
    const trimmed = query.trim();
    if (!trimmed) return;
    addHistory(trimmed, type);
    setIsFocused(false);
    navigate(`/search?type=${type}&q=${encodeURIComponent(trimmed)}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleSearch();
    if (e.key === 'Escape') setIsFocused(false);
  };

  const handleHistoryClick = (query: string, type: string) => {
    setSearchQuery(query);
    setSearchType(type);
    handleSearch(query, type);
  };

  const showHistory = isFocused && history.length > 0;

  return (
    <div className={cn('relative w-full', className)}>
      {/* 검색바 */}
      <div
        className={cn(
          'flex overflow-hidden rounded-md border bg-[var(--color-bg-tertiary)] transition-colors',
          isFocused
            ? 'border-[var(--color-accent-gold)]'
            : 'border-[var(--color-border-default)]'
        )}
      >
        {/* 서버/타입 셀렉트 */}
        <Select value={searchType} onValueChange={setSearchType}>
          <SelectTrigger className="w-[110px] shrink-0 rounded-none border-0 border-r border-[var(--color-border-default)] bg-transparent focus:ring-0 focus:ring-offset-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체</SelectItem>
            <SelectItem value="adventure">모험단</SelectItem>
            <SelectGroup>
              <SelectLabel>서버</SelectLabel>
              <SelectItem value="cain">카인</SelectItem>
              <SelectItem value="diregie">디레지에</SelectItem>
              <SelectItem value="siroco">시로코</SelectItem>
              <SelectItem value="prey">프레이</SelectItem>
              <SelectItem value="casillas">카시야스</SelectItem>
              <SelectItem value="hilder">힐더</SelectItem>
              <SelectItem value="anton">안톤</SelectItem>
              <SelectItem value="bakal">바칼</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        {/* 검색 인풋 */}
        <Input
          type="text"
          className="flex-1 rounded-none border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-[var(--color-text-muted)]"
          placeholder={SEARCH_PLACEHOLDERS[searchType] ?? '검색어를 입력하세요'}
          aria-label="검색어 입력"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 150)}
          autoComplete="off"
        />

        {/* 인풋 초기화 버튼 */}
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="px-2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
            aria-label="검색어 초기화"
            tabIndex={-1}
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {/* 검색 버튼 */}
        <Button
          type="button"
          onClick={() => handleSearch()}
          className="rounded-none border-l border-[var(--color-border-default)] px-4"
          aria-label="검색"
        >
          <Search className="h-4 w-4" />
        </Button>
      </div>

      {/* 최근 검색 내역 드롭다운 */}
      {showHistory && (
        <div className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-elevated)] shadow-lg">
          <div className="flex items-center justify-between border-b border-[var(--color-border-default)] px-3 py-2">
            <span className="flex items-center gap-1.5 text-xs text-[var(--color-text-muted)]">
              <Clock className="h-3 w-3" />
              최근 검색
            </span>
            <button
              type="button"
              onClick={clearHistory}
              className="flex items-center gap-1 text-xs text-[var(--color-text-muted)] hover:text-[var(--color-accent-red)] transition-colors"
            >
              <Trash2 className="h-3 w-3" />
              전체 삭제
            </button>
          </div>
          <ul>
            {history.map((item, index) => (
              <li key={`${item.type}-${item.query}-${item.searchedAt}`}>
                <button
                  type="button"
                  className="flex w-full items-center justify-between px-3 py-2 text-sm hover:bg-[var(--color-bg-tertiary)] transition-colors"
                  onClick={() => handleHistoryClick(item.query, item.type)}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--color-text-muted)]" />
                    <span className="truncate text-[var(--color-text-primary)]">{item.query}</span>
                  </span>
                  <span className="flex items-center gap-2 shrink-0 ml-2">
                    <span className="text-xs text-[var(--color-text-muted)]">
                      {SERVER_LABEL[item.type] ?? item.type}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeHistory(index);
                      }}
                      className="text-[var(--color-text-muted)] hover:text-[var(--color-accent-red)] transition-colors"
                      aria-label="삭제"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
