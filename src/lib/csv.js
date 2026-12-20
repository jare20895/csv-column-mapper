var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
function parseCsvRows(text) {
    var normalized = text.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    var rows = [];
    var currentField = "";
    var currentRow = [];
    var inQuotes = false;
    for (var index = 0; index < normalized.length; index += 1) {
        var char = normalized[index];
        var nextChar = normalized[index + 1];
        if (char === '"') {
            if (inQuotes && nextChar === '"') {
                currentField += '"';
                index += 1;
            }
            else {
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
    return rows.filter(function (row) { return row.some(function (field) { return field.trim().length > 0; }); });
}
export function parseCsv(text) {
    if (text.trim().length === 0) {
        throw new Error("The uploaded CSV file is empty.");
    }
    var rows = parseCsvRows(text);
    if (rows.length === 0) {
        throw new Error("The uploaded CSV file does not contain any rows.");
    }
    var headers = rows[0].map(function (header) { return header.trim(); });
    if (headers.some(function (header) { return header.length === 0; })) {
        throw new Error("The CSV header row contains an empty column name.");
    }
    var duplicates = headers.filter(function (header, index) { return headers.indexOf(header) !== index; });
    if (duplicates.length > 0) {
        throw new Error("Duplicate column names are not supported: ".concat(Array.from(new Set(duplicates)).join(", ")));
    }
    var records = rows.slice(1).map(function (row, rowIndex) {
        if (row.length > headers.length) {
            throw new Error("Row ".concat(rowIndex + 2, " has more columns than the header row."));
        }
        var record = {};
        headers.forEach(function (header, columnIndex) {
            var _a;
            record[header] = (_a = row[columnIndex]) !== null && _a !== void 0 ? _a : "";
        });
        return record;
    });
    return { headers: headers, records: records };
}
function escapeCsvCell(value) {
    if (/[",\n]/.test(value)) {
        return "\"".concat(value.replace(/"/g, '""'), "\"");
    }
    return value;
}
export function serializeCsv(headers, records) {
    var headerRow = headers.map(escapeCsvCell).join(",");
    var dataRows = records.map(function (record) { return headers.map(function (header) { var _a; return escapeCsvCell((_a = record[header]) !== null && _a !== void 0 ? _a : ""); }).join(","); });
    return __spreadArray([headerRow], dataRows, true).join("\n");
}
