# Validation: csv-column-mapper

## Command 1

- Command: `npm test`
- Input: the unit tests in `tests/core.test.ts`
- Output:

```text
✓ tests/core.test.ts (6 tests) 12ms
Test Files  1 passed (1)
Tests  6 passed (6)
```

- Why this demonstrates correct behavior: the automated tests cover CSV parsing, duplicate-header rejection, required-field validation, one-to-one source assignment, row transformation, and CSV serialization.

## Command 2

- Command: `npm run validate:fixture`
- Input: `examples/customer-import.csv` with this mapping:

```json
{
  "first_name": "First Name",
  "last_name": "Last Name",
  "email": "Email Address",
  "company": "Company Name",
  "phone": "Phone Number",
  "city": "City",
  "state": "State"
}
```

- Output:

```text
Mapping:
{
  "first_name": "First Name",
  "last_name": "Last Name",
  "email": "Email Address",
  "company": "Company Name",
  "phone": "Phone Number",
  "city": "City",
  "state": "State"
}

Mapped CSV:
first_name,last_name,email,company,phone,city,state
Ada,Lovelace,ada@example.com,Analytical Engines Ltd,212-555-0100,New York,NY
Grace,Hopper,grace@example.com,Compilers United,617-555-0199,Boston,MA
Katherine,Johnson,katherine@example.com,Orbital Math Group,703-555-0112,Hampton,VA
```

- Why this demonstrates correct behavior: the output columns are normalized into the fixed target schema and the row values align with the chosen source columns, showing that the mapper can parse input, apply mappings, and export transformed CSV correctly.

## Command 3

- Command: `npm run build`
- Input: the full Vite + React application
- Output:

```text
vite v7.3.3 building client environment for production...
✓ 33 modules transformed.
dist/index.html
dist/assets/index-P8GDpWZD.css
dist/assets/index-90H4ufb1.js
✓ built in 1.51s
```

- Why this demonstrates correct behavior: the application compiles into static assets successfully, which confirms the project can be deployed to a static host such as Vercel.
