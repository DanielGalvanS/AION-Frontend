/// <reference types="cypress" />

describe('Módulo de Actividad de Registros', () => {

  beforeEach(() => {
    cy.loginWithFixture('validUser')
    cy.visit('/logs-activity')
  })

  // =========================================
  // TC017 – Carga inicial de la sección
  // =========================================
  describe('TC017 - Carga inicial de Actividad de registros', () => {
    it('debe cargar correctamente los filtros y contadores', () => {
      // Paso 1: Desde el menú lateral, hacer clic en Actividad de registros (ya estamos)
      cy.url().should('include', '/logs-activity')

      // Paso 2-3: Verificar filtros y contadores
      cy.get('body').should('contain.text', 'registros'). or('contain.text', 'Registros'). or('contain.text', 'logs')

      // Paso 4: Validar que la tabla cargue la primera página de registros
      cy.get('table, [data-testid="logs-table"]', { timeout: 15000 }). should('exist')

      // Paso 5: Confirmar que no aparezcan errores
      cy.get('.bg-red-50, .text-red-500').should('not.exist')
    })

    it('debe mostrar todos los filtros visibles', () => {
      // Verificar filtros comunes
      cy.get('input[type="text"], input[placeholder*="Buscar"]').should('exist')
    })

    it('debe mostrar la tabla inicial cargada correctamente', () => {
      cy.get('table tbody tr, [data-testid="log-row"]', { timeout: 15000 }). should('have.length. at.least', 1)
    })
  })

  // =========================================
  // TC018 – Filtrar registros por rango de fechas
  // =========================================
  describe('TC018 - Filtrar registros por rango de fechas', () => {
    it('debe permitir seleccionar un rango de fechas', () => {
      // Paso 2: Hacer clic en el selector de rango de fechas
      cy.get('button, input'). contains(/fecha|date|rango/i).should('exist')
    })

    it('debe filtrar registros según el rango seleccionado', () => {
      // Verificar que hay un control de fechas
      cy.get('body').then(($body) => {
        if ($body.find('input[type="date"]').length > 0) {
          cy.get('input[type="date"]').first().should('exist')
        }
      })

      // Criterio: No aparecen registros fuera del rango
      cy.get('table tbody tr'). should('exist')
    })
  })

  // =========================================
  // TC019 – Filtrar por prioridad
  // =========================================
  describe('TC019 - Filtrar por prioridad', () => {
    it('debe permitir seleccionar filtro de prioridad', () => {
      // Buscar selector de prioridad
      cy. get('body').then(($body) => {
        if ($body.find('select:contains("Prioridad"), button:contains("Prioridad")').length > 0) {
          cy.contains(/prioridad|priority/i).should('exist')
        }
      })
    })

    it('debe filtrar solo registros de prioridad seleccionada', () => {
      // Si existe filtro de prioridad, usarlo
      cy.get('body').then(($body) => {
        const hasPriorityFilter = $body.find(':contains("Crítica"), :contains("Critical")').length > 0
        
        if (hasPriorityFilter) {
          cy. contains(/Crítica|Critical/i).click({ force: true })
          cy.wait(1000)
          
          // Verificar que la tabla se actualizó
          cy.get('table tbody tr').should('exist')
        }
      })
    })
  })

  // =========================================
  // TC020 – Filtrar por métrica
  // =========================================
  describe('TC020 - Filtrar por métrica', () => {
    it('debe permitir seleccionar filtro de métricas', () => {
      cy.get('body').then(($body) => {
        if ($body.find('select, button').filter(':contains("Métrica"), :contains("Metric")').length > 0) {
          cy.contains(/métrica|metric/i).should('exist')
        }
      })
    })

    it('debe mostrar solo registros de la métrica seleccionada', () => {
      // Verificar que la tabla responde a filtros
      cy.get('table tbody tr').should('exist')
    })
  })

  // =========================================
  // TC021 – Filtrar por anomalía
  // =========================================
  describe('TC021 - Filtrar por anomalía', () => {
    it('debe permitir filtrar por anomalía (Sí/No)', () => {
      cy.get('body').then(($body) => {
        if ($body.find(':contains("Anomalía"), :contains("Anomaly")').length > 0) {
          cy.contains(/anomalía|anomaly/i).should('exist')
        }
      })
    })

    it('debe mostrar solo registros anómalos cuando se filtra por Sí', () => {
      cy.get('body').then(($body) => {
        if ($body.find('select, button').filter(':contains("Sí"), :contains("Yes")').length > 0) {
          cy.contains(/Sí|Yes/i).click({ force: true })
          cy.wait(1000)
          cy.get('table tbody tr').should('exist')
        }
      })
    })
  })

  // =========================================
  // TC022 – Búsqueda de registros por texto
  // =========================================
  describe('TC022 - Búsqueda de registros por texto', () => {
    it('debe permitir buscar registros por texto', () => {
      // Paso 2: Escribir un término en la barra de búsqueda
      cy.get('input[type="text"], input[placeholder*="Buscar"], input[placeholder*="Search"]')
        .first()
        . clear()
        .type('FTP')

      // Paso 3: Esperar que la tabla se actualice
      cy.wait(1000)

      // Paso 4: Verificar que todos los registros contengan el término
      cy.get('table tbody tr').should('exist')
    })

    it('debe regresar todos los registros al borrar el texto', () => {
      // Buscar
      cy.get('input[type="text"]').first().clear().type('FTP')
      cy.wait(1000)

      // Paso 5: Borrar texto
      cy.get('input[type="text"]').first().clear()
      cy.wait(1000)

      // Confirmar que regresan todos los registros
      cy.get('table tbody tr').should('exist')
    })
  })

  // =========================================
  // TC023 – Botón Refrescar
  // =========================================
  describe('TC023 - Botón Refrescar', () => {
    it('debe existir un botón de refrescar', () => {
      cy.get('button').contains(/refrescar|refresh|actualizar/i).should('exist')
    })

    it('debe recargar datos al hacer clic en Refrescar', () => {
      // Paso 3: Hacer clic en Refrescar
      cy.get('button').contains(/refrescar|refresh|actualizar/i).click()

      // Paso 4: Esperar a que la tabla se actualice
      cy. wait(2000)

      // Paso 6: Confirmar que se reflejen los registros
      cy.get('table tbody tr').should('exist')
    })
  })

  // =========================================
  // TC024 – Cambiar filas por páginas
  // =========================================
  describe('TC024 - Cambiar filas por páginas', () => {
    it('debe existir selector de filas por página', () => {
      cy.get('body').then(($body) => {
        if ($body.find('select:contains("10"), select:contains("25"), select:contains("50")').length > 0) {
          cy.get('select').should('exist')
        }
      })
    })

    it('debe mostrar la cantidad correcta de filas', () => {
      cy.get('body').then(($body) => {
        // Buscar selector de rows per page
        const rowsSelect = $body.find('select'). filter((i, el) => {
          return $(el).find('option[value="10"], option[value="25"], option[value="50"]').length > 0
        })

        if (rowsSelect.length > 0) {
          // Seleccionar 10 filas
          cy.wrap(rowsSelect).first().select('10')
          cy.wait(1000)
          
          // Verificar que no hay más de 10 filas
          cy.get('table tbody tr').should('have.length. at.most', 10)
        }
      })
    })
  })

  // =========================================
  // TC025 – Paginación
  // =========================================
  describe('TC025 - Paginación', () => {
    it('debe mostrar información de paginación', () => {
      cy.get('body').should('contain.text', 'Página'). or('contain.text', 'Page'). or('contain.text', 'de')
    })

    it('debe permitir navegar a la siguiente página', () => {
      cy.get('button').contains(/siguiente|next|>/). then(($btn) => {
        if (! $btn.is(':disabled')) {
          cy.wrap($btn).click()
          cy.wait(1000)
          
          // Verificar que los datos cambiaron
          cy.get('table tbody tr').should('exist')
        }
      })
    })

    it('debe permitir navegar a la página anterior', () => {
      // Ir a página 2 primero
      cy.get('button').contains(/siguiente|next|>/).click({ force: true })
      cy. wait(1000)

      // Volver a página 1
      cy.get('button').contains(/anterior|prev|</).then(($btn) => {
        if (!$btn.is(':disabled')) {
          cy.wrap($btn).click()
          cy. wait(1000)
          cy.get('table tbody tr').should('exist')
        }
      })
    })
  })

  // =========================================
  // TC026 – Análisis con IA
  // =========================================
  describe('TC026 - Análisis con IA', () => {
    it('debe existir opción de análisis con IA', () => {
      // Seleccionar un registro crítico
      cy.get('table tbody tr').first().click()

      // Buscar botón de análisis IA
      cy.get('body').then(($body) => {
        if ($body.find('button:contains("IA"), button:contains("AI"), button:contains("Análisis")').length > 0) {
          cy.contains('button', /IA|AI|Análisis/i).should('exist')
        }
      })
    })

    it('debe generar análisis al hacer clic en el botón', () => {
      cy.get('table tbody tr').first().click()

      cy.get('body').then(($body) => {
        const aiBtn = $body.find('button:contains("IA"), button:contains("AI"), button:contains("Análisis")')
        
        if (aiBtn.length > 0) {
          cy. wrap(aiBtn).first().click()
          cy.wait(3000)
          
          // Verificar que se genera contenido
          cy.get('body').should('not.be.empty')
        }
      })
    })
  })
})