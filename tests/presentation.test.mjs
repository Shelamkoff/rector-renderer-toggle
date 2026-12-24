import assert from 'node:assert/strict'
import test from 'node:test'
import { JSDOM } from 'jsdom'
import { createToggleRenderer } from '@shelamkoff/rector-renderer-toggle'

test('a blank disclosure uses its translated name and toggles independently from a second instance', t => {
  const { window } = new JSDOM('<main></main>', { url: 'https://example.test/', pretendToBeVisual: true })
  const { document } = window
  t.after(() => window.close())
  const renderer = createToggleRenderer('reader', { 'renderer.toggle.label': 'Подробнее' })
  const render = data => renderer.render({ type: renderer.type, id: 'one', data },
    text => document.createTextNode(text), { ownerDocument: document })
  const first = render({ title: '   ', content: 'Details', open: false })
  const second = render({ title: 'Next', content: 'More', open: false })
  document.body.append(first, second)
  const summary = first.querySelector('summary')
  assert.equal(summary.getAttribute('aria-label'), 'Подробнее')
  summary.click()
  assert.equal(first.open, true)
  assert.equal(second.open, false)
  assert.equal(second.querySelector('summary').hasAttribute('aria-label'), false)
})
