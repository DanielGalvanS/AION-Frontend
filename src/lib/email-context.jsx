import { createContext, useContext, useState, useEffect } from "react"

const EmailContext = createContext()

export function EmailProvider({ children }) {
  const [storedEmail, setStoredEmail] = useState(() => localStorage.getItem("userEmail") || "")

  useEffect(() => {
    if (storedEmail) {
      localStorage.setItem("userEmail", storedEmail)
    } else {
      localStorage.removeItem("userEmail")
    }
  }, [storedEmail])

  return (
    <EmailContext.Provider value={{ storedEmail, setStoredEmail }}>
      {children}
    </EmailContext.Provider>
  )
}

export function useEmail() {
    const ctx = useContext(EmailContext)
    if (!ctx) {
        throw new Error("useEmail debe usarse dentro de <EmailProvider>")
    }
    return ctx
}
