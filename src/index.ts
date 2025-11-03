import type * as Types from '@app/Types.ts'
import * as Format from '@app/Format.ts'

/**
 * Stack trace formatting utility.
 * @description Provides formatted stack traces with compact and detailed styles.
 */
export default class Stackz {
  /**
   * Format an error's stack trace.
   * @param error - The error object to format
   * @param style - The formatting style to use
   * @returns Formatted stack trace as string
   * @throws {Error} When unknown format style is provided
   */
  static format(error: Error, style: Types.StackType): Promise<string> | string {
    const parsed = this.parseError(error)
    if (style === 'compact') {
      return Format.formatCompact(parsed)
    } else if (style === 'detailed') {
      return Format.formatDetailed(parsed)
    } else {
      throw new Error(`Unknown format style: ${style}`)
    }
  }

  /**
   * Parse error stack trace into structured data.
   * @param error - The error to parse
   * @returns Parsed error structure with type, message, and frames
   */
  private static parseError(error: Error): Types.StackError {
    const stack = error.stack || ''
    const lines = stack.split('\n').filter((line) => line.trim())
    const firstLine = lines[0] || ''
    const headerMatch = firstLine.match(/^(\w+):\s*(.*)/)
    const type = headerMatch?.[1] || 'Error'
    const message = headerMatch?.[2] || error.message
    const frames: Types.StackFrame[] = []
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i]?.trim()
      if (!line) {
        continue
      }
      const frameMatch = line.match(
        /at\s+(?:async\s+)?(.+?)\s+\((.+?):(\d+):(\d+)\)|at\s+(.+?):(\d+):(\d+)/
      )
      if (frameMatch) {
        let func: string
        let file: string
        let lineNum: string
        let colNum: string
        if (frameMatch[1]) {
          func = frameMatch[1] || 'anonymous'
          file = frameMatch[2] || ''
          lineNum = frameMatch[3] || '0'
          colNum = frameMatch[4] || '0'
        } else {
          func = 'anonymous'
          file = frameMatch[5] || ''
          lineNum = frameMatch[6] || '0'
          colNum = frameMatch[7] || '0'
        }
        if (file && lineNum && colNum) {
          frames.push({
            function: func,
            file: file.replace(/^file:\/\//, ''),
            line: parseInt(lineNum),
            column: parseInt(colNum)
          })
        }
      }
    }
    return { type, message, frames }
  }
}
