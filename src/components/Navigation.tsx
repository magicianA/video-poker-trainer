import { Link, useLocation } from 'react-router-dom';

const NAV_ITEMS = [
  { path: '/', label: 'Training' },
  { path: '/play', label: 'Play' },
  { path: '/strategy', label: 'Strategy Guide' },
  { path: '/simulator', label: 'Simulator' },
];

export function Navigation() {
  const location = useLocation();

  return (
    <nav className="bg-slate-900 border-b border-slate-800 px-4 py-3 sticky top-0 z-50 backdrop-blur-lg bg-opacity-90">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <h1 className="text-lg font-semibold text-white flex items-center gap-2">
          <span className="text-2xl">🃏</span>
          <span className="hidden sm:inline">9/6 Jacks or Better</span>
        </h1>
        <div className="flex gap-1">
          {NAV_ITEMS.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`
                px-3 py-1.5 rounded-lg text-sm font-medium transition-all
                ${location.pathname === item.path
                  ? 'bg-white text-slate-900'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'}
              `}
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}
