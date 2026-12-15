import { defineConfig } from 'vite'

export default defineConfig({
  base: '/portfolio/',
  build: {
    chunkSizeWarningLimit: 600,
    rolldownOptions: {
      input: {
        home: 'index.html',
        citycraft: 'citycraft/index.html',
        bentominder: 'bentominder/index.html',
        ember: 'ember/index.html',
        cocktailCabinet: 'cocktail-cabinet/index.html',
      },
    },
  },
})
