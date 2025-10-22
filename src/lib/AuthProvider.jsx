import { useCallback, useEffect, useMemo, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { AuthContext } from "@/lib/auth-context"

export function AuthProvider({ children }) {
    const [session, setSession] = useState(null)
    const [loading, setLoading] = useState(true)
    const [role, setRole] = useState(null)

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
            }
        })

        return () => {
            isMounted = false
            sub.subscription.unsubscribe()
        }
    }, [])

    // Carga el rol del usuario desde la tabla "user"
    useEffect(() => {
        let isMounted = true
        const fetchRole = async () => {
            try {
                const userId = session?.user?.id
                if (!userId) {
                    setRole(null)
                    return
                }
                const { data, error } = await supabase
                    .from("users")
                    .select("role")
                    .eq("id", userId)
                    .single()
                if (error) {
                    console.error("Error obteniendo rol del usuario:", error)
                    setRole(null)
                    return
                }
                if (isMounted) {
                    setRole(data?.role ?? null)
                }
            } catch (err) {
                console.error("Excepción obteniendo rol del usuario:", err)
                setRole(null)
            }
        }
        fetchRole()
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

    const value = useMemo(() => ({
        session,
        user: session?.user ?? null,
        accessToken: session?.access_token ?? null,
        loading,
        role,
        isAdmin: role === "admin",
        signInWithPassword,
        signUpWithPassword,
        signOut,
    }), [session, loading, role, signInWithPassword, signUpWithPassword, signOut])

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}


