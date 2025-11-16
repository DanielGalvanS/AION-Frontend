import { useCallback, useEffect, useMemo, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { AuthContext } from "@/lib/auth-context"
import { api } from "@/lib/apiClient"

export function AuthProvider({ children }) {
    const [session, setSession] = useState(null)
    const [loading, setLoading] = useState(true)
    const [role, setRole] = useState(null)
    const [permissions, setPermissions] = useState([])
    const [permissionsByResource, setPermissionsByResource] = useState({})

    useEffect(() => {
        let isMounted = true

        const init = async () => {
            const { data } = await supabase.auth.getSession()
            if (isMounted) {
                setSession(data.session ?? null)
                setLoading(false)
            }
        }

        init()

        const { data: sub } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
            setSession(newSession)
            if (!newSession) {
                setRole(null)
                setPermissions([])
                setPermissionsByResource({})
            }
        })

        return () => {
            isMounted = false
            sub.subscription.unsubscribe()
        }
    }, [])

    // Carga el rol y permisos del usuario desde el backend
    useEffect(() => {
        let isMounted = true
        const fetchUserData = async () => {
            try {
                if (!session?.user?.id) {
                    setRole(null)
                    setPermissions([])
                    setPermissionsByResource({})
                    return
                }

                // Llamar al endpoint /api/me para obtener usuario completo con permisos
                const response = await api.get('/api/me')

                if (isMounted && response.data) {
                    setRole(response.data.user.role)
                    setPermissions(response.data.permissions || [])
                    setPermissionsByResource(response.data.permissionsByResource || {})
                }
            } catch (err) {
                console.error("Error obteniendo datos del usuario:", err)
                setRole(null)
                setPermissions([])
                setPermissionsByResource({})
            }
        }
        fetchUserData()
        return () => {
            isMounted = false
        }
    }, [session?.user?.id])

    const signInWithPassword = useCallback(async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        setSession(data.session)
        return data.session
    }, [])

    const signUpWithPassword = useCallback(async (email, password) => {
        const { data, error } = await supabase.auth.signUp({ email, password })
        if (error) throw error
        return data
    }, [])

    const signOut = useCallback(async () => {
        const { error } = await supabase.auth.signOut()
        if (error) throw error
        setSession(null)
    }, [])

    // Helper functions para verificar permisos
    const can = useCallback((permission) => {
        return permissions.includes(permission)
    }, [permissions])

    const canDo = useCallback((resource, action) => {
        return permissions.includes(`${resource}:${action}`)
    }, [permissions])

    const canAny = useCallback((...perms) => {
        return perms.some(p => permissions.includes(p))
    }, [permissions])

    const canAll = useCallback((...perms) => {
        return perms.every(p => permissions.includes(p))
    }, [permissions])

    const value = useMemo(() => ({
        session,
        user: session?.user ?? null,
        accessToken: session?.access_token ?? null,
        loading,
        role,
        isAdmin: role === "admin",
        permissions,
        permissionsByResource,
        can,
        canDo,
        canAny,
        canAll,
        signInWithPassword,
        signUpWithPassword,
        signOut,
    }), [session, loading, role, permissions, permissionsByResource, can, canDo, canAny, canAll, signInWithPassword, signUpWithPassword, signOut])

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}


