import type { CsvRecord, ParsedCsv } from "../types";

function parseCsvRows(text: string): string[][] {
  const normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const rows: string[][] = [];
  let currentField = "";
  let currentRow: string[] = [];
  let inQuotes = false;

  for (let index = 0; index < normalized.length; index += 1) {
    const char = normalized[index];
    const nextChar = normalized[index + 1];

    if (char === '"') {
      if (inQuotes && nextChar === '"') {
        currentField += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === "," && !inQuotes) {
      currentRow.push(currentField);
      currentField = "";
      continue;
    }

    if (char === "\n" && !inQuotes) {
      currentRow.push(currentField);
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
      continue;
    }

    currentField += char;
  }

  if (inQuotes) {
    throw new Error("CSV parsing failed because a quoted field was not closed.");
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    rows.push(currentRow);
  }

  return rows.filter((row) => row.some((field) => field.trim().length > 0));
}

export function parseCsv(text: string): ParsedCsv {
  if (text.trim().length === 0) {
    throw new Error("The uploaded CSV file is empty.");
  }

  const rows = parseCsvRows(text);
  if (rows.length === 0) {
    throw new Error("The uploaded CSV file does not contain any rows.");
  }

  const headers = rows[0].map((header) => header.trim());
  if (headers.some((header) => header.length === 0)) {
    throw new Error("The CSV header row contains an empty column name.");
  }

  const duplicates = headers.filter((header, index) => headers.indexOf(header) !== index);
  if (duplicates.length > 0) {
    throw new Error(`Duplicate column names are not supported: ${Array.from(new Set(duplicates)).join(", ")}`);
  }

  const records: CsvRecord[] = rows.slice(1).map((row, rowIndex) => {
    if (row.length > headers.length) {
      throw new Error(`Row ${rowIndex + 2} has more columns than the header row.`);
    }

    const record: CsvRecord = {};
    headers.forEach((header, columnIndex) => {
      record[header] = row[columnIndex] ?? "";
    });
    return record;
  });

  return { headers, records };
}

function escapeCsvCell(value: string): string {
  if (/[",\n]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }

  return value;
}

export function serializeCsv(headers: string[], records: CsvRecord[]): string {
  const headerRow = headers.map(escapeCsvCell).join(",");
  const dataRows = records.map((record) => headers.map((header) => escapeCsvCell(record[header] ?? "")).join(","));
  return [headerRow, ...dataRows].join("\n");
}
