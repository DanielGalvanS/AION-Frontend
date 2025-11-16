import { usePermissions } from "@/hooks/usePermissions"

/**
 * Componente para renderizado condicional basado en permisos
 *
 * @param {string} permission - Permiso requerido (ej: 'dashboard:view')
 * @param {React.ReactNode} children - Contenido a mostrar si tiene permiso
 * @param {React.ReactNode} fallback - Contenido a mostrar si NO tiene permiso (opcional)
 *
 * @example
 * <Can permission="reports:delete">
 *   <button onClick={deleteReport}>Eliminar</button>
 * </Can>
 *
 * @example
 * <Can permission="users:create" fallback={<p>No tienes acceso</p>}>
 *   <CreateUserForm />
 * </Can>
 */
export function Can({ permission, children, fallback = null }) {
    const { can } = usePermissions()

    if (!can(permission)) {
        return fallback
    }

    return children
}

/**
 * Componente para renderizado condicional basado en múltiples permisos (OR)
 *
 * @param {string[]} permissions - Array de permisos (requiere al menos uno)
 * @param {React.ReactNode} children - Contenido a mostrar si tiene algún permiso
 * @param {React.ReactNode} fallback - Contenido a mostrar si NO tiene ningún permiso (opcional)
 *
 * @example
 * <CanAny permissions={['reports:edit', 'reports:delete']}>
 *   <EditButton />
 * </CanAny>
 */
export function CanAny({ permissions, children, fallback = null }) {
    const { canAny } = usePermissions()

    if (!canAny(...permissions)) {
        return fallback
    }

    return children
}

/**
 * Componente para renderizado condicional basado en múltiples permisos (AND)
 *
 * @param {string[]} permissions - Array de permisos (requiere todos)
 * @param {React.ReactNode} children - Contenido a mostrar si tiene todos los permisos
 * @param {React.ReactNode} fallback - Contenido a mostrar si NO tiene todos los permisos (opcional)
 *
 * @example
 * <CanAll permissions={['users:view', 'users:edit']}>
 *   <UserManagementPanel />
 * </CanAll>
 */
export function CanAll({ permissions, children, fallback = null }) {
    const { canAll } = usePermissions()

    if (!canAll(...permissions)) {
        return fallback
    }

    return children
}
