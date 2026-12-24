import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { createToggleRenderer } from '@shelamkoff/rector-renderer-toggle'

test('a reader can close an initially expanded rich disclosure without rewriting its settings', t => {
  const { window } = new JSDOM('<main></main>', { url: 'https://reader.test/', pretendToBeVisual: true })
  const { document } = window
  const renderer = createToggleRenderer('reader', {})
  const data = { title: '<i>Intro</i>', content: '<b>Body</b>', open: true }
  const parse = html => {
    const template = document.createElement('template')
    template.innerHTML = html
    return template.content
  }
  const output = renderer.render({ type: renderer.type, id: 'one', data }, parse, { ownerDocument: document })
  t.after(() => { renderer.destroy?.(output); window.close() })
  document.querySelector('main').append(output)
  const summary = output.querySelector('summary')
  assert.equal(summary.querySelector('i').textContent, 'Intro')
  assert.equal(summary.hasAttribute('aria-label'), false)
  assert.equal(output.open, true)
  summary.click()
  assert.equal(output.open, false)
  assert.equal(data.open, true)
  summary.click()
  assert.equal(output.open, true)
  assert.equal(output.querySelector('b').textContent, 'Body')
})
