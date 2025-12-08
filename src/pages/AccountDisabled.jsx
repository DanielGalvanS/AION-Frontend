import { useNavigate } from "react-router-dom"
import { supabase } from "@/lib/supabaseClient"
import { ShieldOff, Mail, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function AccountDisabled() {
    const navigate = useNavigate()

    const handleLogout = async () => {
        try {
            await supabase.auth.signOut()
            localStorage.clear()
            sessionStorage.clear()
            navigate('/login')
        } catch (error) {
            console.error('Error al cerrar sesión:', error)
            // Forzar redirección de todas formas
            window.location.href = '/login'
        }
    }

    const handleContactSupport = () => {
        window.location.href = 'mailto:admin@aion.com?subject=Cuenta Desactivada - Solicitud de Información'
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#333245] p-4">
            <Card className="max-w-lg w-full bg-[var(--panel)] border-gray-600 text-white">
                <CardHeader className="text-center pb-4">
                    <div className="flex justify-center mb-4">
                        <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center">
                            <ShieldOff className="w-10 h-10 text-red-400" />
                        </div>
                    </div>
                    <CardTitle className="text-3xl font-bold text-white">
                        Cuenta Desactivada
                    </CardTitle>
                    <CardDescription className="text-gray-300 text-base mt-2">
                        Tu cuenta ha sido desactivada por un administrador
                    </CardDescription>
                </CardHeader>

                <CardContent className="space-y-6">
                    <div className="bg-[var(--panel-hover)] p-4 rounded-lg border border-gray-600/50">
                        <p className="text-gray-300 leading-relaxed">
                            No puedes acceder a la plataforma en este momento.
                            Si crees que esto es un error, por favor contacta a tu administrador
                            o al equipo de soporte.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                        <Button
                            onClick={handleContactSupport}
                            className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                        >
                            <Mail className="w-4 h-4 mr-2" />
                            Contactar Soporte
                        </Button>

                        <Button
                            onClick={handleLogout}
                            variant="outline"
                            className="flex-1 border-gray-600 text-red-400 hover:text-red-300 bg-[var(--panel-hover)]"
                        >
                            <LogOut className="w-4 h-4 mr-2" />
                            Cerrar Sesión
                        </Button>
                    </div>

                    <div className="text-center pt-2">
                        <p className="text-sm text-gray-500">
                            Si necesitas asistencia inmediata, contacta a tu administrador del sistema
                        </p>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
