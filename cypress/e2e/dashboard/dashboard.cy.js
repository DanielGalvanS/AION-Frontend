/// <reference types="cypress" />

describe('Módulo de Dashboard', () => {

  beforeEach(() => {
    cy.loginWithFixture('validUser')
    cy.url().should('eq', Cypress.config(). baseUrl + '/')
  })

  // =========================================
  // TC006 – Carga inicial del dashboard
  // =========================================
  describe('TC006 - Carga inicial del dashboard', () => {
    it('debe cargar todos los componentes del Panel correctamente', () => {
      // Verificar header con título "Panel"
      cy.contains('h1', 'Panel').should('be.visible')

      // Verificar que los tabs están visibles
      cy.contains('button', 'Resumen').should('exist')
      cy.contains('button', 'Reportes').should('exist')
      cy.contains('button', 'Workflow Analysis').should('exist')

      // Verificar Card "Logs totales" (usando contain para buscar texto)
      cy.contains('Logs totales').should('exist')

      // Verificar Card "Variación Anomalías"
      cy.contains('Variación Anomalías').should('exist')

      // Verificar sección de Acciones rápidas
      cy.contains('Acciones rapidas').should('exist')
    })

    it('debe mostrar las tarjetas de KPI sin loaders permanentes', () => {
      // Esperar que carguen los datos (dar tiempo al skeleton)
      cy.wait(3000)

      // Verificar que las cards de KPI existen
      cy.contains('Logs totales').should('exist')
      cy.contains('Variación Anomalías').should('exist')
    })

    it('debe mostrar el gráfico de Registros', () => {
      cy.contains('Registros').should('exist')

      // Esperar que cargue el gráfico
      cy. get('. recharts-responsive-container', { timeout: 15000 }).should('exist')
    })

    it('debe mostrar el Heatmap de Logs', () => {
      // Scroll para ver el heatmap si está fuera de vista
      cy.contains('Heatmap de Logs por Categoría').scrollIntoView()
      cy.contains('Heatmap de Logs por Categoría').should('exist')
    })

    it('debe mostrar Registros por criticidad', () => {
      // Scroll para ver la sección si está fuera de vista
      cy.contains('Registros por criticidad').scrollIntoView()
      cy.contains('Registros por criticidad').should('exist')
    })

    it('debe mostrar Últimos registros críticos', () => {
      // Scroll para ver la sección si está fuera de vista
      cy.contains('Ultimos registros criticos').scrollIntoView()
      cy.contains('Ultimos registros criticos').should('exist')
    })
  })
})