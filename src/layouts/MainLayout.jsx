import Sidebar from "../components/Sidebar"
import { Outlet } from "react-router-dom"
import { AIChatWidget } from "@/components/chat/AIChatWidget"
import { useAuth } from "@/lib/AuthContext"

export default function MainLayout() {
  const {session} = useAuth()
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar - Fijo sin scroll */}
      <Sidebar />

      {/* Contenido principal - Con scroll vertical */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>

      {/* AI Chat Assistant - Global para todas las páginas */}
      {session && <AIChatWidget position="bottom-right" />}
    </div>
  )
}