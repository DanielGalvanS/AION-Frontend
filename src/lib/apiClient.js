import axios from "axios"
import { supabase } from "@/lib/supabaseClient"

// baseURL dinámico por entorno a través de VITE
export const baseURL = import.meta.env.VITE_BACKEND_BASE_URL || "/api"

export const api = axios.create({
    baseURL,
})

// Interceptor para adjuntar Authorization: Bearer <access_token>
api.interceptors.request.use(async (config) => {
    const { data } = await supabase.auth.getSession()
    const accessToken = data.session?.access_token
    if (accessToken) {
        config.headers = config.headers ?? {}
        config.headers.Authorization = `Bearer ${accessToken}`
    }
    return config
})

// Interceptor de respuesta para manejar errores globalmente
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        // Solo loguear los errores, el manejo se hace en AuthProvider
        if (error.response?.status === 401) {
            console.warn('Sesión expirada o no autenticado')
        }

        if (error.response?.data?.error === 'ACCOUNT_DISABLED') {
            console.warn('Cuenta desactivada:', error.response.data.message)
        }

        if (error.response?.status === 403) {
            console.warn('Acceso denegado:', error.response.data?.message)
        }

        // Dejar que el error se propague para que sea manejado por AuthProvider
        return Promise.reject(error)
    }
)


