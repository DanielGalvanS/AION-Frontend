import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuth } from "@/lib/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { useEmail } from "@/lib/email-context"
import { LogIn } from "lucide-react"

export default function Login() {
    const { signInWithPassword } = useAuth()
    const { setStoredEmail } = useEmail()
    const navigate = useNavigate()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        try {
            await signInWithPassword(email, password)
            setStoredEmail(email)
            navigate("/")
        } catch (err) {
            setError(err.message ?? "Error de autenticación")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
            <Card className="w-full max-w-md border-gray-200 shadow-lg">
                <CardHeader className="space-y-3">
                    <div className="flex justify-center">
                        <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                            <LogIn className="w-6 h-6 text-blue-600" />
                        </div>
                    </div>
                    <CardTitle className="text-2xl text-center text-gray-900">Iniciar sesión</CardTitle>
                    <CardDescription className="text-center text-gray-600">
                        Ingresa tus credenciales para continuar
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="email" className="text-gray-700">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                placeholder="tu@email.com"
                                className="bg-white border-gray-200"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password" className="text-gray-700">Contraseña</Label>
                            <Input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                placeholder="••••••••"
                                className="bg-white border-gray-200"
                            />
                        </div>
                        {error && (
                            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                                {error}
                            </div>
                        )}
                        <Button
                            type="submit"
                            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                            disabled={loading}
                        >
                            {loading ? "Entrando..." : "Entrar"}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter className="border-t border-gray-100 flex-col gap-3">
                    <p className="w-full text-center text-sm text-gray-600">
                        ¿No tienes cuenta?{" "}
                        <Link to="/register" className="text-blue-600 hover:text-blue-700 font-medium hover:underline">
                            Regístrate
                        </Link>
                    </p>
                    <p className="w-full text-center text-xs text-gray-500">
                        <Link to="/privacy" className="hover:text-gray-700 hover:underline">
                            Política de Privacidad
                        </Link>
                    </p>
                </CardFooter>
            </Card>
        </div>
    )
}


