import { PATHS } from '@/constants/paths'
import { BASE_URL } from '@/constants/siteMetadata'

describe('llms.txt', () => {
  it('is served as plain text and lists the product pages', () => {
    cy.request('/llms.txt').then((response) => {
      expect(response.status).to.eq(200)
      expect(response.headers['content-type']).to.include('text/plain')
      expect(response.body).to.match(/^# Filecoin\n/)

      for (const key of [
        'PRODUCTS_WARM_STORAGE',
        'PRODUCTS_ARCHIVAL_STORAGE',
        'PRODUCTS_IPFS',
        'PRODUCTS_AGENTS',
        'PRODUCTS_DRIVE',
        'STORE_DATA',
        'PRICING',
      ] as const) {
        expect(response.body).to.include(`(${BASE_URL}${PATHS[key].path})`)
      }
    })
  })
})
