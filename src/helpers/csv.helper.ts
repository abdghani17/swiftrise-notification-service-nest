export interface ParseCsvOptions<T> {
  autoDetectDelimiter?: boolean;
  skipHeader?: boolean;
  requiredColumns?: number;
  mapper: (columns: string[]) => T;
}

function detectDelimiter(content: string): string {
  const firstLine = content.split('\n')[0];
  const delimiters = [';', ',', '\t', '|'];
  let maxCount = 0;
  let detected = ',';

  for (const delimiter of delimiters) {
    const count = (firstLine.match(new RegExp(`\\${delimiter}`, 'g')) || [])
      .length;
    if (count > maxCount) {
      maxCount = count;
      detected = delimiter;
    }
  }

  return detected;
}

function parseCSVContent(content: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = '';
  let insideQuotes = false;
  let i = 0;

  while (i < content.length) {
    const char = content[i];
    const nextChar = content[i + 1];

    if (insideQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          currentField += '"';
          i += 2;
          continue;
        } else {
          insideQuotes = false;
          i++;
          continue;
        }
      } else {
        currentField += char;
        i++;
        continue;
      }
    } else {
      if (char === '"') {
        insideQuotes = true;
        i++;
        continue;
      } else if (char === delimiter) {
        currentRow.push(currentField.trim());
        currentField = '';
        i++;
        continue;
      } else if (char === '\r' && nextChar === '\n') {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
        i += 2;
        continue;
      } else if (char === '\n') {
        currentRow.push(currentField.trim());
        rows.push(currentRow);
        currentRow = [];
        currentField = '';
        i++;
        continue;
      } else {
        currentField += char;
        i++;
        continue;
      }
    }
  }

  if (currentField || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    rows.push(currentRow);
  }

  return rows;
}

export function parseCsv<T>(
  file: Express.Multer.File,
  options: ParseCsvOptions<T>,
): T[] {
  const content = file.buffer.toString('utf-8');
  const delimiter = options.autoDetectDelimiter
    ? detectDelimiter(content)
    : ',';

  const allRows = parseCSVContent(content, delimiter);
  const dataRows = options.skipHeader ? allRows.slice(1) : allRows;

  const results: T[] = [];

  for (let i = 0; i < dataRows.length; i++) {
    const row = dataRows[i];
    const rowNumber = options.skipHeader ? i + 2 : i + 1;

    // Skip empty rows
    if (row.length === 0 || (row.length === 1 && row[0] === '')) {
      continue;
    }

    if (options.requiredColumns && row.length < options.requiredColumns) {
      console.warn(
        `Skipping row ${rowNumber}: insufficient columns (expected ${options.requiredColumns}, got ${row.length})`,
      );
      continue;
    }

    results.push(options.mapper(row));
  }

  return results;
}
