import type { CsvRecord, ParsedCsv } from "../types";
export declare function parseCsv(text: string): ParsedCsv;
export declare function serializeCsv(headers: string[], records: CsvRecord[]): string;
