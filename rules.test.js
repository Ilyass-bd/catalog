import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync } from 'node:fs'
import config from './site.config.json' with { type: 'json' }
import { strings } from './src/i18n.js'

test('every site is complete in the three languages', () => {
  assert.equal(config.sites.length, 16)
  for (const site of config.sites) {
    for (const lang of ['fr', 'en', 'ar']) assert.ok(site.trade[lang] && site.line[lang] && site.gets[lang].length === 3, `${site.id} ${lang}`)
    assert.ok(existsSync(new URL(`./public/shots/${site.id}.webp`, import.meta.url)), site.id)
    assert.match(site.url, /^https:\/\//)
    assert.ok(site.goal in strings.fr.goals)
  }
  assert.deepEqual(Object.keys(strings.en), Object.keys(strings.fr))
  assert.deepEqual(Object.keys(strings.ar), Object.keys(strings.fr))
})
