import { Bell, Search, Moon, Sun } from "lucide-react";
import { useTheme } from "../../context/ThemeContext";

function Topbar() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b theme-border theme-topbar px-8">
      {/* Search */}
      <div className="flex w-80 items-center gap-2 rounded-lg border theme-border surface-secondary px-3 py-2">
        <Search size={17} className="theme-text-muted" />

        <input
          type="text"
          placeholder="Search anything..."
          className="w-full bg-transparent text-sm theme-text outline-none placeholder:text-zinc-400 dark:placeholder:text-zinc-500"
        />
      </div>

      {/* Right section */}
      <div className="flex items-center gap-5">
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          className="flex h-9 w-9 items-center justify-center rounded-lg border theme-border surface-secondary theme-text-secondary theme-hover transition"
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          aria-label="Toggle theme"
        >
          {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
        </button>

        {/* Notifications */}
        <button className="relative theme-text-secondary transition hover:text-violet-600 dark:hover:text-violet-400">
          <Bell size={19} strokeWidth={1.8} />

          <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-violet-600 ring-2 ring-white dark:ring-zinc-900" />
        </button>

        {/* Avatar */}
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700 dark:bg-violet-950/50 dark:text-violet-400">
          AS
        </div>
      </div>
    </header>
  );
}

export default Topbar;
