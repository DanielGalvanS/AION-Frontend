/// <reference types="cypress" />

describe('Módulo de Login', () => {
  
  beforeEach(() => {
    cy.visit('/login')
  })

  // =========================================
  // TC001 – Login exitoso
  // =========================================
  describe('TC001 - Login con credenciales válidas', () => {
    it('debe permitir el acceso con credenciales válidas y redirigir a la página principal', () => {
      cy.fixture('users').then((users) => {
        const { email, password } = users. validUser

        // Ingresar correo válido
        cy.get('#email')
          .should('be.visible')
          . clear()
          .type(email)

        // Ingresar contraseña válida
        cy.get('#password')
          .should('be. visible')
          .clear()
          .type(password)

        // Hacer clic en "Entrar"
        cy.get('button[type="submit"]'). click()

        // Resultado esperado: Redirige a "/" (página principal)
        cy.url().should('eq', Cypress.config().baseUrl + '/')

        // No se muestran mensajes de error
        cy.get('.bg-red-50').should('not.exist')

        // Verifica que estamos en el Panel (header con "Panel")
        cy.contains('h1', 'Panel').should('be.visible')
      })
    })
  })

  // =========================================
  // TC002 – Login con credenciales inválidas
  // =========================================
  describe('TC002 - Login con credenciales inválidas', () => {
    it('debe mostrar mensaje de error con credenciales incorrectas', () => {
      cy.fixture('users').then((users) => {
        const { email, password } = users.invalidUser

        cy.get('#email'). clear().type(email)
        cy.get('#password').clear().type(password)
        cy.get('button[type="submit"]').click()

        // Mensaje de error visible
        cy.get('.bg-red-50')
          .should('be.visible')
          .and('contain. text', 'Error')

        // Sigue en /login
        cy.url().should('include', '/login')
      })
    })
  })

  // =========================================
  // TC003 – Login con campos vacíos
  // =========================================
  describe('TC003 - Login con campos vacíos', () => {
    it('no debe enviar el formulario con campos vacíos', () => {
      cy.get('#email').should('have.attr', 'required')
      cy.get('#password').should('have.attr', 'required')

      cy.get('button[type="submit"]').click()
      cy.url().should('include', '/login')
      cy.get('.bg-red-50').should('not.exist')
    })

    it('debe validar email vacío', () => {
      cy.get('#password').type('cualquierPassword')
      cy.get('button[type="submit"]').click()

      cy.get('#email').then(($input) => {
        expect($input[0].validationMessage).to.not.be.empty
      })
      cy.url().should('include', '/login')
    })

    it('debe validar contraseña vacía', () => {
      cy.get('#email').type('a01285354@tec.mx')
      cy. get('button[type="submit"]').click()

      cy.get('#password').then(($input) => {
        expect($input[0]. validationMessage).to.not. be.empty
      })
      cy.url().should('include', '/login')
    })
  })
})