/// <reference types="cypress" />

describe('Módulo de Chatbot', () => {

  beforeEach(() => {
    cy.loginWithFixture('validUser')
    cy.url().should('eq', Cypress.config().baseUrl + '/')
  })

  // =========================================
  // TC052 – Abrir el chatbot
  // =========================================
  describe('TC052 - Abrir el chatbot', () => {
    it('debe mostrar el widget del chatbot', () => {
      // Verificar que existe el widget del chat
      cy.get('. chat-widget').should('exist')
    })

    it('debe mostrar el botón/header del chatbot con título "Asistente"', () => {
      // Verificar el header del chat
      cy.get('.chat-header').should('exist')
      cy.get('.chat-title').should('contain. text', 'Asistente')
    })

    it('debe estar cerrado inicialmente', () => {
      // El widget debe tener clase "closed" inicialmente
      cy.get('.chat-widget').should('have.class', 'closed')
    })

    it('debe abrir el panel del chatbot al hacer clic en el header', () => {
      // Paso 2: Hacer clic en el ícono/header del chatbot
      cy.get('. chat-header').click()

      // Paso 3: Validar que se abra el panel
      cy.get('.chat-widget').should('have.class', 'open')
      
      // Verificar que el body del chat está visible
      cy. get('#chat-body').should('be. visible')
    })

    it('debe mostrar mensaje de bienvenida al abrir', () => {
      // Abrir chatbot
      cy.get('.chat-header').click()
      cy.get('.chat-widget').should('have.class', 'open')

      // Paso 3: Validar mensaje de bienvenida
      cy.get('. chat-messages')
        .should('contain.text', 'Hola')
        .and('contain.text', '¿En qué puedo ayudarte?')
    })

    it('debe mostrar el mensaje de bienvenida como mensaje recibido', () => {
      cy.get('.chat-header').click()

      // Verificar que el mensaje de bienvenida tiene clase "received"
      cy. get('.message-bubble.received')
        .should('exist')
        .and('contain. text', 'Hola')
    })

    it('debe mostrar el campo de entrada y botón enviar', () => {
      cy.get('.chat-header').click()

      // Verificar formulario de entrada
      cy.get('.chat-input-form'). should('be.visible')
      cy.get('.chat-input-form input[type="text"]')
        .should('be.visible')
        .and('have. attr', 'placeholder', 'Escribe tu mensaje...')
      
      cy.get('.chat-input-form button[type="submit"]')
        .should('be.visible')
        .and('contain.text', 'Enviar')
    })

    it('debe enfocar el input automáticamente al abrir', () => {
      cy.get('.chat-header').click()
      
      // Esperar el timeout del focus (180ms en el código)
      cy.wait(200)

      // Verificar que el input tiene el foco
      cy.get('. chat-input-form input[type="text"]'). should('be.focused')
    })

    it('no debe bloquear elementos de la UI al abrir', () => {
      cy.get('.chat-header').click()

      // Criterio: No se bloquean elementos de la UI
      cy.contains('h1', 'Panel'). should('be.visible')
    })

    it('debe poder cerrar el chatbot al hacer clic nuevamente', () => {
      // Abrir
      cy.get('.chat-header').click()
      cy.get('.chat-widget').should('have.class', 'open')

      // Cerrar
      cy.get('.chat-header').click()
      cy.get('.chat-widget').should('have.class', 'closed')
    })

    it('el chevron debe cambiar de dirección al abrir/cerrar', () => {
      // Cerrado: chevron down
      cy.get('.chevron'). should('have.class', 'down')

      // Abrir
      cy.get('.chat-header').click()
      
      // Abierto: chevron up
      cy.get('.chevron').should('have.class', 'up')

      // Cerrar
      cy.get('.chat-header').click()
      
      // Cerrado: chevron down
      cy.get('.chevron').should('have.class', 'down')
    })

    it('debe tener atributos de accesibilidad correctos', () => {
      // Verificar aria-label
      cy.get('. chat-widget').should('have.attr', 'aria-label', 'Chat widget')
      
      // Cerrado
      cy.get('.chat-widget').should('have.attr', 'aria-expanded', 'false')
      cy.get('.chat-header').should('have.attr', 'aria-expanded', 'false')
      cy.get('#chat-body').should('have. attr', 'aria-hidden', 'true')

      // Abrir
      cy.get('.chat-header').click()

      // Abierto
      cy.get('. chat-widget').should('have. attr', 'aria-expanded', 'true')
      cy.get('.chat-header').should('have.attr', 'aria-expanded', 'true')
      cy.get('#chat-body').should('have.attr', 'aria-hidden', 'false')
    })
  })

  // =========================================
  // TC053 – Enviar mensaje a chatbot
  // =========================================
  describe('TC053 - Enviar mensaje a chatbot', () => {
    beforeEach(() => {
      // Paso 1: Abrir el chatbot
      cy.get('.chat-header').click()
      cy.get('.chat-widget').should('have.class', 'open')
      cy.wait(200) // Esperar focus
    })

    it('debe permitir escribir un mensaje en el input', () => {
      const mensaje = '¿Cuántas anomalías hay? '

      // Paso 2: Escribir un mensaje
      cy.get('.chat-input-form input[type="text"]')
        .clear()
        .type(mensaje)

      // Verificar que el texto se escribió
      cy.get('.chat-input-form input[type="text"]')
        .should('have.value', mensaje)
    })

    it('el botón Enviar debe estar deshabilitado si el input está vacío', () => {
      // Con input vacío, botón deshabilitado
      cy.get('.chat-input-form input[type="text"]'). clear()
      cy.get('.chat-input-form button[type="submit"]'). should('be.disabled')
    })

    it('el botón Enviar debe habilitarse al escribir texto', () => {
      cy.get('.chat-input-form input[type="text"]'). type('Hola')
      cy.get('.chat-input-form button[type="submit"]'). should('not.be.disabled')
    })

    it('debe enviar mensaje al presionar Enter', () => {
      const mensaje = '¿Cuántas anomalías hay?'

      // Paso 2: Escribir un mensaje
      cy.get('.chat-input-form input[type="text"]')
        .clear()
        . type(mensaje)

      // Paso 3: Presionar Enter (submit del form)
      cy.get('.chat-input-form input[type="text"]').type('{enter}')

      // Verificar que el mensaje del usuario aparece en el chat
      cy.get('.message-bubble.sent')
        .should('exist')
        .and('contain. text', mensaje)

      // El input debe limpiarse después de enviar
      cy.get('. chat-input-form input[type="text"]').should('have.value', '')
    })

    it('debe enviar mensaje al hacer clic en botón Enviar', () => {
      const mensaje = '¿Cuántos bugs hay abiertos?'

      // Escribir mensaje
      cy.get('.chat-input-form input[type="text"]')
        .clear()
        .type(mensaje)

      // Paso 3: Clic en el botón de enviar
      cy.get('. chat-input-form button[type="submit"]').click()

      // Verificar que el mensaje aparece
      cy.get('.message-bubble.sent'). should('contain.text', mensaje)
    })

    it('debe mostrar estado de carga mientras espera respuesta', () => {
      const mensaje = 'Hola'

      cy.get('.chat-input-form input[type="text"]'). type(mensaje)
      cy. get('.chat-input-form button[type="submit"]').click()

      // El botón debe mostrar "..." durante la carga
      cy.get('.chat-input-form button[type="submit"]'). should('contain.text', '.. .')
      
      // El input debe estar deshabilitado durante la carga
      cy.get('.chat-input-form input[type="text"]').should('be.disabled')
    })

    it('debe recibir respuesta del chatbot', () => {
      const mensaje = '¿Cuántas anomalías hay?'

      // Enviar mensaje
      cy.get('. chat-input-form input[type="text"]'). type(mensaje)
      cy. get('.chat-input-form button[type="submit"]').click()

      // Paso 4: Esperar la respuesta del asistente (timeout generoso)
      cy.get('.message-bubble.received', { timeout: 10000 })
        .should('have.length. at.least', 2) // Al menos 2: bienvenida + respuesta

      // Paso 5: Validar que hay respuesta del asistente
      cy.get('. message-bubble.received'). last(). should('not.be.empty')
    })

    it('debe mostrar mensaje de error si falla la petición', () => {
      // Interceptar la petición para simular error
      cy.intercept('POST', '**/chat**', {
        statusCode: 500,
        body: { error: 'Server error' }
      }).as('chatError')

      const mensaje = 'Prueba de error'

      cy.get('.chat-input-form input[type="text"]').type(mensaje)
      cy.get('.chat-input-form button[type="submit"]').click()

      // Esperar y verificar mensaje de error
      cy.get('.message-bubble.received', { timeout: 10000 })
        .last()
        .should('contain. text', 'Lo siento, ocurrió un error')
    })

    it('el input y botón deben rehabilitarse después de recibir respuesta', () => {
      const mensaje = 'Hola'

      cy.get('.chat-input-form input[type="text"]').type(mensaje)
      cy.get('.chat-input-form button[type="submit"]').click()

      // Esperar respuesta
      cy.get('.message-bubble.received', { timeout: 10000 })
        .should('have.length. at.least', 2)

      // Verificar que el input está habilitado de nuevo
      cy.get('.chat-input-form input[type="text"]').should('not.be.disabled')
      
      // El botón vuelve a mostrar "Enviar"
      cy.get('.chat-input-form button[type="submit"]').should('contain.text', 'Enviar')
    })

    it('debe poder enviar múltiples mensajes consecutivos', () => {
      const mensajes = ['Hola', '¿Cómo estás?', '¿Qué puedes hacer?']

      mensajes.forEach((mensaje, index) => {
        cy.get('.chat-input-form input[type="text"]')
          .clear()
          . type(mensaje)
        
        cy.get('.chat-input-form button[type="submit"]'). click()

        // Esperar respuesta antes de enviar el siguiente
        cy.get('.message-bubble.sent', { timeout: 10000 })
          .should('have.length', index + 1)

        // Esperar que se habilite el input de nuevo
        cy.get('.chat-input-form input[type="text"]', { timeout: 10000 })
          .should('not.be.disabled')
      })

      // Verificar que todos los mensajes enviados están en el chat
      cy.get('.message-bubble.sent').should('have.length', 3)
    })

    it('no debe enviar mensajes vacíos', () => {
      // Intentar enviar con espacios
      cy.get('.chat-input-form input[type="text"]').type('   ')
      
      // El botón debe seguir deshabilitado (trim() en el código)
      cy.get('.chat-input-form button[type="submit"]').should('be.disabled')
    })

    it('debe hacer scroll automático al recibir mensajes nuevos', () => {
      // Enviar varios mensajes para generar scroll
      for (let i = 0; i < 3; i++) {
        cy. get('.chat-input-form input[type="text"]').type(`Mensaje ${i + 1}`)
        cy. get('.chat-input-form button[type="submit"]').click()
        
        // Esperar respuesta
        cy.get('.chat-input-form input[type="text"]', { timeout: 10000 })
          .should('not.be.disabled')
      }

      // El último mensaje debe ser visible (scroll automático)
      cy. get('.message-bubble'). last(). should('be.visible')
    })

    it('la respuesta debe ser contextual', () => {
      const mensaje = 'Hola'

      cy.get('.chat-input-form input[type="text"]').type(mensaje)
      cy.get('.chat-input-form button[type="submit"]'). click()

      // Esperar respuesta
      cy.get('. message-bubble.received', { timeout: 10000 })
        .should('have.length.at.least', 2)

      // La respuesta no debe estar vacía
      cy. get('.message-bubble.received'). last().invoke('text'). should('not.be.empty')
    })

    it('tiempo de respuesta debe ser aceptable (< 10s)', () => {
      const mensaje = '¿Cuántas tareas tengo pendientes?'
      const startTime = Date.now()

      cy.get('.chat-input-form input[type="text"]'). type(mensaje)
      cy. get('.chat-input-form button[type="submit"]').click()

      // Esperar respuesta con timeout
      cy.get('.message-bubble.received', { timeout: 10000 })
        .should('have.length. at.least', 2)
        .then(() => {
          const endTime = Date.now()
          const responseTime = endTime - startTime

          cy.log(`Tiempo de respuesta: ${responseTime}ms`)
          expect(responseTime).to.be. lessThan(10000)
        })
    })
  })

  // =========================================
  // Tests adicionales del Chatbot
  // =========================================
  describe('Funcionalidad adicional del Chatbot', () => {
    it('debe mantener el historial de mensajes al cerrar y abrir', () => {
      // Abrir y enviar mensaje
      cy.get('. chat-header').click()
      cy.get('.chat-input-form input[type="text"]').type('Mensaje de prueba')
      cy.get('.chat-input-form button[type="submit"]').click()

      // Esperar respuesta
      cy.get('.message-bubble.sent', { timeout: 10000 }). should('exist')

      // Cerrar
      cy.get('.chat-header').click()
      cy.get('.chat-widget').should('have.class', 'closed')

      // Abrir de nuevo
      cy.get('.chat-header').click()
      cy.get('.chat-widget').should('have.class', 'open')

      // El mensaje debe seguir ahí
      cy.get('.message-bubble. sent').should('contain.text', 'Mensaje de prueba')
    })

    it('debe funcionar desde diferentes páginas', () => {
      // Verificar en home
      cy.get('.chat-widget').should('exist')

      // Ir a otra página
      cy.visit('/my-tasks')
      cy.wait(1000)

      // Verificar que el chatbot sigue disponible
      cy.get('.chat-widget').should('exist')
      
      // Debe poder abrirse
      cy.get('.chat-header').click()
      cy.get('.chat-widget').should('have.class', 'open')
    })

    it('debe mostrar los mensajes del usuario con estilo "sent"', () => {
      cy.get('.chat-header').click()
      cy.get('.chat-input-form input[type="text"]').type('Mi mensaje')
      cy.get('. chat-input-form button[type="submit"]').click()

      cy.get('.message-bubble.sent')
        .should('exist')
        .and('contain.text', 'Mi mensaje')
    })

    it('debe mostrar los mensajes del asistente con estilo "received"', () => {
      cy. get('.chat-header').click()

      // El mensaje de bienvenida debe ser "received"
      cy.get('.message-bubble.received')
        . should('exist')
        .and('contain.text', 'Hola')
    })
  })
})