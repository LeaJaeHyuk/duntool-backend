import neopleBI from '../../../assets/brand/neople_BI_guide.png';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { useState } from 'react';

/**
 * 푸터 컴포넌트
 * - Copyright
 * - 개인정보처리방침 모달 (shadcn Dialog)
 * - Neople Open API 사용 표기
 */
export default function Footer() {
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  return (
    <>
      <footer className="mt-auto border-t border-[var(--color-border-default)] bg-[var(--color-bg-secondary)]">
        <div className="mx-auto flex max-w-screen-xl flex-col items-center justify-between gap-3 px-4 py-4 sm:flex-row">
          {/* 좌측: 저작권 + 개인정보처리방침 */}
          <div className="flex flex-col items-center gap-1 sm:items-start">
            <p className="text-xs text-[var(--color-text-muted)]">
              Copyright © 2026 <strong className="text-[var(--color-text-secondary)]">DunTool</strong>. All rights reserved.
            </p>
            <button
              type="button"
              onClick={() => setIsPrivacyOpen(true)}
              className="text-xs text-[var(--color-text-muted)] underline underline-offset-2 hover:text-[var(--color-accent-gold)] transition-colors"
            >
              개인정보처리방침
            </button>
          </div>

          {/* 우측: Neople Open API 표기 */}
          <div className="flex items-center">
            <img
              src={neopleBI}
              alt="Neople Open API"
              className="h-6 object-contain opacity-70"
            />
          </div>
        </div>
      </footer>

      {/* 개인정보처리방침 모달 */}
      <Dialog open={isPrivacyOpen} onOpenChange={setIsPrivacyOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>개인정보처리방침</DialogTitle>
            <DialogDescription>DunTool 개인정보 처리 방침 안내</DialogDescription>
          </DialogHeader>
          <div className="mt-2 space-y-4 text-sm text-[var(--color-text-secondary)] leading-relaxed">
            <div>
              <strong className="text-[var(--color-text-primary)]">1. 수집하는 개인정보 항목</strong>
              <p className="mt-1">DunTool은 별도의 회원가입 없이 서비스를 이용할 수 있으며, 개인정보를 수집하지 않습니다.</p>
            </div>
            <div>
              <strong className="text-[var(--color-text-primary)]">2. 개인정보의 처리 목적</strong>
              <p className="mt-1">수집된 개인정보는 없으며, 서비스 이용 기록(접속 로그 등)은 서비스 품질 개선 목적으로만 사용됩니다.</p>
            </div>
            <div>
              <strong className="text-[var(--color-text-primary)]">3. 개인정보의 보유 및 이용기간</strong>
              <p className="mt-1">개인정보를 수집하지 않으므로 보유 및 이용기간이 적용되지 않습니다.</p>
            </div>
            <div>
              <strong className="text-[var(--color-text-primary)]">4. 제3자 API 사용 안내</strong>
              <p className="mt-1">본 서비스는 Neople Open API를 활용하며, 게임 데이터의 저작권은 넥슨(Nexon)에 귀속됩니다.</p>
            </div>
            <div>
              <strong className="text-[var(--color-text-primary)]">5. 문의</strong>
              <p className="mt-1">개인정보 관련 문의사항은 GitHub 이슈 트래커를 통해 접수해 주세요.</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
