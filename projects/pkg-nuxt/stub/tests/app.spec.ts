import { mountSuspended } from '@nuxt/test-utils/runtime'
import { describe, expect, it } from 'vitest'

import App from '../app.vue'

describe('app.vue', () => {
  it('mounts the Nuxt welcome shell', async () => {
    const wrapper = await mountSuspended(App, { shallow: true })
    expect(wrapper.html()).toMatch(/welcome-stub|Welcome to Nuxt/i)
  })
})
