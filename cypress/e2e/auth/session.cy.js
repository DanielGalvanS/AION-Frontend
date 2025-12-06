/// <reference types="cypress" />

describe('Módulo de Sesión', () => {

  // =========================================
  // TC005 – Persistencia de sesión al refrescar
  // =========================================
  describe('TC005 - Persistencia de sesión al refrescar', () => {
    beforeEach(() => {
      cy.loginWithFixture('validUser')
      cy.url().should('eq', Cypress. config().baseUrl + '/')
    })

    it('debe mantener la sesión activa después de refrescar (F5)', () => {
      // Verificar que estamos en el Panel
      cy.contains('h1', 'Panel').should('be.visible')

      // Refrescar
      cy.reload()

      // Debe seguir en la página principal sin pedir login
      cy.url().should('eq', Cypress.config().baseUrl + '/')
      cy.url().should('not.include', '/login')
      cy.contains('h1', 'Panel'). should('be.visible')
    })
  })
})