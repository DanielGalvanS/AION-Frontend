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


