import { assertEquals } from '@std/assert'
import { expectedFalse, expectedTrue } from '@tests/Shared.ts'
import * as Format from '@app/Format.ts'
import type * as Types from '@app/Types.ts'

Deno.test('formatCompact - basic error', () => {
  const parsed: Types.StackError = {
    type: 'TypeError',
    message: 'Cannot read property',
    frames: [
      {
        function: 'testFunction',
        file: '/path/to/file.js',
        line: 10,
        column: 5
      }
    ]
  }
  const result = Format.formatCompact(parsed)
  const lines = result.split('\n')
  assertEquals(lines[0]?.includes('TypeError'), expectedTrue)
  assertEquals(lines[0]?.includes('Cannot read property'), expectedTrue)
  assertEquals(lines[1]?.includes('testFunction'), expectedTrue)
  assertEquals(lines[1]?.includes('file.js:10:5'), expectedTrue)
})

Deno.test('formatCompact - anonymous function', () => {
  const parsed: Types.StackError = {
    type: 'Error',
    message: 'Test error',
    frames: [
      {
        function: 'anonymous',
        file: '/path/to/file.js',
        line: 15,
        column: 8
      }
    ]
  }
  const result = Format.formatCompact(parsed)
  const lines = result.split('\n')
  assertEquals(lines[1]?.includes('file.js:15:8'), expectedTrue)
  assertEquals(lines[1]?.includes('anonymous'), expectedFalse)
})

Deno.test('formatCompact - function name matches file name', () => {
  const parsed: Types.StackError = {
    type: 'Error',
    message: 'Test error',
    frames: [
      {
        function: 'file.js',
        file: '/path/to/file.js',
        line: 20,
        column: 3
      }
    ]
  }
  const result = Format.formatCompact(parsed)
  const lines = result.split('\n')
  assertEquals(lines[1]?.includes('file.js:20:3'), expectedTrue)
  assertEquals(lines[1]?.includes('@'), expectedFalse)
})

Deno.test('formatCompact - multiple frames', () => {
  const parsed: Types.StackError = {
    type: 'ReferenceError',
    message: 'x is not defined',
    frames: [
      {
        function: 'innerFunction',
        file: '/path/to/inner.js',
        line: 5,
        column: 10
      },
      {
        function: 'outerFunction',
        file: '/path/to/outer.js',
        line: 15,
        column: 3
      }
    ]
  }
  const result = Format.formatCompact(parsed)
  const lines = result.split('\n')
  assertEquals(lines[0]?.includes('ReferenceError'), expectedTrue)
  assertEquals(lines[1]?.includes('innerFunction'), expectedTrue)
  assertEquals(lines[2]?.includes('outerFunction'), expectedTrue)
})

Deno.test('formatDetailed - basic error with context', async () => {
  const parsed: Types.StackError = {
    type: 'TypeError',
    message: 'Cannot read property',
    frames: [
      {
        function: 'testFunction',
        file: '/path/to/file.js',
        line: 10,
        column: 5
      }
    ]
  }
  const result = await Format.formatDetailed(parsed)
  const lines = result.split('\n')
  assertEquals(lines[0]?.includes('TypeError'), expectedTrue)
  assertEquals(lines[0]?.includes('Cannot read property'), expectedTrue)
  assertEquals(
    lines.some(line => line.includes('Path:')),
    expectedTrue
  )
  assertEquals(
    lines.some(line => line.includes('Call Stack:')),
    expectedTrue
  )
})

Deno.test('formatDetailed - empty frames', async () => {
  const parsed: Types.StackError = {
    type: 'Error',
    message: 'No frames',
    frames: []
  }
  const result = await Format.formatDetailed(parsed)
  const lines = result.split('\n')
  assertEquals(lines[0]?.includes('Error'), expectedTrue)
  assertEquals(lines[0]?.includes('No frames'), expectedTrue)
  assertEquals(
    lines.some(line => line.includes('Path:')),
    expectedFalse
  )
})

Deno.test('formatDetailed - multiple frames', async () => {
  const parsed: Types.StackError = {
    type: 'Error',
    message: 'Multiple frames',
    frames: [
      {
        function: 'firstFunction',
        file: '/path/to/first.js',
        line: 5,
        column: 10
      },
      {
        function: 'secondFunction',
        file: '/path/to/second.js',
        line: 15,
        column: 3
      }
    ]
  }
  const result = await Format.formatDetailed(parsed)
  const lines = result.split('\n')
  assertEquals(
    lines.some(line => line.includes('firstFunction')),
    expectedTrue
  )
  assertEquals(
    lines.some(line => line.includes('secondFunction')),
    expectedTrue
  )
  assertEquals(
    lines.some(line => line.includes('first.js:5:10')),
    expectedTrue
  )
  assertEquals(
    lines.some(line => line.includes('second.js:15:3')),
    expectedTrue
  )
})
