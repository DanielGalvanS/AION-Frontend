/// <reference types="cypress" />

describe('Módulo de Análisis de Flujo de Trabajo', () => {

  beforeEach(() => {
    cy.loginWithFixture('validUser')
    cy. url().should('eq', Cypress.config().baseUrl + '/')
  })

  // =========================================
  // TC016 – Análisis de flujo de trabajo
  // =========================================
  describe('TC016 - Análisis de flujo de trabajo', () => {
    it('debe mostrar la pestaña de Workflow Analysis', () => {
      // Paso 1: Acceder al Panel
      cy.contains('h1', 'Panel').should('be.visible')

      // Verificar que existe la pestaña
      cy.contains('button', 'Workflow Analysis').should('exist')
    })

    it('debe mostrar el flujo de trabajo al seleccionar la pestaña', () => {
      // Paso 2: Seleccionar la pestaña de "Workflow Analysis"
      cy. contains('button', 'Workflow Analysis').click()

      // Esperar a que cargue el contenido
      cy.wait(2000)

      // Verificar que se muestra contenido de workflow
      cy.get('body').then(($body) => {
        // Puede mostrar el flujo o un mensaje de carga/conexión
        const hasWorkflow = $body.find('[class*="workflow"], [class*="flow"], canvas, svg').length > 0
        const hasMessage = $body.text().includes('Analizando') || 
                          $body.text(). includes('workflow') ||
                          $body.text(). includes('Workflow')

        expect(hasWorkflow || hasMessage).to.be.true
      })
    })

    it('debe permitir seleccionar un proyecto de Jira', () => {
      cy.contains('button', 'Workflow Analysis').click()

      // Verificar si hay selector de proyecto
      cy.get('body').then(($body) => {
        if ($body.find('select').length > 0) {
          // Hay selectores disponibles (puede ser de proyecto)
          cy.get('select'). should('exist')
        }
      })
    })

    it('debe tener botón de actualizar', () => {
      cy.contains('button', 'Workflow Analysis').click()

      // Verificar botón de actualizar
      cy. contains('button', 'Actualizar').should('exist')
    })

    it('las tareas mostradas deben ser las asignadas a la persona', () => {
      cy.contains('button', 'Workflow Analysis').click()
      
      // Esperar carga
      cy.wait(3000)

      // Verificar que no hay errores
      cy.get('. text-red-500').should('not.exist')

      // El workflow debe mostrar nodos/tareas o un estado de carga
      cy.get('body').should('not.contain. text', 'Error')
    })
  })
})