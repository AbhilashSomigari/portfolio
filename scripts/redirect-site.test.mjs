import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HASH_MAP, normalizeSiteUrl, redirectPage } from './redirect-site.mjs'

test('normalizeSiteUrl keeps only the https origin', () => {
  assert.equal(normalizeSiteUrl('https://example.vercel.app/some/path/'), 'https://example.vercel.app')
})

test('normalizeSiteUrl rejects missing, insecure and looping targets', () => {
  assert.throws(() => normalizeSiteUrl(''), /required/)
  assert.throws(() => normalizeSiteUrl('http://example.com'), /https/)
  assert.throws(() => normalizeSiteUrl('https://abhilashsomigari.github.io'), /loop/)
})

test('redirect page keeps path and hash and maps old anchors', () => {
  const html = redirectPage('https://example.vercel.app')
  assert.match(html, /location\.replace\("https:\/\/example\.vercel\.app" \+ location\.pathname \+ location\.search \+ hash\)/)
  assert.match(html, /<link rel="canonical" href="https:\/\/example\.vercel\.app\/">/)
  assert.match(html, /http-equiv="refresh" content="0; url=https:\/\/example\.vercel\.app\/"/)
  assert.equal(HASH_MAP['#projects'], '#work')
})
