import { useState } from "react"
import { useNavigate, Link } from "react-router-dom"
import { useAuth } from "@/lib/AuthContext"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card"

export default function Register() {
    const { signUpWithPassword } = useAuth()
    const navigate = useNavigate()
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState("")
    const [error, setError] = useState("")

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError("")
        setMessage("")
        setLoading(true)
        try {
            const data = await signUpWithPassword(email, password)
            if (data?.session) {
                navigate("/")
            } else {
                setMessage("Revisa tu correo para confirmar la cuenta")
            }
        } catch (err) {
            setError(err.message ?? "Error en registro")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#333245] p-4 text-white">
            <Card className="w-full max-w-sm border-white/10 bg-[#38364E]">
                <CardHeader>
                    <CardTitle className="text-2xl text-white">Crear cuenta</CardTitle>
                    <CardDescription className="text-white/70">Ingresa tu email y contraseña</CardDescription>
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
                        {message && <p className="text-sm text-green-400">{message}</p>}
                        {error && <p className="text-sm text-red-400">{error}</p>}
                        <Button type="submit" className="w-full bg-blue-600" disabled={loading}>
                            {loading ? "Registrando..." : "Registrarme"}
                        </Button>
                    </form>
                </CardContent>
                <CardFooter>
                    <p className="w-full text-center text-sm text-white/70">
                        ¿Ya tienes cuenta? <Link to="/login" className="text-blue-400 hover:underline">Inicia sesión</Link>
                    </p>
                </CardFooter>
            </Card>
        </div>
    )
}


