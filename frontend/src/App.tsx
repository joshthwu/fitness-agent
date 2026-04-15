import { BrowserRouter, Routes, Route, NavLink } from "react-router";
import { MessageSquare, User, Activity, Dumbbell } from "lucide-react";
import ChatPage from "@/pages/ChatPage";
import ProfilePage from "@/pages/ProfilePage";
import InBodyPage from "@/pages/InBodyPage";
import WorkoutsPage from "@/pages/WorkoutsPage";

const navItems = [
  { to: "/", icon: MessageSquare, label: "AI 教練" },
  { to: "/workouts", icon: Dumbbell, label: "訓練紀錄" },
  { to: "/inbody", icon: Activity, label: "InBody" },
  { to: "/profile", icon: User, label: "個人檔案" },
];

function Layout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex h-screen">
      <nav className="w-56 border-r bg-sidebar text-sidebar-foreground flex flex-col">
        <div className="p-4 border-b">
          <h1 className="text-lg font-bold">Fitness Agent</h1>
        </div>
        <ul className="flex-1 p-2 space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors ${
                    isActive
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "hover:bg-sidebar-accent/50"
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className="flex-1 overflow-auto">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<ChatPage />} />
          <Route path="/workouts" element={<WorkoutsPage />} />
          <Route path="/inbody" element={<InBodyPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
