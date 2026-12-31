
import {
  LayoutDashboard,
  Files,
  MessageSquareText,
  Settings,
  Plus,
} from "lucide-react";

type SidebarProps = {
  activePage: string;
  onNavigate: (page: string) => void;
};

const navigationItems = [
  { label: "Workspace", icon: LayoutDashboard },
  { label: "All Briefs", icon: Files },
  { label: "Clarifications", icon: MessageSquareText },
  { label: "Settings", icon: Settings },
];

function Sidebar({ activePage, onNavigate }: SidebarProps) {
  return (
    <aside className="flex h-screen w-16 shrink-0 flex-col border-r border-border bg-paper px-2 py-5 md:w-64 md:px-5 md:py-6">

      {/* Brand */}
      <div className="mb-10 flex items-center justify-center gap-3 md:mb-12 md:justify-start">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center bg-ink text-sm font-bold text-lime">
          B.
        </div>

        <span className="hidden font-display text-2xl font-semibold text-ink md:block">
          BriefReady
        </span>
      </div>

      {/* Navigation label */}
      <div className="mb-4 hidden font-mono text-[10px] uppercase tracking-[0.18em] text-muted md:block">
        Workspace
      </div>

      {/* Navigation */}
      <nav className="flex flex-col gap-2">
        {navigationItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.label;

          return (
            <button
              key={item.label}
              onClick={() => onNavigate(item.label)}
              title={item.label}
              aria-label={item.label}
              className={`flex items-center justify-center gap-3 px-2 py-3 text-left text-sm transition-colors md:justify-start md:px-3 ${
                isActive
                  ? "bg-white font-semibold text-ink"
                  : "text-muted hover:bg-white/70 hover:text-ink"
              }`}
            >
              <Icon size={19} strokeWidth={1.7} />
              <span className="hidden md:inline">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* New Request */}
      <button
        onClick={() => onNavigate("New Request")}
        title="Structure a new request"
        aria-label="Structure a new request"
        className="mt-8 flex items-center justify-center gap-2 bg-lime px-2 py-3 text-sm font-semibold text-ink transition-opacity hover:opacity-80 md:px-4"
      >
        <Plus size={19} />
        <span className="hidden md:inline">Structure a new request</span>
      </button>

      {/* Bottom */}
      <div className="mt-auto hidden border-t border-border pt-5 md:block">
        <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
          BriefReady Workspace
        </p>
        <p className="mt-1 text-xs text-muted">
          Clarity starts before the work.
        </p>
      </div>
    </aside>
  );
}

export default Sidebar;
