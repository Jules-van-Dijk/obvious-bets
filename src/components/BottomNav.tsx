import { useGameStore } from '../store/useGameStore';

export function BottomNav() {
  const tab = useGameStore((s) => s.tab);
  const setTab = useGameStore((s) => s.setTab);

  const item = (id: 'GAME' | 'PROFILE', label: string, icon: JSX.Element) => {
    const active = tab === id;
    return (
      <button
        onClick={() => setTab(id)}
        className="flex-1 flex flex-col items-center gap-1 py-2.5 transition-colors"
        style={{ color: active ? '#EDEEF0' : '#565B63' }}
      >
        {icon}
        <span className="text-[10px] font-medium tracking-wide uppercase">{label}</span>
      </button>
    );
  };

  return (
    <nav className="shrink-0 border-t border-border bg-surface/80 backdrop-blur flex">
      {item(
        'GAME',
        'Play',
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 3" strokeLinecap="round" />
        </svg>,
      )}
      {item(
        'PROFILE',
        'Profile',
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="8" r="4" />
          <path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" strokeLinecap="round" />
        </svg>,
      )}
    </nav>
  );
}
