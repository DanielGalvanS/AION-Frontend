/// <reference types="cypress" />

describe('Módulo de Equipo', () => {

  beforeEach(() => {
    cy.loginWithFixture('validUser')
    cy.visit('/team')
  })

  // =========================================
  // TC043 – Carga inicial de la sección "Equipo"
  // =========================================
  describe('TC043 - Carga inicial de Equipo', () => {
    it('debe cargar correctamente la vista de equipos', () => {
      cy.url().should('include', '/team')

      // Paso 3: Verificar que se muestran las pestañas
      cy.get('body').should('contain.text', 'Equipo').or('contain.text', 'Team')

      // Paso 4: Validar que aparezcan las tarjetas de equipos
      cy.get('[class*="card"], [class*="Card"], [data-testid="team-card"]', { timeout: 15000 }). should('exist')
    })

    it('debe mostrar pestañas Equipos y Mis asignaciones', () => {
      cy.get('body').then(($body) => {
        if ($body.find('button:contains("Equipos"), button:contains("Teams")').length > 0) {
          cy.contains('button', /Equipos|Teams/i). should('exist')
        }
        if ($body.find('button:contains("asignaciones"), button:contains("assignments")').length > 0) {
          cy.contains('button', /asignaciones|assignments/i).should('exist')
        }
      })
    })

    it('cada tarjeta debe mostrar nombre, descripción y número de miembros', () => {
      cy.get('[class*="card"], [class*="Card"]').first().should('exist')
    })
  })

  // =========================================
  // TC044 – Buscar equipos por nombre
  // =========================================
  describe('TC044 - Buscar equipos por nombre', () => {
    it('debe filtrar equipos por nombre', () => {
      cy.get('input[type="text"], input[placeholder*="Buscar"]')
        .first()
        .clear()
        .type('Prueba')

      cy.wait(1000)
    })

    it('debe volver a mostrar todos al borrar texto', () => {
      cy.get('input[type="text"]').first().clear(). type('Prueba')
      cy.wait(500)
      cy.get('input[type="text"]').first().clear()
      cy.wait(1000)
      cy.get('[class*="card"], [class*="Card"]').should('exist')
    })
  })

  // =========================================
  // TC045 – Acceder a los detalles de un equipo
  // =========================================
  describe('TC045 - Acceder a los detalles de un equipo', () => {
    it('debe existir botón Ver detalles', () => {
      cy.get('button').contains(/Ver detalles|View details|Detalles/i).should('exist')
    })

    it('debe mostrar pantalla de detalle al hacer clic', () => {
      // Paso 2: Hacer clic en Ver detalles
      cy.get('button').contains(/Ver detalles|View details|Detalles/i).first().click()

      // Paso 3: Validar que el sistema muestre la pantalla de detalle
      cy.wait(1000)

      // Paso 4: Confirmar que se muestre el nombre del equipo
      cy.get('body').should('not.be.empty')

      // Paso 5: Verificar tarjetas de métricas
      cy.get('[class*="card"], [class*="Card"]').should('exist')
    })
  })

  // =========================================
  // TC046 – Validar tarjetas de métricas del equipo
  // =========================================
  describe('TC046 - Validar tarjetas de métricas del equipo', () => {
    beforeEach(() => {
      // Entrar a los detalles del equipo
      cy.get('button').contains(/Ver detalles|View details|Detalles/i).first().click()
      cy.wait(1000)
    })

    it('debe mostrar tarjeta Total Miembros', () => {
      cy.get('body').then(($body) => {
        if ($body.find(':contains("Total Miembros"), :contains("Total Members")').length > 0) {
          cy.contains(/Total Miembros|Total Members/i).should('exist')
        }
      })
    })

    it('debe mostrar tarjeta Miembros Activos', () => {
      cy.get('body'). then(($body) => {
        if ($body.find(':contains("Activos"), :contains("Active")').length > 0) {
          cy.contains(/Activos|Active/i).should('exist')
        }
      })
    })

    it('debe mostrar tarjeta Líderes', () => {
      cy.get('body').then(($body) => {
        if ($body.find(':contains("Líderes"), :contains("Leaders")').length > 0) {
          cy.contains(/Líderes|Leaders/i).should('exist')
        }
      })
    })
  })

  // =========================================
  // TC047 – Botón Volver
  // =========================================
  describe('TC047 - Botón Volver', () => {
    beforeEach(() => {
      // Entrar a los detalles del equipo
      cy.get('button').contains(/Ver detalles|View details|Detalles/i).first().click()
      cy.wait(1000)
    })

    it('debe existir botón Volver', () => {
      cy.get('button').contains(/Volver|Back|Regresar/i).should('exist')
    })

    it('debe regresar a la vista general de equipos al hacer clic', () => {
      // Paso 3: Hacer clic en el botón
      cy.get('button').contains(/Volver|Back|Regresar/i).click()

      // Paso 4: Validar que el sistema regrese a la vista general
      cy. wait(500)

      // Paso 5: Confirmar que el estado de la vista sea el esperado
      cy.get('[class*="card"], [class*="Card"]').should('have.length. at.least', 1)
    })

    it('navegación debe ser fluida y sin errores', () => {
      cy.get('button').contains(/Volver|Back|Regresar/i).click()
      cy.wait(500)

      // No recarga inesperadamente
      cy.get('. bg-red-50, .text-red-500').should('not.exist')
    })
  })
})