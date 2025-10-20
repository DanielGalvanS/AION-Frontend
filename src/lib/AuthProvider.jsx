import { useCallback, useEffect, useMemo, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { AuthContext } from "@/lib/auth-context"

export function AuthProvider({ children }) {
    const [session, setSession] = useState(null)
    const [loading, setLoading] = useState(true)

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
        })

        return () => {
            isMounted = false
            sub.subscription.unsubscribe()
        }
    }, [])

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
        signInWithPassword,
        signUpWithPassword,
        signOut,
    }), [session, loading, signInWithPassword, signUpWithPassword, signOut])

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    )
}


