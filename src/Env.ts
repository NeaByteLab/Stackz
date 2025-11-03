/**
 * Runtime environment detection and file operations.
 * @description Provides runtime detection and file I/O abstraction.
 */
export default class Env {
  /**
   * Detect the current runtime environment.
   * @returns Runtime type string
   */
  static getRuntimeType(): string {
    if (typeof Deno !== 'undefined' && Deno?.version?.deno) {
      return 'deno'
    } else if (
      typeof globalThis !== 'undefined' &&
      'Bun' in globalThis &&
      (globalThis as typeof globalThis & { Bun?: { version: string } }).Bun?.version
    ) {
      return 'bun'
    } else if (
      typeof globalThis !== 'undefined' &&
      'process' in globalThis &&
      (globalThis as typeof globalThis & { process?: { versions: { node: string } } }).process
        ?.versions?.node
    ) {
      return 'nodejs'
    } else if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      return 'browser'
    } else {
      return 'unknown'
    }
  }

  /**
   * Read file content across different runtimes.
   * @param path - File path to read
   * @returns File content as string
   * @throws {Error} When file reading is not supported in the current environment
   */
  static async readFile(path: string): Promise<string> {
    const runtime = this.getRuntimeType()
    switch (runtime) {
      case 'deno': {
        return await Deno.readTextFile(path)
      }
      case 'nodejs': {
        const fs = await import('node:fs/promises')
        return await fs.readFile(path, 'utf-8')
      }
      case 'bun': {
        const bunGlobal = globalThis as typeof globalThis & {
          Bun?: { file: (path: string) => { text: () => Promise<string> } }
        }
        if (!bunGlobal.Bun) {
          throw new Error('Bun runtime detected but Bun API not available')
        }
        return await bunGlobal.Bun.file(path).text()
      }
      case 'browser': {
        throw new Error('File reading not supported in browser environment')
      }
      default: {
        throw new Error(`Unsupported runtime: ${runtime}`)
      }
    }
  }
}
