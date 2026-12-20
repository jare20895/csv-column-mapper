# csv-column-mapper

`csv-column-mapper` is a static Vite + React app for turning inconsistent CSV headers into a fixed CRM-style target schema through a drag-and-drop mapping workflow.

## What It Does

The first release is intentionally narrow:

- Upload a CSV file with a header row
- Inspect source columns and sample values
- Drag source columns onto a fixed target schema
- Preview transformed rows
- Export the mapping as JSON
- Export the transformed data as CSV

## Target Schema

The app maps input CSV files into this output schema:

- `first_name` required
- `last_name` required
- `email` required
- `company` optional
- `phone` optional
- `city` optional
- `state` optional

## Non-Goals

- Automatic fuzzy matching of source headers
- Persisting mappings across sessions
- Backend storage or multi-user collaboration
- Arbitrary schema design in the browser
- Large-file streaming or background jobs

## Local Development

```bash
npm install
npm run dev
```

Open the local Vite URL and upload [`examples/customer-import.csv`](./examples/customer-import.csv).

## Test And Build

```bash
npm test
npm run build
npm run validate:fixture
```

## Example Workflow

1. Upload `examples/customer-import.csv`.
2. Drag `First Name` to `First Name`.
3. Drag `Last Name` to `Last Name`.
4. Drag `Email Address` to `Email`.
5. Optionally map `Company Name`, `Phone Number`, `City`, and `State`.
6. Confirm the preview table matches the expected normalized schema.
7. Export the mapping JSON or mapped CSV.

## Project Structure

```text
src/                  application code
src/lib/              CSV parsing and mapping utilities
tests/                core Vitest coverage
examples/             sample fixture input
scripts/              reproducible validation helper
README.md             usage and scope
```
