import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { JSDOM } from 'jsdom'
import { parseInline } from '@shelamkoff/rector-model/shared/sanitize/parseInline.js'
import { createToggleRenderer } from '@shelamkoff/rector-renderer-toggle'

const { window } = new JSDOM()
const { document: ownerDocument } = window
after(() => window.close())

const parse = text => parseInline(text, ownerDocument)

const renderer = createToggleRenderer('article', { 'renderer.toggle.label': 'Show details' })

test('expanded details display the saved title and can be collapsed from the summary', () => {
  const data = { title: 'More', content: 'Part <i>two</i>', open: true }
  const details = renderer.render({ data }, parse, { ownerDocument })
  const summary = details.querySelector('summary')
  assert.equal(details.open, true)
  assert.equal(summary.textContent, 'More')
  assert.equal(details.querySelector('i').textContent, 'two')
  summary.click()
  assert.equal(details.open, false)
  assert.equal(data.open, true)
})

test('an untitled disclosure starts closed with the translated accessible name', () => {
  const details = renderer.render({ data: { title: '', content: 'Answer' } }, parse, { ownerDocument })
  assert.equal(details.open, false)
  assert.equal(details.querySelector('summary').getAttribute('aria-label'), 'Show details')
})
