import { Navigate, Outlet, useLocation } from "react-router-dom"
import { useAuth } from "@/lib/AuthContext"
import { usePermissions } from "@/hooks/usePermissions"
import { Loader2 } from "lucide-react"

/**
 * Componente para proteger rutas privadas
 * Verifica autenticación y opcionalmente permisos específicos
 *
 * @param {string} permission - Permiso único requerido (opcional)
 * @param {string[]} anyOf - Array de permisos, requiere al menos uno (opcional)
 * @param {string[]} allOf - Array de permisos, requiere todos (opcional)
 *
 * @example
 * // Solo autenticación
 * <Route element={<PrivateRoute />}>
 *
 * @example
 * // Requiere permiso específico
 * <Route element={<PrivateRoute permission="dashboard:view" />}>
 *
 * @example
 * // Requiere al menos uno de estos permisos
 * <Route element={<PrivateRoute anyOf={['logs:view', 'logs:export']} />}>
 */
export default function PrivateRoute({ permission, anyOf = [], allOf = [] }) {
    const { user, loading } = useAuth()
    const { can, canAny, canAll } = usePermissions()
    const location = useLocation()

    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#333245]">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="w-12 h-12 text-blue-500 animate-spin" />
                    <p className="text-gray-300 text-lg">Cargando...</p>
                </div>
            </div>
        )
    }

    if (!user) {
        return <Navigate to="/login" replace state={{ from: location }} />
    }

    // Verificar permisos si se especificaron
    let hasAccess = true

    if (permission && !can(permission)) {
        hasAccess = false
    }

    if (anyOf.length > 0 && !canAny(...anyOf)) {
        hasAccess = false
    }

    if (allOf.length > 0 && !canAll(...allOf)) {
        hasAccess = false
    }

    if (!hasAccess) {
        return <Navigate to="/unauthorized" replace />
    }

    return <Outlet />
}


