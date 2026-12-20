import { describe, expect, it } from "vitest";
import { parseCsv, serializeCsv } from "../src/lib/csv";
import { assignSourceToField, createEmptyMapping, transformRecords, validateMapping } from "../src/lib/mapping";

describe("parseCsv", () => {
  it("parses headers and rows with quoted commas", () => {
    const parsed = parseCsv('First Name,Email,Company\n"Ada",ada@example.com,"Analytical, Inc."');
    expect(parsed.headers).toEqual(["First Name", "Email", "Company"]);
    expect(parsed.records).toEqual([
      {
        "First Name": "Ada",
        Email: "ada@example.com",
        Company: "Analytical, Inc."
      }
    ]);
  });

  it("rejects duplicate headers", () => {
    expect(() => parseCsv("Email,Email\none,two")).toThrow("Duplicate column names are not supported");
  });
});

describe("mapping helpers", () => {
  it("requires the mandatory fields", () => {
    const issues = validateMapping(createEmptyMapping());
    expect(issues.map((issue) => issue.field)).toEqual(["first_name", "last_name", "email"]);
  });

  it("keeps source assignments one-to-one", () => {
    let mapping = createEmptyMapping();
    mapping = assignSourceToField(mapping, "first_name", "First Name");
    mapping = assignSourceToField(mapping, "last_name", "First Name");

    expect(mapping.first_name).toBeNull();
    expect(mapping.last_name).toBe("First Name");
  });

  it("transforms rows using the mapped schema", () => {
    let mapping = createEmptyMapping();
    mapping = assignSourceToField(mapping, "first_name", "First Name");
    mapping = assignSourceToField(mapping, "last_name", "Last Name");
    mapping = assignSourceToField(mapping, "email", "Email");
    mapping = assignSourceToField(mapping, "company", "Company");

    const transformed = transformRecords(
      [
        {
          "First Name": "Grace",
          "Last Name": "Hopper",
          Email: "grace@example.com",
          Company: "Navy"
        }
      ],
      mapping
    );

    expect(transformed).toEqual([
      {
        first_name: "Grace",
        last_name: "Hopper",
        email: "grace@example.com",
        company: "Navy",
        phone: "",
        city: "",
        state: ""
      }
    ]);
  });
});

describe("serializeCsv", () => {
  it("serializes mapped records in schema order", () => {
    const csv = serializeCsv(
      ["first_name", "last_name", "email"],
      [
        {
          first_name: "Ada",
          last_name: "Lovelace",
          email: "ada@example.com"
        }
      ]
    );

    expect(csv).toBe("first_name,last_name,email\nAda,Lovelace,ada@example.com");
  });
});
