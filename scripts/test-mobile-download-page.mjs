import assert from "node:assert/strict"
import { readFileSync } from "node:fs"

const page = readFileSync(new URL("../app/descargar/page.tsx", import.meta.url), "utf8")
const logo = readFileSync(new URL("../public/eduai-logo.svg", import.meta.url), "utf8")
const qr = readFileSync(new URL("../public/eduai-download-qr.svg", import.meta.url), "utf8")
const official = "https://eduai.innova-space-edu.cl/descargar"

assert.ok(page.includes('const DOWNLOAD_PAGE_URL = "' + official + '"'))
assert.ok(page.includes('canonical: DOWNLOAD_PAGE_URL'))
assert.ok(page.includes('href={DOWNLOAD_PAGE_URL}'))
assert.ok(page.includes('src="/eduai-download-qr.svg"'))
assert.ok(page.includes('Descargas de la app'))
assert.ok(page.includes('configuredUrl !== LEGACY_RELEASE.url && configuredUrl !== CURRENT_RELEASE.url'))
assert.ok(page.includes('android-v0.6/EDUAI-Mobile-v0.6.apk'))
assert.ok(page.includes('android-v0.9/EDUAI-Mobile-v0.9.apk'))
assert.ok(page.includes('4626d9cb686165eb499d108eed8647ee8bfc0df3974ef103cadca69da028b1f0'))
assert.ok(page.includes('sizeBytes: 116406511'))
assert.ok(page.includes('legacy.count + current.count'))
assert.ok(page.includes('Descarga en preparación'))
assert.ok(page.includes('SHA-256'))
assert.ok(page.includes('grid items-start gap-6'))
assert.ok(page.includes('max-w-[238px]'))
assert.equal((page.match(/src="\/eduai-logo\.svg"/g) ?? []).length, 2)
assert.ok(page.slice(page.indexOf('max-w-[238px]')).includes('src="/eduai-logo.svg"'))
assert.match(logo, /<circle\b[\s\S]*?\bstroke="url\(#rainbow\)"/)
assert.match(qr, /viewBox="0 0 37 37"/)
assert.match(qr, /<rect width="37" height="37" fill="#fff"\/>/)
assert.doesNotMatch(qr, /<script|<image|https?:\/\/(?!www\.w3\.org\/2000\/svg|eduai\.innova-space-edu\.cl\/descargar)/i)

// Decode the actual SVG matrix independently of the QR generator.
// This fixed asset is standard QR version 3-L (29 modules + four-module quiet zone).
const n = 29
const matrix = Array.from({ length: n }, () => Array(n).fill(0))
const path = qr.match(/<path d="([^"]+)" fill="#000"\/>/)?.[1]
assert.ok(path)
const runs = [...path.matchAll(/M(\d+) (\d+)h(\d+)v1h-(\d+)z/g)]
assert.equal(runs.map((r) => r[0]).join(""), path)
for (const [, sx, sy, len, back] of runs) {
  const x = Number(sx) - 4
  const y = Number(sy) - 4
  const width = Number(len)
  assert.equal(width, Number(back))
  assert.ok(x >= 0 && y >= 0 && y < n && width >= 1 && x + width <= n)
  for (let i = x; i < x + width; i++) {
    assert.equal(matrix[y][i], 0)
    matrix[y][i] = 1
  }
}
const reserved = Array.from({ length: n }, () => Array(n).fill(false))
function reserve(y0, y1, x0, x1) {
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) reserved[y][x] = true
}
for (const [y, x] of [[0, 0], [0, n - 7], [n - 7, 0]]) {
  for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) {
    const dist = Math.max(Math.abs(i - 3), Math.abs(j - 3))
    assert.equal(matrix[y + j][x + i], Number(dist !== 2), "finder pattern")
  }
  reserve(Math.max(0, y - 1), Math.min(n - 1, y + 7), Math.max(0, x - 1), Math.min(n - 1, x + 7))
}
for (let i = 8; i < n - 8; i++) {
  assert.equal(matrix[6][i], 1 - i % 2)
  assert.equal(matrix[i][6], 1 - i % 2)
  reserved[6][i] = reserved[i][6] = true
}
for (let y = 20; y <= 24; y++) for (let x = 20; x <= 24; x++) {
  assert.equal(matrix[y][x], Number(Math.max(Math.abs(y - 22), Math.abs(x - 22)) !== 1))
  reserved[y][x] = true
}

let format = 0
let formatCopy = 0
for (let i = 0; i < 15; i++) {
  const row = i < 6 ? i : i < 8 ? i + 1 : n - 15 + i
  const col = i < 8 ? n - i - 1 : i === 8 ? 7 : 14 - i
  format |= matrix[row][8] << i
  formatCopy |= matrix[8][col] << i
  reserved[row][8] = reserved[8][col] = true
}
assert.equal(format, formatCopy)
assert.equal(matrix[n - 8][8], 1)
reserved[n - 8][8] = true
const unmaskedFormat = format ^ 0x5412
let remainder = unmaskedFormat
for (let i = 14; i >= 10; i--) if ((remainder >> i) & 1) remainder ^= 0x537 << (i - 10)
assert.equal(remainder, 0, "BCH format parity")
assert.equal(unmaskedFormat >> 13, 1, "error correction level L")
const mask = (unmaskedFormat >> 10) & 7
function invert(y, x) {
  const xy = x * y
  return [
    (x + y) % 2 === 0, y % 2 === 0, x % 3 === 0, (x + y) % 3 === 0,
    (Math.floor(y / 2) + Math.floor(x / 3)) % 2 === 0,
    xy % 2 + xy % 3 === 0, (xy % 2 + xy % 3) % 2 === 0,
    ((x + y) % 2 + xy % 3) % 2 === 0,
  ][mask]
}
const bits = []
let upward = true
for (let right = n - 1; right > 0; right -= 2) {
  if (right === 6) right--
  for (let i = 0; i < n; i++) {
    const y = upward ? n - 1 - i : i
    for (const x of [right, right - 1]) {
      if (!reserved[y][x]) bits.push(matrix[y][x] ^ Number(invert(y, x)))
    }
  }
  upward = !upward
}
assert.equal(bits.length, 567)
assert.ok(bits.slice(560).every((v) => v === 0))
const take = (start, length) => bits.slice(start, start + length).reduce((acc, bit) => (acc << 1) | bit, 0)
assert.equal(take(0, 4), 4, "QR byte mode")
const size = take(4, 8)
const decoded = Buffer.from(Array.from({ length: size }, (_, i) => take(12 + i * 8, 8))).toString("utf8")
assert.equal(decoded, official, "decoded QR must target the official download page")
assert.equal(take(12 + size * 8, 4), 0, "terminator")

// Reed-Solomon parity: QR 3-L has 55 data codewords and 15 ECC codewords in one block.
const codewords = Array.from({ length: 70 }, (_, i) => take(i * 8, 8))
function mul(a, b) {
  let out = 0
  while (b) {
    if (b & 1) out ^= a
    a <<= 1
    if (a & 0x100) a ^= 0x11d
    b >>= 1
  }
  return out
}
let alpha = 1
for (let i = 0; i < 15; i++) {
  let syndrome = 0
  for (const word of codewords) syndrome = mul(syndrome, alpha) ^ word
  assert.equal(syndrome, 0, "Reed-Solomon parity syndrome " + i)
  alpha = mul(alpha, 2)
}
console.log("PASS: official download QR decoded, BCH/RS parity and quiet zone validated; logo and download page contracts preserved")
