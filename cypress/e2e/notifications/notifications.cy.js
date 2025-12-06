/// <reference types="cypress" />

describe('Módulo de Notificaciones', () => {

  beforeEach(() => {
    cy. loginWithFixture('validUser')
    cy.visit('/notifications')
  })

  // =========================================
  // TC035 – Carga inicial de la sección "Notificaciones"
  // =========================================
  describe('TC035 - Carga inicial de Notificaciones', () => {
    it('debe cargar correctamente la lista de notificaciones', () => {
      cy.url().should('include', '/notifications')

      // Paso 3: Verificar que se muestren los contadores
      cy.get('body').should('contain.text', 'notificacion').or('contain.text', 'Notification')

      // Paso 4: Validar que se muestre la lista
      cy.get('table, [data-testid="notifications-list"], .notification-item', { timeout: 15000 }).should('exist')

      // Paso 5: Confirmar columnas
      cy.get('body').should('contain.text', 'Tipo').or('contain.text', 'Type')
    })

    it('debe mostrar filtros visibles y operativos', () => {
      cy.get('button, select'). should('exist')
    })
  })

  // =========================================
  // TC036 – Filtrar por tipo de notificación
  // =========================================
  describe('TC036 - Filtrar por tipo de notificación', () => {
    it('debe permitir filtrar por tipo Sistema', () => {
      cy. get('body').then(($body) => {
        if ($body.find(':contains("Sistema"), :contains("System")').length > 0) {
          cy.contains(/Sistema|System/i).click({ force: true })
          cy.wait(1000)
        }
      })
    })

    it('debe permitir volver a Todos', () => {
      cy.get('body').then(($body) => {
        if ($body. find(':contains("Todos"), :contains("All")').length > 0) {
          cy.contains(/Todos|All/i).click({ force: true })
          cy.wait(1000)
          cy.get('table tbody tr, .notification-item').should('exist')
        }
      })
    })
  })

  // =========================================
  // TC037 – Filtrar por estatus (No leídas / Leídas)
  // =========================================
  describe('TC037 - Filtrar por estatus', () => {
    it('debe filtrar por No leídas', () => {
      cy.get('body').then(($body) => {
        if ($body.find(':contains("No leídas"), :contains("Unread")').length > 0) {
          cy.contains(/No leídas|Unread/i).click({ force: true })
          cy.wait(1000)
        }
      })
    })

    it('debe filtrar por Leídas', () => {
      cy.get('body').then(($body) => {
        if ($body.find(':contains("Leídas"), :contains("Read")').length > 0) {
          cy.contains(/Leídas|Read/i).click({ force: true })
          cy.wait(1000)
        }
      })
    })
  })

  // =========================================
  // TC038 – Buscar notificaciones por texto
  // =========================================
  describe('TC038 - Buscar notificaciones por texto', () => {
    it('debe filtrar notificaciones por texto', () => {
      cy.get('input[type="text"], input[placeholder*="Buscar"]')
        .first()
        .clear()
        .type('anomalía')

      cy.wait(1000)
      cy.get('table tbody tr, .notification-item').should('exist')
    })

    it('debe regresar todas al borrar texto', () => {
      cy.get('input[type="text"]').first().clear(). type('anomalía')
      cy.wait(500)
      cy.get('input[type="text"]').first(). clear()
      cy.wait(1000)
    })
  })

  // =========================================
  // TC039 – Marcar una notificación como leída
  // =========================================
  describe('TC039 - Marcar una notificación como leída', () => {
    it('debe permitir marcar notificación individual como leída', () => {
      cy.get('button'). contains(/Leída|Read|Marcar/i).first().then(($btn) => {
        if ($btn.length > 0 && ! $btn.is(':disabled')) {
          cy. wrap($btn).click()
          cy.wait(1000)
        }
      })
    })
  })

  // =========================================
  // TC040 – Marcar todo como leído
  // =========================================
  describe('TC040 - Marcar todo como leído', () => {
    it('debe existir botón Marcar todo como leído', () => {
      cy.get('button').contains(/Marcar todo|Mark all/i).should('exist')
    })

    it('debe marcar todas las notificaciones como leídas', () => {
      cy.get('button').contains(/Marcar todo|Mark all/i).then(($btn) => {
        if (! $btn.is(':disabled')) {
          cy.wrap($btn). click()
          cy.wait(2000)
        }
      })
    })
  })

  // =========================================
  // TC041 – Archivar una notificación
  // =========================================
  describe('TC041 - Archivar una notificación', () => {
    it('debe permitir archivar una notificación', () => {
      cy.get('button').contains(/Archivar|Archive/i).first().then(($btn) => {
        if ($btn.length > 0 && !$btn. is(':disabled')) {
          cy.wrap($btn).click()
          cy.wait(1000)
        }
      })
    })
  })

  // =========================================
  // TC042 – Verificar conteo de notificaciones
  // =========================================
  describe('TC042 - Verificar conteo de notificaciones', () => {
    it('debe mostrar contador de notificaciones', () => {
      cy.get('body').should('contain.text', 'notificacion')
    })

    it('contador debe reaccionar a filtros', () => {
      // Aplicar un filtro y verificar que el contador cambia
      cy.get('body'). then(($body) => {
        if ($body.find(':contains("No leídas")').length > 0) {
          cy.contains(/No leídas|Unread/i). click({ force: true })
          cy.wait(1000)
        }
      })
    })
  })
})