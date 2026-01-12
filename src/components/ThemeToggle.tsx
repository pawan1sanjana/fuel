import { Sun, Moon, Monitor } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { cn } from '../utils/cn';

export function ThemeToggle() {
  const { theme, effectiveTheme, toggleTheme } = useTheme();

  const getIcon = () => {
    if (theme === 'system') {
      return <Monitor className="w-5 h-5" />;
    }
    return effectiveTheme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />;
  };

  const getLabel = () => {
    if (theme === 'system') return 'System';
    return effectiveTheme === 'dark' ? 'Dark' : 'Light';
  };

  return (
    <div className="relative">
      <button
        onClick={() => toggleTheme()}
        className={cn(
          "rounded-xl p-2.5 transition-all duration-300",
          "hover:scale-105 active:scale-95",
          "focus:outline-none focus:ring-2 focus:ring-blue-500/50",
          theme === 'system'
            ? "bg-gradient-to-r from-purple-500 to-blue-500 text-white shadow-lg shadow-purple-500/25"
            : effectiveTheme === 'dark'
            ? "bg-gradient-to-r from-slate-700 to-slate-600 text-white shadow-lg"
            : "bg-gradient-to-r from-slate-100 to-slate-200 text-slate-700 hover:from-slate-200 hover:to-slate-300"
        )}
        title={`Current theme: ${getLabel()}`}
      >
        <div className="relative flex items-center justify-center">
          {getIcon()}
        </div>
      </button>
    </div>
  );
}