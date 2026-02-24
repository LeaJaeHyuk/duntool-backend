import styles from './AdSlot.module.css';

interface AdSlotProps {
  position: 'left' | 'right';
}

/**
 * 광고 슬롯 컴포넌트
 * PC에서만 표시되며, 모바일에서는 숨김 처리
 */
export default function AdSlot({ position }: AdSlotProps) {
  return (
    <aside
      className={`${styles.adSlot} ${styles[position]}`}
      aria-label={`${position === 'left' ? '좌측' : '우측'} 광고`}
    >
      <div className={styles.adPlaceholder}>
        <span className={styles.adLabel}>AD</span>
      </div>
    </aside>
  );
}
