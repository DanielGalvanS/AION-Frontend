import Sidebar from "../components/Sidebar"

export default function MainLayout({ children }) {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar - Fijo sin scroll */}
      <Sidebar />
      
      {/* Contenido principal - Con scroll vertical */}
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  )
}