export type CsvRecord = Record<string, string>;
export type ParsedCsv = {
    headers: string[];
    records: CsvRecord[];
};
export type TargetField = {
    key: string;
    label: string;
    required: boolean;
    description: string;
};
export type MappingState = Record<string, string | null>;
export type ValidationIssue = {
    field: string;
    message: string;
};
