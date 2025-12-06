/// <reference types="cypress" />

describe('Módulo de Últimos Registros Críticos', () => {

  beforeEach(() => {
    cy.loginWithFixture('validUser')
    cy.url(). should('eq', Cypress.config().baseUrl + '/')
  })

  // =========================================
  // TC015 – Últimos registros críticos
  // =========================================
  describe('TC015 - Últimos registros críticos', () => {
    it('debe visualizar los logs críticos recientes', () => {
      // Paso 1: Acceder al Panel
      cy.contains('h1', 'Panel').should('be.visible')

      // Paso 2: Ubicar la lista de "Últimos registros críticos"
      cy.contains('Ultimos registros criticos').scrollIntoView()
      cy.contains('Ultimos registros criticos').should('exist')
    })

    it('debe mostrar información de cada log crítico', () => {
      cy.contains('Ultimos registros criticos').scrollIntoView()

      // Verificar que hay registros listados
      cy.get('body').then(($body) => {
        const logsSection = $body.find(':contains("Ultimos registros criticos")').parent()
        
        // Si hay logs, verificar que muestran información
        if (logsSection.find('. cursor-pointer, [class*="hover"]').length > 0) {
          // Los logs tienen: timestamp, priority, metric_name
          cy.contains('Ultimos registros criticos')
            .parent()
            . find('.cursor-pointer, [class*="hover"]')
            .first()
            .should('exist')
        } else {
          cy.log('No hay logs críticos disponibles')
        }
      })
    })

    it('debe redirigir a detalles del log al hacer clic', () => {
      cy.contains('Ultimos registros criticos').scrollIntoView()

      // Paso 3: Hacer clic en algún registro
      cy.contains('Ultimos registros criticos')
        .parent()
        . find('.cursor-pointer, [class*="hover"]')
        . first()
        .then(($log) => {
          if ($log.length > 0) {
            cy.wrap($log).click()

            // Resultado esperado: Redirige a pantalla con más información del log
            cy.url().should('include', '/logs-activity/')

            // Criterio: Se muestra la información correspondiente al log
            cy.get('body').should('contain. text', 'Log')
          } else {
            cy.log('No hay logs críticos para hacer clic')
          }
        })
    })
  })
})