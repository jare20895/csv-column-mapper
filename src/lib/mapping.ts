import { TARGET_FIELDS } from "../schema";
import type { CsvRecord, MappingState, ValidationIssue } from "../types";

export function createEmptyMapping(): MappingState {
  return Object.fromEntries(TARGET_FIELDS.map((field) => [field.key, null]));
}

export function assignSourceToField(
  mapping: MappingState,
  targetField: string,
  sourceColumn: string | null
): MappingState {
  const nextMapping: MappingState = { ...mapping };

  Object.entries(nextMapping).forEach(([field, mappedSource]) => {
    if (mappedSource === sourceColumn && field !== targetField) {
      nextMapping[field] = null;
    }
  });

  nextMapping[targetField] = sourceColumn;
  return nextMapping;
}

export function validateMapping(mapping: MappingState): ValidationIssue[] {
  return TARGET_FIELDS.flatMap((field) => {
    if (field.required && !mapping[field.key]) {
      return [
        {
          field: field.key,
          message: `${field.label} is required before preview or export.`
        }
      ];
    }

    return [];
  });
}

export function transformRecords(records: CsvRecord[], mapping: MappingState): CsvRecord[] {
  return records.map((record) => {
    const transformed: CsvRecord = {};

    TARGET_FIELDS.forEach((field) => {
      const sourceColumn = mapping[field.key];
      transformed[field.key] = sourceColumn ? record[sourceColumn] ?? "" : "";
    });

    return transformed;
  });
}

export function getSourceSamples(records: CsvRecord[], sourceColumn: string, count = 3): string[] {
  return records
    .map((record) => record[sourceColumn] ?? "")
    .filter((value) => value.trim().length > 0)
    .slice(0, count);
}
