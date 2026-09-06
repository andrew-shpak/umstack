import { describe, expect, it } from 'vitest'
import { formatFileSize, selectUploadFiles } from '../upload.js'

const file = (name: string, type = '', size = 1) => new File(['x'.repeat(size)], name, { type })

describe('selectUploadFiles', () => {
  it('replaces a single file and reports excess files without mutating inputs', () => {
    const old = file('old.txt')
    const first = file('first.txt')
    const extra = file('extra.txt')
    const current = Object.freeze([old])
    const incoming = Object.freeze([first, extra])
    expect(selectUploadFiles(current, incoming)).toEqual({ files: [first], rejected: [{ file: extra, reason: 'count' }] })
    expect(current).toEqual([old])
  })

  it('accepts case-insensitive extensions, exact MIME types, and MIME wildcards', () => {
    const files = [file('DOC.PDF'), file('photo.png', 'image/png'), file('notes.txt', 'text/plain')]
    expect(selectUploadFiles([], files, { multiple: true, accept: ' .pdf, IMAGE/*, text/plain ' })).toEqual({ files, rejected: [] })
  })

  it('validates type and size before count, preserving valid current files', () => {
    const old = file('old.png', 'image/png')
    const wrongType = file('image.png.exe', 'application/octet-stream')
    const tooLarge = file('large.png', 'image/png', 3)
    const accepted = file('ok.png', 'image/png', 2)
    const extra = file('extra.png', 'image/png')
    expect(selectUploadFiles([old], [wrongType, tooLarge, accepted, extra], {
      multiple: true, accept: 'image/*', maxSize: 2, maxFiles: 2,
    })).toEqual({ files: [old, accepted], rejected: [
      { file: wrongType, reason: 'type' }, { file: tooLarge, reason: 'size' }, { file: extra, reason: 'count' },
    ] })
  })

  it('keeps the last valid single file after rejection but allows an explicit clear', () => {
    const old = file('old.pdf')
    const invalid = file('bad.exe')
    expect(selectUploadFiles([old], [invalid], { accept: '.pdf' }).files).toEqual([old])
    expect(selectUploadFiles([old], []).files).toEqual([])
  })

  it('honors zero limits and floors a fractional file count', () => {
    const empty = file('empty.txt', '', 0)
    const full = file('full.txt')
    expect(selectUploadFiles([], [empty, full], { multiple: true, maxSize: 0 })).toEqual({
      files: [empty], rejected: [{ file: full, reason: 'size' }],
    })
    expect(selectUploadFiles([], [empty], { maxFiles: 0 }).rejected).toEqual([{ file: empty, reason: 'count' }])
    expect(selectUploadFiles([], [empty, full], { multiple: true, maxFiles: 1.9 }).files).toEqual([empty])
  })
})

it('formats file sizes at unit boundaries and handles invalid values', () => {
  expect([0, -1, NaN, Infinity, 0.5, 1023, 1024, 1536, 1024 ** 5].map(formatFileSize)).toEqual([
    '0 B', '0 B', '0 B', '0 B', '0.5 B', '1023 B', '1 KB', '1.5 KB', '1024 TB',
  ])
})
