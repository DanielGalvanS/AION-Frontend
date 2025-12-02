import { useCallback, useEffect, useMemo, useState } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabaseClient"
import { AuthContext } from "@/lib/auth-context"
import { api } from "@/lib/apiClient"

export function AuthProvider({ children }) {
    const navigate = useNavigate()
    const [session, setSession] = useState(null)
    const [sessionChecked, setSessionChecked] = useState(false) // Flag para saber si ya se verificó la sesión inicial
    const [loading, setLoading] = useState(true)
    const [appUser, setAppUser] = useState(null) // Usuario completo del backend
    const [permissions, setPermissions] = useState([])
    const [permissionsByResource, setPermissionsByResource] = useState({})

    useEffect(() => {
        let isMounted = true

        const init = async () => {
            const { data } = await supabase.auth.getSession()
            if (isMounted) {
                setSession(data.session ?? null)
                setSessionChecked(true) // Marcar que ya se verificó la sesión
            }
        }

        init()

        const { data: sub } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
            setSession(newSession)
            if (!newSession) {
                setAppUser(null)
                setPermissions([])
                setPermissionsByResource({})
                setLoading(false)
            }
        })

        return () => {
            isMounted = false
            sub.subscription.unsubscribe()
        }
    }, [])

    // Carga el usuario completo y permisos desde el backend
    useEffect(() => {
        // No hacer nada hasta que se haya verificado la sesión inicial
        if (!sessionChecked) return

        let isMounted = true
        let accountDisabled = false

        const fetchUserData = async () => {
            try {
                if (!session?.user?.id) {
                    setAppUser(null)
                    setPermissions([])
                    setPermissionsByResource({})
                    setLoading(false)
                    return
                }

                // Activar loading mientras obtenemos datos del backend
                setLoading(true)

                // Llamar al endpoint /api/me para obtener usuario completo con permisos
                const response = await api.get('/api/me')

                if (isMounted && response.data) {
                    setAppUser(response.data.user) // Guarda el objeto user completo
                    setPermissions(response.data.permissions || [])
                    setPermissionsByResource(response.data.permissionsByResource || {})
                }
            } catch (err) {
                console.error("Error obteniendo datos del usuario:", err)

                // Sesión expirada o no autenticado
                if (err.response?.status === 401) {
                    await supabase.auth.signOut()
                    setSession(null)
                    setAppUser(null)
                    setPermissions([])
                    setPermissionsByResource({})
                    navigate('/login', { replace: true })
                    return
                }

                // Usuario desactivado - mantener sesión pero redirigir
                if (err.response?.data?.error === 'ACCOUNT_DISABLED') {
                    accountDisabled = true
                    setAppUser(null)
                    setPermissions([])
                    setPermissionsByResource({})
                    // Mantener loading=true para evitar que PrivateRoute redirija a /unauthorized
                    navigate('/account-disabled', { replace: true })
                    return
                }

                // Otros errores
                setAppUser(null)
                setPermissions([])
                setPermissionsByResource({})
            } finally {
                // Solo poner loading=false si NO es una cuenta desactivada
                if (isMounted && !accountDisabled) {
                    setLoading(false)
                }
            }
        }
        fetchUserData()
        return () => {
            isMounted = false
        }
    }, [session?.user?.id, sessionChecked])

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
        user: session?.user ?? null, // Usuario de Supabase Auth
        appUser, // Usuario completo del backend con displayName, avatarUrl, active, etc.
        accessToken: session?.access_token ?? null,
        loading,
        role: appUser?.role ?? null, // Mantener compatibilidad hacia atrás
        isAdmin: appUser?.role === "admin",
        permissions,
        permissionsByResource,
        can,
        canDo,
        canAny,
        canAll,
        signInWithPassword,
        signUpWithPassword,
        signOut,
    }), [session, loading, appUser, permissions, permissionsByResource, can, canDo, canAny, canAll, signInWithPassword, signUpWithPassword, signOut])

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}


