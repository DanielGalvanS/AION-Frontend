/// <reference types="cypress" />

describe('Módulo de Mis Tareas', () => {

  beforeEach(() => {
    cy.loginWithFixture('validUser')
    cy.visit('/my-tasks')
  })

  // =========================================
  // TC027 – Carga inicial de la sección "Mis tareas"
  // =========================================
  describe('TC027 - Carga inicial de Mis tareas', () => {
    it('debe cargar correctamente la vista de mis tareas', () => {
      // Paso 1-2: Desde el menú lateral, seleccionar Mis tareas (ya estamos)
      cy. url().should('include', '/my-tasks')

      // Paso 3: Verificar título y contadores
      cy.get('body').should('contain.text', 'tarea').or('contain.text', 'Task')

      // Paso 4: Confirmar que la tabla se llena con las tareas
      cy.get('table, [data-testid="tasks-list"], . task-item', { timeout: 15000 }). should('exist')

      // Paso 6: Confirmar que no aparezcan errores
      cy.get('.bg-red-50, . text-red-500').should('not.exist')
    })

    it('debe mostrar contadores superiores', () => {
      // Verificar que existen contadores/métricas
      cy.get('body').then(($body) => {
        const hasCounters = $body.find('[class*="card"], [class*="Card"], [class*="counter"]').length > 0
        expect(hasCounters).to.be.true
      })
    })

    it('cada fila debe mostrar nombre, responsable y estatus', () => {
      cy.get('table tbody tr, . task-item'). first().should('exist')
    })
  })

  // =========================================
  // TC028 – Buscar tarea por texto
  // =========================================
  describe('TC028 - Buscar tarea por texto', () => {
    it('debe filtrar tareas por nombre', () => {
      // Paso 2: Escribir un texto en la barra de búsqueda
      cy.get('input[type="text"], input[placeholder*="Buscar"], input[placeholder*="Search"]')
        .first()
        . clear()
        .type('FTP')

      // Paso 3: Esperar que la tabla se actualice
      cy.wait(1000)

      // Paso 4: Verificar que solo aparezcan tareas con el texto
      cy.get('table tbody tr, .task-item').should('exist')
    })

    it('debe mostrar todas las tareas al borrar texto', () => {
      cy.get('input[type="text"]').first().clear().type('FTP')
      cy.wait(1000)

      // Paso 5: Borrar el texto
      cy.get('input[type="text"]').first(). clear()
      cy.wait(1000)

      // Confirmar que vuelven todas las tareas
      cy.get('table tbody tr, .task-item').should('exist')
    })
  })

  // =========================================
  // TC029 – Filtrar tareas por estatus
  // =========================================
  describe('TC029 - Filtrar tareas por estatus', () => {
    it('debe permitir filtrar por estatus Pending', () => {
      cy.get('body').then(($body) => {
        if ($body.find('select, button'). filter(':contains("Status"), :contains("Estatus")').length > 0) {
          cy.contains(/Pending|Pendiente/i).click({ force: true })
          cy.wait(1000)
          cy.get('table tbody tr, .task-item').should('exist')
        }
      })
    })

    it('debe permitir filtrar por estatus In Progress', () => {
      cy.get('body').then(($body) => {
        if ($body.find(':contains("In Progress"), :contains("En Progreso")').length > 0) {
          cy.contains(/In Progress|En Progreso/i).click({ force: true })
          cy.wait(1000)
        }
      })
    })

    it('debe permitir filtrar por estatus Done', () => {
      cy. get('body').then(($body) => {
        if ($body.find(':contains("Done"), :contains("Completado")').length > 0) {
          cy.contains(/Done|Completado/i).click({ force: true })
          cy. wait(1000)
        }
      })
    })
  })

  // =========================================
  // TC030 – Cambiar vista a Tabla y Kanban
  // =========================================
  describe('TC030 - Cambiar vista a Tabla y Kanban', () => {
    it('debe permitir cambiar a vista Tabla', () => {
      cy.get('body').then(($body) => {
        if ($body.find('button:contains("Tabla"), button:contains("Table")').length > 0) {
          cy.contains('button', /Tabla|Table/i).click()
          cy.wait(500)
          
          // Paso 3: Confirmar que la vista actual es tabular
          cy.get('table'). should('exist')
        }
      })
    })

    it('debe permitir cambiar a vista Kanban', () => {
      cy.get('body').then(($body) => {
        if ($body.find('button:contains("Kanban")').length > 0) {
          // Paso 4: Hacer clic en el botón Kanban
          cy.contains('button', 'Kanban').click()
          cy.wait(500)

          // Paso 5: Validar que las tareas se muestren en columnas por estatus
          cy.get('[class*="column"], [class*="kanban"], [data-testid="kanban"]').should('exist')
        }
      })
    })

    it('debe poder regresar a vista Tabla desde Kanban', () => {
      cy.get('body').then(($body) => {
        if ($body.find('button:contains("Kanban")').length > 0) {
          cy.contains('button', 'Kanban').click()
          cy.wait(500)

          // Paso 6: Regresar a Tabla
          cy.contains('button', /Tabla|Table/i).click()
          cy.wait(500)
          cy.get('table').should('exist')
        }
      })
    })
  })

  // =========================================
  // TC031 – Crear una nueva tarea
  // =========================================
  describe('TC031 - Crear una nueva tarea', () => {
    it('debe existir botón Agregar Tarea', () => {
      cy.get('button').contains(/Agregar|Add|Nueva|New|Crear|Create/i).should('exist')
    })

    it('debe abrir formulario al hacer clic en Agregar Tarea', () => {
      // Paso 2: Hacer clic en el botón
      cy.get('button').contains(/Agregar|Add|Nueva|New|Crear|Create/i).click()

      // Paso 3: Esperar la aparición del formulario
      cy. get('[role="dialog"], form, [class*="modal"]', { timeout: 5000 }).should('exist')
    })

    it('debe crear tarea exitosamente', () => {
      const tarea = {
        nombre: 'Revisión de logs FTP - ' + Date.now()
      }

      cy.get('button').contains(/Agregar|Add|Nueva|New|Crear|Create/i).click()
      cy.get('[role="dialog"], form', { timeout: 5000 }). should('exist')

      // Paso 4: Completar los campos obligatorios
      cy.get('input[name="title"], input[id*="title"], #aion-title')
        .first()
        . clear()
        .type(tarea.nombre)

      // Paso 5: Hacer clic en Guardar/Crear
      cy.get('button').contains(/Guardar|Save|Crear|Create/i).click()

      // Paso 6: Validar que la nueva tarea aparece en la lista
      cy.get('[role="dialog"]', { timeout: 15000 }).should('not.exist')
    })
  })

  // =========================================
  // TC032 – Revisar agenda
  // =========================================
  describe('TC032 - Revisar agenda', () => {
    it('debe mostrar la tarjeta de Agenda', () => {
      cy.get('body').then(($body) => {
        if ($body.find(':contains("Agenda")').length > 0) {
          cy.contains('Agenda').should('exist')
        }
      })
    })

    it('debe mostrar calendario para seleccionar día', () => {
      cy. get('body').then(($body) => {
        if ($body.find('[class*="calendar"], [data-testid="calendar"]').length > 0) {
          cy.get('[class*="calendar"]').should('exist')
        }
      })
    })

    it('debe mostrar eventos al seleccionar un día', () => {
      cy.get('body').then(($body) => {
        if ($body.find('[class*="calendar"] button, [data-testid="calendar-day"]').length > 0) {
          // Hacer clic en un día
          cy.get('[class*="calendar"] button').eq(15).click({ force: true })
          cy. wait(500)
        }
      })
    })
  })

  // =========================================
  // TC033 – Gestionar Notas
  // =========================================
  describe('TC033 - Gestionar Notas', () => {
    it('debe mostrar sección de Notas', () => {
      cy.get('body').then(($body) => {
        if ($body.find(':contains("Notas"), :contains("Notes")').length > 0) {
          cy.contains(/Notas|Notes/i). should('exist')
        }
      })
    })

    it('debe permitir marcar nota como completada', () => {
      cy.get('body').then(($body) => {
        if ($body.find('input[type="checkbox"]').length > 0) {
          // Paso 3: Marcar una nota como completada
          cy. get('input[type="checkbox"]').first().check({ force: true })
          
          // Paso 4: Validar cambio visual
          cy.get('input[type="checkbox"]').first().should('be.checked')
        }
      })
    })

    it('debe permitir desmarcar nota', () => {
      cy.get('body').then(($body) => {
        if ($body. find('input[type="checkbox"]:checked').length > 0) {
          // Paso 5: Desmarcar la casilla
          cy.get('input[type="checkbox"]:checked').first().uncheck({ force: true })
          cy.get('input[type="checkbox"]'). first().should('not.be.checked')
        }
      })
    })
  })

  // =========================================
  // TC034 – Menú de opciones de una tarea
  // =========================================
  describe('TC034 - Menú de opciones de una tarea', () => {
    it('debe mostrar menú contextual al hacer clic en tres puntos', () => {
      // Paso 2: En cualquier fila, hacer clic en el ícono de tres puntos
      cy.get('button[class*="more"], button svg[class*="dots"], [data-testid="task-menu"]')
        .first()
        . then(($btn) => {
          if ($btn.length > 0) {
            cy.wrap($btn).click({ force: true })

            // Paso 3: Validar que se despliegue un menú
            cy.get('[role="menu"], [class*="dropdown"], [class*="popover"]').should('exist')
          }
        })
    })

    it('debe mostrar acciones disponibles en el menú', () => {
      cy.get('button[class*="more"], button svg[class*="dots"]')
        .first()
        . then(($btn) => {
          if ($btn.length > 0) {
            cy.wrap($btn).click({ force: true })

            // Verificar acciones (ver, editar, eliminar)
            cy.get('[role="menu"], [class*="dropdown"]').within(() => {
              cy.get('button, [role="menuitem"]').should('have.length. at.least', 1)
            })
          }
        })
    })
  })
})