import { createContext, useContext, useState, useEffect } from 'react'
import { jiraSitesService } from '@/services/jiraSitesService'

const JiraSitesContext = createContext(null)

export function JiraSitesProvider({ children }) {
  const [sites, setSites] = useState([])
  const [selectedSite, setSelectedSite] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Cargar sitios al montar
  useEffect(() => {
    fetchSites()
  }, [])

  // Cargar sitio seleccionado desde localStorage
  useEffect(() => {
    if (sites.length > 0 && !selectedSite) {
      const savedSiteId = localStorage.getItem('selectedJiraSiteId')

      if (savedSiteId) {
        const saved = sites.find(s => s.id === savedSiteId)
        if (saved) {
          setSelectedSite(saved)
          return
        }
      }

      // Si no hay guardado o no existe, usar el default
      const defaultSite = sites.find(s => s.isDefault) || sites[0]
      if (defaultSite) {
        selectSite(defaultSite.id)
      }
    }
  }, [sites])

  // Sincronizar selectedSite cuando cambian los sitios (para actualizar isDefault)
  useEffect(() => {
    if (selectedSite && sites.length > 0) {
      const updatedSite = sites.find(s => s.id === selectedSite.id)
      if (updatedSite && JSON.stringify(updatedSite) !== JSON.stringify(selectedSite)) {
        setSelectedSite(updatedSite)
      }
    }
  }, [sites, selectedSite])

  const fetchSites = async () => {
    try {
      setLoading(true)
      setError(null)
      const fetchedSites = await jiraSitesService.getSites()
      setSites(fetchedSites)
    } catch (err) {
      console.error('Error fetching Jira sites:', err)
      setError(err.message)
      setSites([])
    } finally {
      setLoading(false)
    }
  }

  const selectSite = (siteId) => {
    const site = sites.find(s => s.id === siteId)
    if (site) {
      setSelectedSite(site)
      localStorage.setItem('selectedJiraSiteId', siteId)
    }
  }

  const connectNewSite = async () => {
    try {
      const authUrl = await jiraSitesService.connectNewSite()

      // Abrir OAuth en popup
      const width = 600
      const height = 700
      const left = window.screenX + (window.outerWidth - width) / 2
      const top = window.screenY + (window.outerHeight - height) / 2

      const popup = window.open(
        authUrl,
        'Jira OAuth',
        `width=${width},height=${height},left=${left},top=${top},toolbar=no,menubar=no,location=no,status=no`
      )

      if (!popup) {
        throw new Error('Por favor permite los popups para conectar con Jira')
      }

      // Escuchar mensaje del callback
      const handleMessage = (event) => {
        const backendUrl = import.meta.env.VITE_BACKEND_BASE_URL || 'http://localhost:8080'
        if (event.origin !== backendUrl && event.origin !== window.location.origin) {
          return
        }

        if (event.data.type === 'jira-oauth-success') {
          window.removeEventListener('message', handleMessage)
          popup.close()
          fetchSites() // Refrescar lista de sitios
        } else if (event.data.type === 'jira-oauth-error') {
          window.removeEventListener('message', handleMessage)
          popup.close()
          throw new Error(event.data.error || 'Error al conectar con Jira')
        }
      }

      window.addEventListener('message', handleMessage)

      // Check if popup was closed manually
      const checkPopupClosed = setInterval(() => {
        if (popup.closed) {
          clearInterval(checkPopupClosed)
          window.removeEventListener('message', handleMessage)
        }
      }, 500)

      return true
    } catch (err) {
      console.error('Error connecting new site:', err)
      throw err
    }
  }

  const disconnectSite = async (siteId) => {
    try {
      await jiraSitesService.disconnectSite(siteId)

      // Si era el sitio seleccionado, limpiar selección
      if (selectedSite?.id === siteId) {
        setSelectedSite(null)
        localStorage.removeItem('selectedJiraSiteId')
      }

      // Refrescar lista
      await fetchSites()
    } catch (err) {
      console.error('Error disconnecting site:', err)
      throw err
    }
  }

  const setDefaultSite = async (siteId) => {
    // Guardar el estado anterior por si necesitamos revertir
    const previousSites = [...sites]

    try {
      // Actualización optimista: actualizar UI inmediatamente
      setSites(prevSites => {
        return prevSites.map(site => ({
          ...site,
          isDefault: site.id === siteId
        }))
      })

      // Hacer la llamada al backend
      await jiraSitesService.setDefaultSite(siteId)

      // No hacemos fetchSites() aquí para evitar doble movimiento
      // La actualización optimista ya actualizó la UI correctamente
    } catch (err) {
      console.error('Error setting default site:', err)
      // Revertir al estado anterior si falla
      setSites(previousSites)
      throw err
    }
  }

  const value = {
    sites,
    selectedSite,
    loading,
    error,
    fetchSites,
    selectSite,
    connectNewSite,
    disconnectSite,
    setDefaultSite
  }

  return (
    <JiraSitesContext.Provider value={value}>
      {children}
    </JiraSitesContext.Provider>
  )
}

export function useJiraSites() {
  const context = useContext(JiraSitesContext)
  if (!context) {
    throw new Error('useJiraSites must be used within a JiraSitesProvider')
  }
  return context
}
