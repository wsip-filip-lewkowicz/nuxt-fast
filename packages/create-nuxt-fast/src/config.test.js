import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { normalizeOptions } from './config.js'

describe('normalizeOptions', () => {
  it('creates a package-safe slug from the app name', () => {
    const options = normalizeOptions({
      appName: 'My Paid App!',
    })

    assert.equal(options.projectSlug, 'my-paid-app')
    assert.equal(options.packageName, 'my-paid-app')
  })

  it('rejects unsupported payment models', () => {
    assert.throws(() => normalizeOptions({ paymentModel: 'donation' }), /Unsupported payment model/)
  })

  it('rejects unsupported billing providers', () => {
    assert.throws(() => normalizeOptions({ billingProvider: 'lemonsqueezy' }), /Unsupported billing provider/)
  })
})
