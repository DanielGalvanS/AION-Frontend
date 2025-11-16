import { useState } from "react"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"
import { NavLink, useNavigate } from "react-router-dom"
import { useAuth } from "@/lib/AuthContext"
import { usePermissions } from "@/hooks/usePermissions"
import {
  HomeIcon,
  LogActIcon,
  NotisIcon,
  TeamIcon,
  ConfigIcon,
  LogOutIcon,
  AionIcon,
} from "@/assets/icons/Icons"

const navItems = [
  { label: "Panel", icon: HomeIcon, href: "/", permission: "dashboard:view" },
  { label: "Actividad de registros", icon: LogActIcon, href: "/logs-activity", permission: "logs:view" },
  { label: "Notificaciones", icon: NotisIcon, href: "/notifications", permission: "notifications:view" },
  { label: "Equipo", icon: TeamIcon, href: "/team", permission: "team:view" },
]

const bottomItems = [
  { label: "Configuración", icon: ConfigIcon, href: "/config", permission: "config:view" },
  { label: "Cerrar sesión", icon: LogOutIcon, href: "/logout", danger: true },
]

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)

  // Manejo seguro de hooks
  const auth = useAuth()
  const signOut = auth?.signOut
  const loading = auth?.loading ?? true

  const permsHook = usePermissions()
  const can = permsHook?.can || (() => true) // Si falla, mostrar todo
  const permissions = permsHook?.permissions || []

  const navigate = useNavigate()

  // Debug temporal
  console.log('Sidebar - loading:', loading, 'permissions:', permissions, 'auth:', auth)

  const handleLogout = async () => {
    try {
      await signOut()
    } finally {
      navigate("/login", { replace: true })
    }
  }

  return (
    <div className="flex h-screen">
      <aside
        className={cn(
          "flex flex-col text-white transition-all duration-300",
          collapsed ? "w-16" : "w-56"
        )}
        style={{ backgroundColor: "var(--sidebar)" }}
      >
        {/* Header always shows the logo */}
        <div className="flex items-center p-4">
          <AionIcon width={24} height={24} />
          {!collapsed && <span className="ml-2 font-bold">AION</span>}
        </div>

        <Separator className="bg-[var(--sidebar-border)]" />

        {/* Main navigation */}
        <nav className="flex-1 px-2 py-4 space-y-2">
          {navItems
            .filter((item) => loading || !item.permission || can(item.permission))
            .map((item) => {
              const Icon = item.icon
              return (
                <NavLink
                  key={item.href}
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center space-x-3 rounded-md px-2 py-2 text-sm transition-colors",
                      isActive ? "bg-[var(--sidebar-accent)]" : "hover:bg-[var(--sidebar-accent)]"
                    )
                  }
                >
                  <Icon width={20} height={20} />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              )
            })}
        </nav>

        <Separator className="bg-[var(--sidebar-border)]" />

        {/* Bottom navigation */}
        <div className="px-2 py-4 space-y-2">
          {bottomItems
            .filter((item) => loading || !item.permission || can(item.permission))
            .map((item) => {
              const Icon = item.icon
              if (item.danger) {
                return (
                  <button
                    key={item.href}
                    onClick={handleLogout}
                    className={cn(
                      "flex w-full items-center space-x-3 rounded-md px-2 py-2 text-sm transition-colors",
                      "hover:bg-[var(--sidebar-accent)]",
                      "text-red-400 hover:text-red-300"
                    )}
                  >
                    <Icon width={20} height={20} />
                    {!collapsed && <span>{item.label}</span>}
                  </button>
                )
              }
              return (
                <NavLink
                  key={item.href}
                  to={item.href}
                  className={({ isActive }) =>
                    cn(
                      "flex items-center space-x-3 rounded-md px-2 py-2 text-sm transition-colors",
                      isActive ? "bg-[var(--sidebar-accent)]" : "hover:bg-[var(--sidebar-accent)]"
                    )
                  }
                >
                  <Icon width={20} height={20} />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              )
            })}
        </div>
      </aside>

      {/* Clickable divider line to toggle collapse */}
      <div
        className="w-[2px] cursor-col-resize"
        style={{ backgroundColor: "var(--sidebar-border)" }}
        onClick={() => setCollapsed(!collapsed)}
      />
    </div>
  )
}
