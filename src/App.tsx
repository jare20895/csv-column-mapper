import { useMemo, useState } from "react";
import "./styles.css";
import { parseCsv, serializeCsv } from "./lib/csv";
import { downloadTextFile } from "./lib/download";
import { assignSourceToField, createEmptyMapping, getSourceSamples, transformRecords, validateMapping } from "./lib/mapping";
import { TARGET_FIELDS } from "./schema";
import type { MappingState, ParsedCsv } from "./types";

const DEMO_MESSAGE = "Upload a CSV with a header row, then drag source columns onto the CRM target schema.";

function App() {
  const [parsedCsv, setParsedCsv] = useState<ParsedCsv | null>(null);
  const [mapping, setMapping] = useState<MappingState>(() => createEmptyMapping());
  const [draggingColumn, setDraggingColumn] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const validationIssues = useMemo(() => validateMapping(mapping), [mapping]);
  const transformedRecords = useMemo(() => {
    if (!parsedCsv || validationIssues.length > 0) {
      return [];
    }

    return transformRecords(parsedCsv.records, mapping);
  }, [mapping, parsedCsv, validationIssues]);

  function resetWorkspace(): void {
    setParsedCsv(null);
    setMapping(createEmptyMapping());
    setDraggingColumn(null);
    setErrorMessage(null);
  }

  async function handleFileSelection(event: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    try {
      const text = await file.text();
      const nextParsedCsv = parseCsv(text);
      setParsedCsv(nextParsedCsv);
      setMapping(createEmptyMapping());
      setErrorMessage(null);
    } catch (error) {
      setParsedCsv(null);
      setMapping(createEmptyMapping());
      setErrorMessage(error instanceof Error ? error.message : "CSV parsing failed.");
    } finally {
      event.target.value = "";
    }
  }

  function handleDrop(targetField: string): void {
    if (!draggingColumn) {
      return;
    }

    setMapping((currentMapping) => assignSourceToField(currentMapping, targetField, draggingColumn));
    setDraggingColumn(null);
  }

  function handleExportMapping(): void {
    downloadTextFile(JSON.stringify(mapping, null, 2), "column-mapping.json", "application/json");
  }

  function handleExportCsv(): void {
    if (validationIssues.length > 0 || transformedRecords.length === 0) {
      return;
    }

    const csvText = serializeCsv(
      TARGET_FIELDS.map((field) => field.key),
      transformedRecords
    );
    downloadTextFile(csvText, "mapped-output.csv", "text/csv;charset=utf-8");
  }

  return (
    <main className="page-shell">
      <section className="hero-card">
        <p className="eyebrow">CSV Mapping Demo</p>
        <h1>Map messy CSV headers into a clean target schema.</h1>
        <p className="hero-copy">{DEMO_MESSAGE}</p>
        <div className="toolbar">
          <label className="upload-button">
            <input type="file" accept=".csv,text/csv" onChange={handleFileSelection} />
            Upload CSV
          </label>
          <button type="button" className="secondary-button" onClick={resetWorkspace}>
            Reset
          </button>
          <button type="button" className="secondary-button" onClick={handleExportMapping}>
            Export Mapping JSON
          </button>
          <button type="button" className="primary-button" onClick={handleExportCsv} disabled={validationIssues.length > 0 || transformedRecords.length === 0}>
            Export Mapped CSV
          </button>
        </div>
        {errorMessage ? <p className="error-banner">{errorMessage}</p> : null}
      </section>

      <section className="grid-layout">
        <article className="panel">
          <div className="panel-header">
            <h2>Source Columns</h2>
            <p>{parsedCsv ? `${parsedCsv.headers.length} columns from uploaded CSV` : "No file uploaded yet"}</p>
          </div>
          {!parsedCsv ? (
            <div className="empty-state">
              <p>Waiting for a CSV file.</p>
              <p>Try the sample in <code>examples/customer-import.csv</code>.</p>
            </div>
          ) : (
            <div className="source-list">
              {parsedCsv.headers.map((header) => {
                const mappedField = TARGET_FIELDS.find((field) => mapping[field.key] === header);
                const samples = getSourceSamples(parsedCsv.records, header);

                return (
                  <button
                    key={header}
                    type="button"
                    className="source-chip"
                    draggable
                    onDragStart={() => setDraggingColumn(header)}
                    onDragEnd={() => setDraggingColumn(null)}
                  >
                    <span className="source-chip-title">{header}</span>
                    <span className="source-chip-subtitle">{mappedField ? `Mapped to ${mappedField.label}` : "Drag onto a target field"}</span>
                    <span className="source-chip-samples">{samples.length > 0 ? samples.join(" | ") : "No sample values"}</span>
                  </button>
                );
              })}
            </div>
          )}
        </article>

        <article className="panel">
          <div className="panel-header">
            <h2>Target Schema</h2>
            <p>Each source column can be mapped to one target field.</p>
          </div>
          <div className="target-list">
            {TARGET_FIELDS.map((field) => {
              const mappedSource = mapping[field.key];
              const issue = validationIssues.find((entry) => entry.field === field.key);

              return (
                <div
                  key={field.key}
                  className={`target-card ${mappedSource ? "mapped" : ""} ${draggingColumn ? "droppable" : ""}`}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={(event) => {
                    event.preventDefault();
                    handleDrop(field.key);
                  }}
                >
                  <div>
                    <div className="target-title-row">
                      <h3>{field.label}</h3>
                      {field.required ? <span className="required-pill">Required</span> : null}
                    </div>
                    <p className="target-description">{field.description}</p>
                  </div>
                  <div className="mapping-slot">
                    {mappedSource ? (
                      <div className="mapped-source">
                        <span>{mappedSource}</span>
                        <button type="button" onClick={() => setMapping((currentMapping) => assignSourceToField(currentMapping, field.key, null))}>
                          Clear
                        </button>
                      </div>
                    ) : (
                      <p>Drop a source column here</p>
                    )}
                  </div>
                  {issue ? <p className="field-error">{issue.message}</p> : null}
                </div>
              );
            })}
          </div>
        </article>
      </section>

      <section className="panel preview-panel">
        <div className="panel-header">
          <h2>Mapped Preview</h2>
          <p>{validationIssues.length === 0 ? "First five transformed rows" : "Fill required fields to generate preview"}</p>
        </div>
        {validationIssues.length > 0 ? (
          <div className="empty-state compact">
            {validationIssues.map((issue) => (
              <p key={issue.field}>{issue.message}</p>
            ))}
          </div>
        ) : transformedRecords.length === 0 ? (
          <div className="empty-state compact">
            <p>Upload a CSV and complete the mapping to see a preview.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  {TARGET_FIELDS.map((field) => (
                    <th key={field.key}>{field.key}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {transformedRecords.slice(0, 5).map((record, rowIndex) => (
                  <tr key={`row-${rowIndex}`}>
                    {TARGET_FIELDS.map((field) => (
                      <td key={`${rowIndex}-${field.key}`}>{record[field.key]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default App;
