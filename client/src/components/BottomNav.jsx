import { Link, useLocation, useNavigate } from "react-router-dom";
import { Home, UtensilsCrossed, Plus, LineChart, User, NotebookPen, BarChart3 } from "lucide-react";

function BottomNav({ onOpenAdd }) {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const navItems = [
    { id: "habits", label: "Habits", icon: Home, path: "/habits" },
    // { id: "journal", label: "Journal", icon: NotebookPen, path: "/journal" },
    // { id: "insights", label: "Insights", icon: LineChart, path: "/insights" },
    {id: "stats", label: "Stats", icon: BarChart3, path: "/stats"},
    { id: "nutrition", label: "Nutrition", icon: UtensilsCrossed, path: "/nutrition" },
    {id: "profile", label: "Profile", icon: User, path: "/profile" },
  ];

  return (
    <div className="fixed bottom-4 left-1/2 z-50 w-[92%] max-w-md -translate-x-1/2">
      <div className="relative flex items-center justify-between rounded-full border border-[#E9E1E4] bg-white px-3 py-3 shadow-[0_12px_30px_rgba(0,0,0,0.10)]">
        {navItems.slice(0, 2).map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-full py-2 transition ${
                active ? "text-[#E75A84]" : "text-[#8E7F84]"
              }`}
            >
              <Icon size={20} />
              <span className="text-[11px] font-semibold">{item.label}</span>
            </button>
          );
        })}

        <button
          onClick={onOpenAdd}
          className="mx-2 flex h-14 w-14 items-center justify-center rounded-full bg-[#E75A84] text-white shadow-lg transition hover:scale-105"
        >
          <Plus size={22} />
        </button>

        {navItems.slice(2).map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <button
              key={item.id}
              onClick={() => navigate(item.path)}
              className={`flex flex-1 flex-col items-center justify-center gap-1 rounded-full py-2 transition ${
                active ? "text-[#E75A84]" : "text-[#8E7F84]"
              }`}
            >
              <Icon size={20} />
              <span className="text-[11px] font-semibold">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export default BottomNav;