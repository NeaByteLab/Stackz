import type * as Types from '@app/Types.ts'
import Env from '@app/Env.ts'

/**
 * Format stack trace in compact style.
 * @param parsed - Parsed error structure
 * @returns Formatted compact stack trace string
 */
export function formatCompact(parsed: Types.StackError): string {
  const colors = getAnsiColors()
  const lines = [formatErrorHeader(parsed, colors).trim()]
  parsed.frames.forEach((frame) => {
    lines.push(formatStackFrame(frame, colors, 'compact'))
  })
  return lines.join('\n')
}

/**
 * Format stack trace in detailed style.
 * @param parsed - Parsed error structure
 * @returns Formatted detailed stack trace string
 */
export async function formatDetailed(parsed: Types.StackError): Promise<string> {
  const colors = getAnsiColors()
  const lines = [formatErrorHeader(parsed, colors).trim(), '']
  if (parsed.frames.length > 0) {
    const firstFrame = parsed.frames[0]
    if (firstFrame) {
      lines.push(`Path: ${firstFrame.file}:${firstFrame.line}:${firstFrame.column}`)
      const contextLines = await getCodeContext(firstFrame, colors)
      lines.push(...contextLines)
      if (contextLines.length > 0) {
        lines.push('')
      }
    }
    lines.push('Call Stack:')
    parsed.frames.forEach((frame) => {
      lines.push(formatStackFrame(frame, colors, 'detailed'))
    })
  }
  return lines.join('\n')
}

/**
 * Format error header with colors.
 * @param parsed - Parsed error structure
 * @param colors - ANSI color codes
 * @returns Formatted error header string
 */
function formatErrorHeader(parsed: Types.StackError, colors: Types.AnsiColors): string {
  return `${colors.redBg} ${colors.white}${parsed.type} ${colors.reset} ${parsed.message}`
}

/**
 * Format individual stack frame.
 * @param frame - Stack frame to format
 * @param colors - ANSI color codes
 * @param style - Formatting style (compact or detailed)
 * @returns Formatted stack frame string
 */
function formatStackFrame(
  frame: Types.StackFrame,
  colors: Types.AnsiColors,
  style: Types.StackType
): string {
  const fileName = getFileName(frame.file)
  const location = `${fileName}:${frame.line}:${frame.column}`
  if (style === 'compact') {
    if (frame.function === 'anonymous' || frame.function === fileName) {
      return `${colors.dim}  → ${location}${colors.reset}`
    } else {
      return `${colors.dim}  → ${frame.function} @ ${location}${colors.reset}`
    }
  } else {
    return `${colors.dim} • ${frame.function} → ${location}${colors.reset}`
  }
}

/**
 * Get ANSI color codes based on runtime.
 * @returns ANSI color codes object
 */
function getAnsiColors(): Types.AnsiColors {
  const runtime = Env.getRuntimeType()
  const isBrowser = runtime === 'browser' || runtime === 'unknown'
  return {
    dim: isBrowser ? '' : '\x1b[2m',
    red: isBrowser ? '' : '\x1b[91m',
    redBg: isBrowser ? '' : '\x1b[41m',
    reset: isBrowser ? '' : '\x1b[0m',
    white: isBrowser ? '' : '\x1b[97m'
  }
}

/**
 * Get source code context around error location.
 * @param frame - Stack frame containing error location
 * @param colors - ANSI color codes for formatting
 * @returns Array of formatted source code lines
 */
async function getCodeContext(
  frame: Types.StackFrame,
  colors: Types.AnsiColors
): Promise<string[]> {
  const lines: string[] = []
  try {
    const context = await Env.readFile(frame.file)
    const contextLines = context.split('\n')
    const startLine = Math.max(0, frame.line - 4)
    const endLine = Math.min(contextLines.length, frame.line + 1)
    for (let i = startLine; i < endLine; i++) {
      const lineNumber = String(i + 1).padStart(2, ' ')
      const codeLine = contextLines[i] || ''
      if (i === frame.line - 1) {
        lines.push(
          `${colors.redBg}${colors.white} ${lineNumber}  ${colors.reset} ${colors.red}${codeLine}${colors.reset}`
        )
        const pointerLength = Math.max(0, frame.column - 1)
        const pointer = `${' '.repeat(pointerLength)}${
          '^'.repeat(
            Math.max(1, codeLine.length - pointerLength)
          )
        }`
        lines.push(`${colors.dim}      ${colors.red}${pointer}${colors.reset}`)
      } else {
        lines.push(`${colors.dim} ${lineNumber} | ${codeLine}${colors.reset}`)
      }
    }
  } catch {
    // If file reading fails, return empty array
  }
  return lines
}

/**
 * Extract file name from full path.
 * @param filePath - Full file path
 * @returns File name without directory path
 */
function getFileName(filePath: string): string {
  return filePath.split('/').pop() || filePath
}
