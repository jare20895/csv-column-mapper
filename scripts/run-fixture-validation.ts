import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseCsv, serializeCsv } from "../src/lib/csv";
import { assignSourceToField, createEmptyMapping, transformRecords, validateMapping } from "../src/lib/mapping";
import { TARGET_FIELDS } from "../src/schema";

const fixturePath = resolve(process.cwd(), "examples/customer-import.csv");
const fixtureText = readFileSync(fixturePath, "utf8");

const parsed = parseCsv(fixtureText);
let mapping = createEmptyMapping();
mapping = assignSourceToField(mapping, "first_name", "First Name");
mapping = assignSourceToField(mapping, "last_name", "Last Name");
mapping = assignSourceToField(mapping, "email", "Email Address");
mapping = assignSourceToField(mapping, "company", "Company Name");
mapping = assignSourceToField(mapping, "phone", "Phone Number");
mapping = assignSourceToField(mapping, "city", "City");
mapping = assignSourceToField(mapping, "state", "State");

const issues = validateMapping(mapping);
if (issues.length > 0) {
  console.error(JSON.stringify(issues, null, 2));
  process.exitCode = 1;
} else {
  const transformed = transformRecords(parsed.records, mapping);
  const csv = serializeCsv(
    TARGET_FIELDS.map((field) => field.key),
    transformed
  );

  console.log("Mapping:");
  console.log(JSON.stringify(mapping, null, 2));
  console.log("");
  console.log("Mapped CSV:");
  console.log(csv);
}
