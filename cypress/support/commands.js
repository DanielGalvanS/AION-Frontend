// ===========================================
// Comando personalizado para Login
// ===========================================
Cypress. Commands.add('login', (email, password) => {
  cy.visit('/login')
  cy.get('#email').clear().type(email)
  cy.get('#password').clear().type(password)
  cy.get('button[type="submit"]').click()
  
  // Esperar redirección (ya no está en /login)
  cy.url(). should('not.include', '/login', { timeout: 10000 })
})

// ===========================================
// Comando para Login usando fixtures
// ===========================================
Cypress.Commands.add('loginWithFixture', (userType = 'validUser') => {
  cy. fixture('users').then((users) => {
    const user = users[userType]
    cy.login(user.email, user.password)
  })
})

// ===========================================
// Comando para verificar que estamos en Home/Panel
// ===========================================
Cypress.Commands.add('verifyOnHome', () => {
  cy. url().should('eq', Cypress.config().baseUrl + '/')
  cy.contains('h1', 'Panel'). should('be.visible')
})

// ===========================================
// Comando para limpiar sesión
// ===========================================
Cypress.Commands.add('clearSession', () => {
  cy.clearLocalStorage()
  cy.clearCookies()
})