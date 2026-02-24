import { Link } from 'react-router-dom';
import iconImage from '../../../assets/brand/icon.png';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--color-border-default)] bg-[var(--color-bg-secondary)]/95 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-screen-xl items-center px-4">
        <Link
          to="/"
          className="flex items-center gap-2 transition-opacity hover:opacity-80"
          aria-label="DunTool 홈"
        >
          <img src={iconImage} alt="DunTool" className="h-7 w-7 object-contain" />
          <span className="text-base tracking-wide">
            <span className="text-[var(--color-accent-gold)]">Dun</span>
            <span className="text-[var(--color-text-primary)]">Tool</span>
          </span>
        </Link>
      </nav>
    </header>
  );
}
