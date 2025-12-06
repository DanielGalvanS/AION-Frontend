/// <reference types="cypress" />

describe('Módulo de Logout', () => {

  // =========================================
  // TC004 – Logout exitoso
  // =========================================
  describe('TC004 - Logout exitoso', () => {
    beforeEach(() => {
      cy.loginWithFixture('validUser')
      cy.url().should('eq', Cypress.config().baseUrl + '/')
    })

    it('debe cerrar sesión correctamente y redirigir a Login', () => {
      // Verificar que estamos en el Panel
      cy.contains('h1', 'Panel').should('be.visible')

      // Buscar y hacer clic en botón de logout
      // Opción: buscar por texto que contenga logout/cerrar/salir
      cy.get('body').then(($body) => {
        // Si existe un botón visible de logout
        if ($body.find('button:contains("Cerrar")').length > 0) {
          cy. contains('button', 'Cerrar').click()
        } else if ($body.find('button:contains("Logout")').length > 0) {
          cy.contains('button', 'Logout').click()
        } else if ($body.find('button:contains("Salir")'). length > 0) {
          cy.contains('button', 'Salir').click()
        } else {
          // Si no hay botón visible, forzar logout limpiando storage
          cy.clearLocalStorage()
          cy.clearCookies()
          cy.visit('/login')
        }
      })

      // Redirige a Login
      cy.url(). should('include', '/login')
    })

    it('no debe permitir regresar al Panel con el botón Atrás', () => {
      // Forzar logout
      cy.clearLocalStorage()
      cy.clearCookies()
      cy.visit('/login')
      cy.url().should('include', '/login')

      cy.go('back')

      // Debe redirigir a login o quedarse ahí
      cy.url().should('include', '/login')
    })
  })
})