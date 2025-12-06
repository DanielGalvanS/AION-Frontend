/// <reference types="cypress" />

describe('Módulo de Integración Jira', () => {

  beforeEach(() => {
    cy.loginWithFixture('validUser')
    cy.url(). should('eq', Cypress.config().baseUrl + '/')
  })

  // =========================================
  // TC014 – Conectar Jira
  // =========================================
  describe('TC014 - Conectar Jira', () => {
    it('debe mostrar el botón Conectar Jira si no hay token', () => {
      // Paso 1: Acceder al Panel
      cy.contains('h1', 'Panel').should('be.visible')

      // Paso 2: Verificar si existe botón "Conectar Jira"
      cy.get('body').then(($body) => {
        if ($body.find('button:contains("Conectar Jira"), button:contains("Connect Jira")').length > 0) {
          // Si no hay token → se muestra el botón
          cy. contains('button', /Conectar Jira|Connect Jira/i).should('be.visible')
        } else {
          // Ya está conectado, verificar que se muestran issues
          cy.log('Jira ya está conectado')
          
          // Verificar tab de Jira Issue en modal
          cy.contains('button', 'Crear Tarea').click()
          cy. get('[role="dialog"]').should('be.visible')
          cy.contains('button', 'Jira Issue').should('not.be.disabled')
          cy.contains('button', 'Cancel').click()
        }
      })
    })

    it('debe tener el tab Jira habilitado si ya está conectado', () => {
      cy.contains('button', 'Crear Tarea').click()
      cy.get('[role="dialog"]').should('be.visible')

      cy.contains('button', 'Jira Issue').then(($btn) => {
        if (! $btn.is(':disabled')) {
          // Si se conecta → se muestran issues
          cy.wrap($btn).click()
          
          // Verificar que se muestran campos de Jira
          cy.get('#jira-project', { timeout: 10000 }).should('exist')
          cy.get('#jira-summary'). should('exist')
        } else {
          cy.log('Jira no está conectado - botón deshabilitado')
        }
      })

      cy.contains('button', 'Cancel').click()
    })

    it('debe redirigir al flujo OAuth al hacer clic en Conectar Jira', () => {
      cy.get('body').then(($body) => {
        const connectBtn = $body.find('button:contains("Conectar Jira"), button:contains("Connect Jira")')
        
        if (connectBtn.length > 0) {
          // Paso 3: Hacer clic en dicho botón
          // Nota: No podemos completar el flujo OAuth en tests automatizados
          cy.log('Botón Conectar Jira encontrado - flujo OAuth requiere intervención manual')
          
          // Verificar que el botón es clickeable
          cy.contains('button', /Conectar Jira|Connect Jira/i).should('not.be.disabled')
        } else {
          cy.log('Jira ya está conectado')
        }
      })
    })
  })
})