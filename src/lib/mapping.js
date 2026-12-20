var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
import { TARGET_FIELDS } from "../schema";
export function createEmptyMapping() {
    return Object.fromEntries(TARGET_FIELDS.map(function (field) { return [field.key, null]; }));
}
export function assignSourceToField(mapping, targetField, sourceColumn) {
    var nextMapping = __assign({}, mapping);
    Object.entries(nextMapping).forEach(function (_a) {
        var field = _a[0], mappedSource = _a[1];
        if (mappedSource === sourceColumn && field !== targetField) {
            nextMapping[field] = null;
        }
    });
    nextMapping[targetField] = sourceColumn;
    return nextMapping;
}
export function validateMapping(mapping) {
    return TARGET_FIELDS.flatMap(function (field) {
        if (field.required && !mapping[field.key]) {
            return [
                {
                    field: field.key,
                    message: "".concat(field.label, " is required before preview or export.")
                }
            ];
        }
        return [];
    });
}
export function transformRecords(records, mapping) {
    return records.map(function (record) {
        var transformed = {};
        TARGET_FIELDS.forEach(function (field) {
            var _a;
            var sourceColumn = mapping[field.key];
            transformed[field.key] = sourceColumn ? (_a = record[sourceColumn]) !== null && _a !== void 0 ? _a : "" : "";
        });
        return transformed;
    });
}
export function getSourceSamples(records, sourceColumn, count) {
    if (count === void 0) { count = 3; }
    return records
        .map(function (record) { var _a; return (_a = record[sourceColumn]) !== null && _a !== void 0 ? _a : ""; })
        .filter(function (value) { return value.trim().length > 0; })
        .slice(0, count);
}
