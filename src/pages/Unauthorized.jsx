import { useNavigate } from "react-router-dom"
import { useAuth } from "@/lib/AuthContext"

export default function Unauthorized() {
    const navigate = useNavigate()
    const { role } = useAuth()

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#333245]">
            <div className="text-center text-white">
                <h1 className="text-6xl font-bold mb-4">403</h1>
                <h2 className="text-2xl font-semibold mb-4">Acceso No Autorizado</h2>
                <p className="text-gray-400 mb-2">
                    No tienes permisos para acceder a este recurso.
                </p>
                <p className="text-gray-500 mb-8">
                    Tu rol actual: <span className="font-semibold text-white">{role || 'Sin rol'}</span>
                </p>
                <button
                    onClick={() => navigate('/')}
                    className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
                >
                    Volver al inicio
                </button>
            </div>
        </div>
    )
}
