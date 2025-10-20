import Sidebar from "../components/Sidebar"
import { Outlet } from "react-router-dom"

export default function MainLayout() {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar - Fijo sin scroll */}
      <Sidebar />

      {/* Contenido principal - Con scroll vertical */}
      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}