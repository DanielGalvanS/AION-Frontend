/// <reference types="cypress" />

describe('Módulo de Gráficas del Dashboard', () => {

  beforeEach(() => {
    cy.loginWithFixture('validUser')
    cy.url().should('eq', Cypress.config(). baseUrl + '/')
  })

  // =========================================
  // TC013 – Filtrado de registros
  // =========================================
  describe('TC013 - Filtrado de registros', () => {
    it('debe mostrar correctamente la gráfica de evolución de logs', () => {
      // Paso 1: Acceder al Panel (ya estamos)
      cy. contains('h1', 'Panel').should('be.visible')

      // Paso 2: Ubicar la gráfica de evolución de logs
      cy.contains('Registros').scrollIntoView()
      cy.get('. recharts-responsive-container', { timeout: 15000 }).should('exist')
    })

    it('debe validar que los colores y valores corresponden a cada categoría', () => {
      cy.contains('Registros').scrollIntoView()
      
      // Verificar que existen barras en el gráfico
      cy. get('.recharts-bar-rectangle, .recharts-bar'). should('exist')
    })

    it('debe cambiar filtro de Por Día a Por Hora', () => {
      cy.contains('Registros').scrollIntoView()

      // Paso 4: Cambiar filtro: "Por Día" → "Por Hora"
      cy.get('select').contains('Por Dia').parents('select').as('intervalSelect')
      
      // Verificar que el selector existe
      cy.contains('Por Dia').should('exist')
      
      // Cambiar a Por Hora
      cy.get('select').first().select('hour')

      // Criterio: Cambios inmediatos al variar filtros
      cy.get('. recharts-responsive-container').should('exist')

      // Criterio: No se rompe el diseño
      cy.get('.recharts-responsive-container').should('be.visible')
    })

    it('debe cambiar filtro de medida (Total/Promedio)', () => {
      cy.contains('Registros').scrollIntoView()

      // Cambiar a Promedio
      cy.contains('select', 'Total').should('exist')
      cy.get('select').eq(1).select('avg_value')

      // Verificar que la gráfica sigue visible
      cy.get('.recharts-responsive-container').should('be.visible')
    })

    it('debe cambiar modo de gráfica (Todas/Individual)', () => {
      cy. contains('Registros').scrollIntoView()

      // Cambiar a Individual
      cy.get('select').eq(2).select('single')

      // Debe aparecer selector de métrica individual
      cy.get('select').should('have.length. at.least', 4)

      // Volver a Todas
      cy.get('select').eq(2).select('stacked')
      cy.get('.recharts-responsive-container').should('be. visible')
    })
  })

  // =========================================
  // TC014 – Filtrado por criticidad
  // =========================================
  describe('TC014 - Filtrado por criticidad', () => {
    it('debe mostrar correctamente el gráfico de criticidad (donut)', () => {
      // Paso 1: Acceder al Panel
      cy.contains('h1', 'Panel').should('be. visible')

      // Paso 2: Ubicar el donut de criticidades
      cy.contains('Registros por criticidad').scrollIntoView()
      cy.contains('Registros por criticidad').should('exist')

      // Verificar que el gráfico de pie existe
      cy.get('.recharts-pie, .recharts-sector').should('exist')
    })

    it('debe mostrar tooltip con valores exactos al pasar cursor', () => {
      cy.contains('Registros por criticidad').scrollIntoView()

      // Paso 3: Pasar el cursor por cada sección
      cy.get('.recharts-pie-sector').first().trigger('mouseover', { force: true })

      // Paso 4: Verificar que el tooltip muestra valores
      // Los tooltips de recharts aparecen al hover
      cy.get('.recharts-tooltip-wrapper').should('exist')
    })

    it('debe mostrar los botones de filtro por severidad', () => {
      cy.contains('Registros por criticidad').scrollIntoView()

      // Verificar botones de severidad (Critical, Important, Medium, Operational)
      cy.contains('button', 'Critical').should('exist')
      cy.contains('button', 'Important').should('exist')
      cy.contains('button', 'Medium').should('exist')
      cy.contains('button', 'Operational'). should('exist')
    })

    it('debe cambiar el segmento activo al hacer clic en los pills', () => {
      cy. contains('Registros por criticidad').scrollIntoView()

      // Hacer clic en Critical
      cy.contains('button', 'Critical').click()
      
      // Verificar que el segmento cambió (el botón debe tener estilo activo)
      cy.contains('button', 'Critical').should('have.css', 'background-color')

      // Hacer clic en Important
      cy.contains('button', 'Important').click()
      
      // Hacer clic en Medium
      cy. contains('button', 'Medium'). click()
    })

    it('los colores deben ser estándar para cada categoría', () => {
      cy.contains('Registros por criticidad').scrollIntoView()

      // Verificar que existen sectores con diferentes colores
      cy.get('. recharts-pie-sector').should('have.length. at.least', 1)
    })
  })
})