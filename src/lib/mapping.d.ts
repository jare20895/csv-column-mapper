import type { CsvRecord, MappingState, ValidationIssue } from "../types";
export declare function createEmptyMapping(): MappingState;
export declare function assignSourceToField(mapping: MappingState, targetField: string, sourceColumn: string | null): MappingState;
export declare function validateMapping(mapping: MappingState): ValidationIssue[];
export declare function transformRecords(records: CsvRecord[], mapping: MappingState): CsvRecord[];
export declare function getSourceSamples(records: CsvRecord[], sourceColumn: string, count?: number): string[];
