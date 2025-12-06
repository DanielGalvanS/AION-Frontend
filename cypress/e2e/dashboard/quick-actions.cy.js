/// <reference types="cypress" />

describe('Módulo de Acciones Rápidas', () => {

  beforeEach(() => {
    cy.loginWithFixture('validUser')
    cy. url().should('eq', Cypress.config().baseUrl + '/')
  })

  // =========================================
  // TC007 – Acciones rápidas del panel
  // =========================================
  describe('TC007 - Acciones rápidas del panel', () => {
    it('debe mostrar la sección de Acciones rápidas', () => {
      cy.contains('Acciones rapidas').should('be.visible')
    })

    it('debe mostrar todos los botones de acciones rápidas', () => {
      cy.contains('button', 'Crear Tarea').should('be.visible')
      cy.contains('button', 'Reportar Bug').should('be.visible')
      cy.contains('button', 'Crear historia').should('be.visible')
      cy.contains('button', 'Ver todas las tareas').should('be. visible')
    })

    it('debe abrir modal al hacer clic en Crear Tarea', () => {
      cy.contains('button', 'Crear Tarea'). click()
      cy.get('[role="dialog"]', { timeout: 5000 }). should('be.visible')
      cy.contains('Create New Task').should('be.visible')
    })

    it('debe abrir modal al hacer clic en Reportar Bug', () => {
      cy.contains('button', 'Reportar Bug').click()
      cy.get('[role="dialog"]', { timeout: 5000 }).should('be.visible')
      cy.contains('Report Bug').should('be.visible')
    })

    it('debe abrir modal al hacer clic en Crear historia', () => {
      cy.contains('button', 'Crear historia').click()
      cy.get('[role="dialog"]', { timeout: 5000 }).should('be.visible')
      cy.contains('Create Story').should('be.visible')
    })

    it('debe redirigir a my-tasks al hacer clic en Ver todas las tareas', () => {
      cy.contains('button', 'Ver todas las tareas').click()
      cy.url().should('include', '/my-tasks')
    })

    it('ninguna acción rápida debe generar error', () => {
      const acciones = ['Crear Tarea', 'Reportar Bug', 'Crear historia']

      acciones.forEach((accion) => {
        cy.contains('button', accion).click()
        cy.get('[role="dialog"]', { timeout: 5000 }).should('be.visible')
        
        // Cerrar modal
        cy.contains('button', 'Cancel').click()
        cy.get('[role="dialog"]'). should('not.exist')
      })
    })
  })

  // =========================================
  // TC008 – Crear Tarea (AION Task)
  // =========================================
  describe('TC008 - Crear Tarea', () => {
    beforeEach(() => {
      cy.contains('button', 'Crear Tarea').click()
      cy.get('[role="dialog"]', { timeout: 5000 }). should('be.visible')
    })

    it('debe mostrar el formulario con tab AION Task activo por defecto', () => {
      // Verificar que el tab AION está activo
      cy.contains('button', 'AION Task'). should('have.attr', 'data-state', 'active')
      
      // Verificar campos del formulario AION
      cy.get('#aion-title').should('be.visible')
      cy.get('#aion-description').should('be.visible')
      cy.get('#aion-priority').should('be.visible')
      cy.get('#aion-status').should('be.visible')
    })

    it('debe crear una tarea AION exitosamente', () => {
      const tarea = {
        titulo: 'Tarea de prueba E2E - ' + Date.now(),
        descripcion: 'Esta es una descripción de prueba creada por Cypress'
      }

      // Llenar título
      cy.get('#aion-title').clear().type(tarea.titulo)

      // Llenar descripción
      cy.get('#aion-description').clear().type(tarea.descripcion)

      // Seleccionar prioridad (High)
      cy.get('#aion-priority').click()
      cy.get('[role="listbox"]').contains('High').click()

      // Seleccionar estatus (In Progress)
      cy.get('#aion-status'). click()
      cy.get('[role="listbox"]').contains('In Progress').click()

      // Hacer clic en "Create Task"
      cy.contains('button', 'Create Task').click()

      // Modal se cierra (éxito) o muestra error
      // Aumentar timeout por si la API tarda
      cy.get('[role="dialog"]', { timeout: 15000 }).should('not.exist')
    })

    it('no debe permitir crear tarea sin título', () => {
      // Dejar título vacío, llenar otros campos
      cy.get('#aion-description').type('Descripción sin título')

      // El botón debe estar deshabilitado
      cy.contains('button', 'Create Task'). should('be.disabled')
    })

    it('debe poder cancelar la creación', () => {
      cy.get('#aion-title'). type('Tarea que será cancelada')
      cy.contains('button', 'Cancel').click()

      // Modal se cierra
      cy.get('[role="dialog"]').should('not.exist')
    })

    it('no debe generar error al llenar datos válidos', () => {
      cy.get('#aion-title'). type('Tarea válida E2E')
      cy.get('#aion-description').type('Descripción válida')

      // El botón debe estar habilitado
      cy.contains('button', 'Create Task').should('not.be.disabled')
    })
  })

  // =========================================
  // TC009 – Reportar Bug (Jira Issue)
  // =========================================
  describe('TC009 - Reportar Bug', () => {
    beforeEach(() => {
      cy.contains('button', 'Reportar Bug').click()
      cy.get('[role="dialog"]', { timeout: 5000 }).should('be.visible')
    })

    it('debe mostrar el modal con título Report Bug', () => {
      cy.contains('Report Bug').should('be.visible')
    })

    it('debe mostrar los tabs AION Task y Jira Issue', () => {
      cy.contains('button', 'AION Task').should('be. visible')
      cy.contains('button', 'Jira Issue').should('be.visible')
    })

    it('debe poder crear bug como AION Task', () => {
      const bug = {
        titulo: 'Bug de prueba E2E - ' + Date.now(),
        descripcion: 'Bug encontrado durante pruebas automatizadas'
      }

      // Asegurar que estamos en tab AION
      cy.contains('button', 'AION Task').click()

      // Llenar formulario
      cy.get('#aion-title').clear().type(bug.titulo)
      cy. get('#aion-description').clear().type(bug.descripcion)

      // Seleccionar prioridad alta
      cy.get('#aion-priority').click()
      cy.get('[role="listbox"]').contains('High').click()

      // Crear
      cy.contains('button', 'Create Task').click()

      // Modal se cierra
      cy.get('[role="dialog"]', { timeout: 15000 }).should('not.exist')
    })

    it('debe poder cambiar al tab Jira Issue si hay sitio conectado', () => {
      cy.contains('button', 'Jira Issue').then(($btn) => {
        if (! $btn.is(':disabled')) {
          cy. wrap($btn).click()
          
          // Verificar campos de Jira
          cy.get('#jira-summary').should('be.visible')
          cy.get('#jira-description').should('be.visible')
        } else {
          // Tab deshabilitado porque no hay Jira conectado
          cy.log('Jira no está conectado - tab deshabilitado')
        }
      })
    })

    it('no debe generar error con datos válidos', () => {
      cy.get('#aion-title'). type('Bug válido E2E')
      
      // El botón debe estar habilitado
      cy.contains('button', 'Create Task').should('not.be.disabled')
    })
  })

  // =========================================
  // TC010 – Crear Historia (Jira Story)
  // =========================================
  describe('TC010 - Crear Historia', () => {
    beforeEach(() => {
      cy.contains('button', 'Crear historia').click()
      cy.get('[role="dialog"]', { timeout: 5000 }).should('be.visible')
    })

    it('debe mostrar el modal con título Create Story', () => {
      cy.contains('Create Story').should('be.visible')
    })

    it('debe poder crear historia como AION Task', () => {
      const historia = {
        titulo: 'Historia de usuario E2E - ' + Date.now(),
        descripcion: 'Como usuario quiero poder ejecutar pruebas automatizadas'
      }

      // Asegurar que estamos en tab AION
      cy.contains('button', 'AION Task').click()

      // Llenar formulario
      cy.get('#aion-title').clear(). type(historia.titulo)
      cy.get('#aion-description').clear().type(historia.descripcion)

      // Seleccionar prioridad
      cy.get('#aion-priority').click()
      cy. get('[role="listbox"]'). contains('Medium').click()

      // Seleccionar estatus
      cy. get('#aion-status').click()
      cy.get('[role="listbox"]').contains('Pending').click()

      // Crear
      cy.contains('button', 'Create Task').click()

      // Modal se cierra
      cy.get('[role="dialog"]', { timeout: 15000 }).should('not.exist')
    })

    it('debe tener Issue Type como Story en tab Jira si conectado', () => {
      cy.contains('button', 'Jira Issue').then(($btn) => {
        if (!$btn.is(':disabled')) {
          cy.wrap($btn).click()
          
          // Verificar que el tipo de issue es Story
          cy.get('#jira-type').should('contain. text', 'Story')
        }
      })
    })

    it('no debe generar error con datos válidos', () => {
      cy. get('#aion-title').type('Historia válida E2E')
      
      // El botón debe estar habilitado
      cy.contains('button', 'Create Task').should('not.be. disabled')
    })
  })

  // =========================================
  // TC011 – Ver todas las tareas
  // =========================================
  describe('TC011 - Ver todas las tareas', () => {
    it('debe redirigir a la sección de mis tareas', () => {
      // Paso 1: Acceder al Panel (ya estamos)
      cy.contains('h1', 'Panel'). should('be.visible')

      // Paso 2: Ubicar la sección de Acciones rápidas
      cy.contains('Acciones rapidas').should('be.visible')

      // Paso 3: Hacer clic en "Ver todas las tareas"
      cy.contains('button', 'Ver todas las tareas').click()

      // Resultado esperado: El usuario llega a la sección de mis tareas
      cy.url().should('include', '/my-tasks')

      // Criterio: Se deben demostrar todas las tareas asignadas
      cy.get('table, [data-testid="tasks-list"], .task-item').should('exist')
    })

    it('ninguna acción debe generar error', () => {
      cy.contains('button', 'Ver todas las tareas').click()
      cy.url().should('include', '/my-tasks')
      
      // No debe haber errores visibles
      cy.get('. bg-red-50, .text-red-500, .error'). should('not.exist')
    })
  })

  // =========================================
  // TC012 – Crear Tarea (desde acciones rápidas)
  // =========================================
  describe('TC012 - Crear Tarea', () => {
    it('debe crear una tarea exitosamente desde acciones rápidas', () => {
      const tarea = {
        titulo: 'Tarea E2E TC012 - ' + Date.now(),
        descripcion: 'Tarea creada desde prueba automatizada TC012'
      }

      // Paso 1-2: Acceder al Panel y ubicar Acciones rápidas
      cy.contains('Acciones rapidas').should('be.visible')

      // Paso 3: Hacer clic en "Crear Tarea"
      cy.contains('button', 'Crear Tarea').click()

      // Paso 4: Verificar que el sistema muestra el formulario
      cy.get('[role="dialog"]', { timeout: 5000 }). should('be.visible')

      // Paso 5: Insertar el título de la tarea
      cy.get('#aion-title'). clear().type(tarea.titulo)

      // Paso 6: Insertar una descripción de la tarea
      cy.get('#aion-description').clear(). type(tarea.descripcion)

      // Paso 7: Seleccionar la prioridad de la tarea
      cy.get('#aion-priority').click()
      cy.get('[role="listbox"]').contains('High').click()

      // Paso 8: Seleccionar el estatus de la tarea
      cy.get('#aion-status').click()
      cy.get('[role="listbox"]').contains('Pending').click()

      // Paso 9: Hacer click en el botón de "Crear Tarea"
      cy.contains('button', 'Create Task').click()

      // Resultado esperado: Se crea una tarea (modal se cierra)
      cy.get('[role="dialog"]', { timeout: 15000 }).should('not.exist')

      // Criterio: La tarea se debe demostrar en la sección de tareas
      cy.contains('button', 'Ver todas las tareas').click()
      cy.url().should('include', '/my-tasks')
      
      // Verificar que la tarea existe (puede tomar tiempo en cargar)
      cy.contains(tarea.titulo, { timeout: 10000 }).should('exist')
    })

    it('ninguna acción debe generar error durante la creación', () => {
      cy.contains('button', 'Crear Tarea').click()
      cy.get('[role="dialog"]'). should('be.visible')

      // Llenar formulario
      cy.get('#aion-title').type('Tarea sin errores')
      cy.get('#aion-description').type('Descripción de prueba')

      // No debe haber errores
      cy.get('[role="dialog"]').within(() => {
        cy.get('.text-red-500, .text-destructive').should('not.exist')
      })

      // Cerrar sin crear
      cy.contains('button', 'Cancel').click()
    })
  })
})