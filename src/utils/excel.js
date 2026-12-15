import * as XLSX from 'xlsx'

/**
 * Writes rows to a single-sheet .xlsx download.
 * columns: [{ header, key, width?, format? }]
 */
export function exportRowsToExcel({ rows, columns, sheetName = 'Sheet1', fileName = 'export.xlsx' }) {
  const header = columns.map((column) => column.header)
  const body = rows.map((row) =>
    columns.map((column) => {
      const value = row[column.key]
      return column.format ? column.format(value, row) : (value ?? '')
    }),
  )

  const sheet = XLSX.utils.aoa_to_sheet([header, ...body])
  sheet['!cols'] = columns.map((column) => ({ wch: column.width ?? 18 }))

  const book = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(book, sheet, sheetName)
  XLSX.writeFile(book, fileName)
}
