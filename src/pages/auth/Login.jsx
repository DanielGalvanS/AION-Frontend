import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuth } from "@/lib/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"
import { useEmail } from "@/lib/email-context"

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
        <div className="flex min-h-screen items-center justify-center bg-[#333245] p-4 text-white">
            <Card className="w-full max-w-sm border-white/10 bg-[#38364E]">
                <CardHeader>
                    <CardTitle className="text-2xl text-white">Iniciar sesión</CardTitle>
                    <CardDescription className="text-white/70">Ingresa tus credenciales para continuar</CardDescription>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="mb-1 block text-sm text-white/80">Email</label>
                            <Input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="bg-[#2B2A3D] border-white/10 text-white"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-sm text-white/80">Contraseña</label>
                            <Input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="bg-[#2B2A3D] border-white/10 text-white"
                            />
                        </div>
                        {error && <p className="text-sm text-red-400">{error}</p>}
                        <Button type="submit" className="w-full bg-blue-600" disabled={loading}>
                            {loading ? "Entrando..." : "Entrar"}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter>
                    <p className="w-full text-center text-sm text-white/70">
                        ¿No tienes cuenta? <Link to="/register" className="text-blue-400 hover:underline">Regístrate</Link>
                    </p>
                </CardFooter>
            </Card>
        </div>
    )
}


