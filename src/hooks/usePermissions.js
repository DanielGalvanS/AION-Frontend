import { useAuth } from "@/lib/AuthContext"

/**
 * Hook para verificar permisos del usuario
 *
 * @returns {Object} Funciones para verificar permisos
 *
 * @example
 * const { can, canDo, canAny } = usePermissions()
 *
 * if (can('dashboard:view')) {
 *   // Mostrar dashboard
 * }
 *
 * if (canDo('logs', 'export')) {
 *   // Mostrar botón de exportar
 * }
 *
 * if (canAny('users:create', 'users:edit')) {
 *   // Tiene al menos uno de estos permisos
 * }
 */
export function usePermissions() {
    const { can, canDo, canAny, canAll, permissions, permissionsByResource } = useAuth()

    return {
        can,
        canDo,
        canAny,
        canAll,
        permissions,
        permissionsByResource
    }
}
