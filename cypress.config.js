const { defineConfig } = require('cypress')

module.exports = defineConfig({
  e2e: {
    baseUrl: 'https://aion-dev.vercel.app',
    
    pageLoadTimeout: 120000,      // 2 minutos
    defaultCommandTimeout: 20000,  // 20 segundos
    requestTimeout: 30000,         // 30 segundos
    
    // Si hay problemas de SSL/HTTPS
    chromeWebSecurity: false,
  },
})