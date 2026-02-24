import logoImage from '../../assets/brand/logo.png';
import SearchBar from '@/components/common/SearchBar/SearchBar';

/**
 * 메인 페이지 (홈)
 * - 로고 이미지
 * - 검색바 (SearchBar 공통 컴포넌트)
 * - 공지사항 패널
 */
export default function HomePage() {
  return (
    <div className="flex min-h-[calc(100vh-10rem)] flex-col items-center justify-center px-4">
      <div className="w-full max-w-xl space-y-8">
        {/* 로고 영역 */}
        <div className="flex flex-col items-center gap-2">
          <img
            src={logoImage}
            alt="DunTool 로고"
            className="h-24 w-auto object-contain sm:h-32"
          />
          <p className="text-sm text-[var(--color-text-muted)] tracking-widest">
            모두가 평등한 전투력 측정 사이트
          </p>
        </div>

        {/* 검색 영역 */}
        <SearchBar />

        {/* 공지사항 영역 */}
        <section className="rounded-md border border-[var(--color-border-default)] bg-[var(--color-bg-elevated)]">
          <h2 className="flex items-center gap-2 border-b border-[var(--color-border-default)] px-4 py-3 text-sm text-[var(--color-text-primary)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-accent-gold)]" />
            공지사항
          </h2>
          <div className="px-4 py-4">
            <p className="text-center text-sm text-[var(--color-text-muted)]">공지사항이 없습니다.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
