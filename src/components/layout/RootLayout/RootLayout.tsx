import { Outlet } from 'react-router-dom';
import Header from '../Header';
import AdSlot from '../AdSlot';
import Footer from '../Footer';

/**
 * 루트 레이아웃
 * Header + 3단 레이아웃 (좌 광고 | 메인 콘텐츠 | 우 광고)
 */
export default function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-bg-primary)]">
      <Header />
      <div className="flex flex-1 justify-center">
        <AdSlot position="left" />
        <main className="w-full max-w-screen-lg flex-1 px-4 py-6">
          <Outlet />
        </main>
        <AdSlot position="right" />
      </div>
      <Footer />
    </div>
  );
}
