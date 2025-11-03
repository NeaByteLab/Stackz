import { assertEquals, assertThrows } from '@std/assert'
import { expectedTrue } from '@tests/Shared.ts'
import Stackz from '@app/index.ts'

Deno.test('Stackz.format - compact style', () => {
  const error = new Error('Test error')
  error.stack = `Error: Test error
    at testFunction (/path/to/file.js:10:5)
    at Object.<anonymous> (/path/to/another.js:20:10)`
  const result = Stackz.format(error, 'compact') as string
  const lines = result.split('\n')
  assertEquals(lines[0]?.includes('Error'), expectedTrue)
  assertEquals(lines[0]?.includes('Test error'), expectedTrue)
  assertEquals(lines[1]?.includes('testFunction'), expectedTrue)
  assertEquals(lines[1]?.includes('file.js:10:5'), expectedTrue)
})

Deno.test('Stackz.format - detailed style', async () => {
  const error = new Error('Test error')
  error.stack = `Error: Test error
    at testFunction (/path/to/file.js:10:5)
    at Object.<anonymous> (/path/to/another.js:20:10)`
  const result = await Stackz.format(error, 'detailed')
  const lines = result.split('\n')
  assertEquals(lines[0]?.includes('Error'), expectedTrue)
  assertEquals(lines[0]?.includes('Test error'), expectedTrue)
  assertEquals(
    lines.some((line) => line.includes('Path:')),
    expectedTrue
  )
  assertEquals(
    lines.some((line) => line.includes('Call Stack:')),
    expectedTrue
  )
})

Deno.test('Stackz.format - invalid style', () => {
  const error = new Error('Test error')
  assertThrows(
    () => Stackz.format(error, 'invalid' as 'compact' | 'detailed'),
    Error,
    'Unknown format style: invalid'
  )
})

Deno.test('Stackz.format - TypeError parsing', () => {
  const error = new TypeError('Cannot read property of undefined')
  error.stack = `TypeError: Cannot read property of undefined
    at Object.method (/path/to/file.js:15:12)
    at main (/path/to/main.js:8:3)`
  const result = Stackz.format(error, 'compact') as string
  const lines = result.split('\n')
  assertEquals(lines[0]?.includes('TypeError'), expectedTrue)
  assertEquals(lines[0]?.includes('Cannot read property of undefined'), expectedTrue)
})

Deno.test('Stackz.format - ReferenceError parsing', () => {
  const error = new ReferenceError('x is not defined')
  error.stack = `ReferenceError: x is not defined
    at testFunction (/path/to/test.js:5:3)
    at Object.<anonymous> (/path/to/test.js:10:2)`
  const result = Stackz.format(error, 'compact') as string
  const lines = result.split('\n')
  assertEquals(lines[0]?.includes('ReferenceError'), expectedTrue)
  assertEquals(lines[0]?.includes('x is not defined'), expectedTrue)
})

Deno.test('Stackz.format - empty stack', () => {
  const error = new Error('No stack')
  delete error.stack
  const result = Stackz.format(error, 'compact') as string
  assertEquals(result.includes('Error'), expectedTrue)
  assertEquals(result.includes('No stack'), expectedTrue)
})

Deno.test('Stackz.format - anonymous function', () => {
  const error = new Error('Anonymous error')
  error.stack = `Error: Anonymous error
    at /path/to/file.js:25:8
    at Object.<anonymous> (/path/to/main.js:15:3)`
  const result = Stackz.format(error, 'compact') as string
  const lines = result.split('\n')
  assertEquals(lines[1]?.includes('file.js:25:8'), expectedTrue)
})

Deno.test('Stackz.format - async function', () => {
  const error = new Error('Async error')
  error.stack = `Error: Async error
    at async testFunction (/path/to/file.js:30:10)
    at async main (/path/to/main.js:20:5)`
  const result = Stackz.format(error, 'compact') as string
  const lines = result.split('\n')
  assertEquals(lines[1]?.includes('testFunction'), expectedTrue)
  assertEquals(lines[1]?.includes('file.js:30:10'), expectedTrue)
})
