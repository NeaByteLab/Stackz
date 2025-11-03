/**
 * ANSI color codes for terminal output.
 */
export interface AnsiColors {
  /** Dimmed text color */
  dim: string
  /** Red text color */
  red: string
  /** Red background color */
  redBg: string
  /** Reset color formatting */
  reset: string
  /** White text color */
  white: string
}

/**
 * Parsed error structure.
 */
export interface StackError {
  /** Error type (e.g., TypeError, ReferenceError) */
  type: string
  /** Error message */
  message: string
  /** Array of stack frames */
  frames: StackFrame[]
}

/**
 * Stack frame information.
 */
export interface StackFrame {
  /** Function name where the error occurred */
  function: string
  /** File path where the error occurred */
  file: string
  /** Line number in the file */
  line: number
  /** Column number in the file */
  column: number
}

/**
 * Stack formatting style.
 */
export type StackType = 'compact' | 'detailed'
