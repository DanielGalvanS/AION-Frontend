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
import { ListTodo, Link2 } from "lucide-react"

const navItems = [
  { label: "Panel", icon: HomeIcon, href: "/", permission: "dashboard:view" },
  { label: "Actividad de registros", icon: LogActIcon, href: "/logs-activity", permission: "logs:view" },
  { label: "Mis tareas", icon: ListTodo, href: "/my-tasks" }, // Accesible para todos
  { label: "Notificaciones", icon: NotisIcon, href: "/notifications", permission: "notifications:view" },
  { label: "Equipo", icon: TeamIcon, href: "/team", permission: "team:view" },
  { label: "Integraciones", icon: Link2, href: "/integrations" }, // Accesible para todos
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
          "flex flex-col bg-white border-r border-gray-200 text-gray-900 transition-all duration-300",
          collapsed ? "w-16" : "w-56"
        )}
      >
        {/* Header always shows the logo */}
        <div className="flex items-center p-4">
          <AionIcon width={24} height={24} className="text-blue-600" />
          {!collapsed && <span className="ml-2 font-bold text-gray-900">AION</span>}
        </div>

        <Separator className="bg-gray-200" />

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
                      "flex items-center space-x-3 rounded-md px-2 py-2 text-sm transition-colors group",
                      isActive
                        ? "bg-blue-50 text-blue-600 font-medium"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        width={20}
                        height={20}
                        className={cn(
                          "transition-colors",
                          isActive ? "text-blue-600" : "text-gray-500 group-hover:text-gray-700"
                        )}
                      />
                      {!collapsed && <span>{item.label}</span>}
                    </>
                  )}
                </NavLink>
              )
            })}
        </nav>

        <Separator className="bg-gray-200" />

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
                      "flex w-full items-center space-x-3 rounded-md px-2 py-2 text-sm transition-colors group",
                      "text-red-600 hover:bg-red-50 hover:text-red-700"
                    )}
                  >
                    <Icon width={20} height={20} className="text-red-600 group-hover:text-red-700" />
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
                      "flex items-center space-x-3 rounded-md px-2 py-2 text-sm transition-colors group",
                      isActive
                        ? "bg-blue-50 text-blue-600 font-medium"
                        : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                    )
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon
                        width={20}
                        height={20}
                        className={cn(
                          "transition-colors",
                          isActive ? "text-blue-600" : "text-gray-500 group-hover:text-gray-700"
                        )}
                      />
                      {!collapsed && <span>{item.label}</span>}
                    </>
                  )}
                </NavLink>
              )
            })}
        </div>
      </aside>

      {/* Clickable divider line to toggle collapse */}
      <div
        className="w-[2px] bg-gray-200 cursor-col-resize hover:bg-blue-300 transition-colors"
        onClick={() => setCollapsed(!collapsed)}
      />
    </div>
  )
}
