/** RFC 4180 CSV parser. Handles quoted fields, escaped quotes, and newlines in cells. */
export function parseCsv(text: string): string[][] {
  const input = text.replace(/^\uFEFF/, '')
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let inQuotes = false

  const pushRow = () => {
    if (row.some((cell) => cell.length > 0)) rows.push(row)
    row = []
  }

  for (let i = 0; i < input.length; i += 1) {
    const char = input[i]
    if (inQuotes) {
      if (char === '"') {
        if (input[i + 1] === '"') {
          field += '"'
          i += 1
        } else {
          inQuotes = false
        }
      } else {
        field += char
      }
      continue
    }

    if (char === '"') {
      inQuotes = true
    } else if (char === ',') {
      row.push(field)
      field = ''
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && input[i + 1] === '\n') i += 1
      row.push(field)
      field = ''
      pushRow()
    } else {
      field += char
    }
  }

  row.push(field)
  pushRow()
  return rows
}

export function normalizeHeader(value: string) {
  return value.trim().toLowerCase().replace(/[_/]+/g, ' ').replace(/\s+/g, ' ')
}

export function columnIndex(headers: string[], aliases: string[]) {
  const normalized = headers.map(normalizeHeader)
  for (const alias of aliases) {
    const index = normalized.indexOf(normalizeHeader(alias))
    if (index !== -1) return index
  }
  return -1
}
