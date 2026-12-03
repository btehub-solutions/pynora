"use client";

import { useId, useState } from "react";
import { Button } from "../components/ui";
import { config, usePreview } from "./preview";
import { ActionLink, Card, Chip, Heading, Icon, Input, Notice, PageIntro, Select } from "./ui";

const statuses = ["All sources", "Uploaded", "Processing", "Ready", "Failed"];

export default function Knowledge() {
  const id = useId();
  const { workspace, uploadSource, deleteSource } = usePreview();
  const [selected, setSelected] = useState<string | null>(null);
  const [filter, setFilter] = useState(statuses[0]);
  const [consent, setConsent] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const sources = workspace.sources.filter(
    (source) => filter === statuses[0] || source.status === filter,
  );
  const selectedSource = workspace.sources.find((source) => source.id === selected);

  async function handleFiles(files: FileList | File[]) {
    setError("");
    const list = Array.from(files);
    if (!list.length) return;
    if (!consent) {
      setError("Confirm data rights before adding sources.");
      return;
    }
    setUploading(true);
    try {
      for (const file of list) {
        if (file.size / 1048576 > config.fileMB) {
          setError(`${file.name} exceeds the ${config.fileMB} MB limit.`);
          continue;
        }
        const created = await uploadSource(file);
        setSelected(created.id);
        setMessage(`${created.name} uploaded and indexed.`);
      }
      setFilter(statuses[0]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <>
      <PageIntro
        title="Knowledge base"
        description="Upload and manage the documents your workspace assistant uses to answer questions."
        actions={<ActionLink href="/workspace/pii/">PII policy</ActionLink>}
      />
      <Card>
        <div className="pd-card-heading">
          <div>
            <Heading>Add sources</Heading>
            <p>
              Upload PDF, TXT, MD, or CSV files. Files are parsed, chunked, and masked per your
              workspace policy.
            </p>
          </div>
          <Chip tone="cyan">
            {workspace.policy === "Mask" ? "Mask by default" : workspace.policy}
          </Chip>
        </div>
        <div
          className="pd-dropzone"
          onDragOver={(event) => event.preventDefault()}
          onDrop={(event) => {
            event.preventDefault();
            void handleFiles(event.dataTransfer.files);
          }}
        >
          <Icon name="upload" />
          <b>{uploading ? "Indexing file..." : "Drop files here"}</b>
          <span>PDF, TXT, MD, CSV · up to {config.fileMB} MB per file</span>
          <label className="pd-file-button" htmlFor={id}>
            Browse files
            <Input
              id={id}
              type="file"
              className="sr-only"
              multiple
              accept=".pdf,.txt,.md,.csv,.json"
              disabled={uploading}
              onChange={(event) => {
                if (event.currentTarget.files) {
                  void handleFiles(event.currentTarget.files);
                }
                event.currentTarget.value = "";
              }}
            />
          </label>
        </div>
        <label className="pd-checkbox">
          <Input
            type="checkbox"
            checked={consent}
            onChange={(event) => setConsent(event.target.checked)}
          />{" "}
          I have the right to use this data
        </label>
        {error && <Notice tone="red">{error}</Notice>}
        <p className="pd-feedback" role="status">
          {message}
        </p>
      </Card>
      <div className={`pd-grid ${selectedSource ? "pd-knowledge-grid" : ""}`}>
        <Card>
          <div className="pd-card-heading">
            <div>
              <Heading>Sources</Heading>
              <p>{workspace.sources.length} files in this workspace</p>
            </div>
            <Select label="Status" value={filter} onChange={setFilter} options={statuses} />
          </div>
          {sources.length ? (
            <ul className="pd-rows pd-source-list" aria-live="polite">
              {sources.map((source) => (
                <li key={source.id}>
                  <Button
                    className="pd-source-row"
                    variant="ghost"
                    onClick={() => setSelected(source.id)}
                    aria-pressed={selected === source.id}
                  >
                    <span className="pd-source-icon">
                      <Icon name="files" />
                    </span>
                    <span>
                      <b>{source.name}</b>
                      <small>
                        {source.type || "FILE"} · {source.size} MB
                        {source.reason && ` · ${source.reason}`}
                      </small>
                    </span>
                    <Chip
                      tone={
                        source.status === "Ready"
                          ? "green"
                          : source.status === "Failed"
                            ? "red"
                            : "cyan"
                      }
                    >
                      {source.status}
                    </Chip>
                  </Button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="pd-empty">
              <Icon name="folder" />
              <Heading level={3}>
                {workspace.sources.length ? "No matching sources" : "No sources yet"}
              </Heading>
              <p>
                {workspace.sources.length
                  ? "Choose another status to see more files."
                  : "Upload a document above to index it into this workspace."}
              </p>
              {workspace.sources.length > 0 && (
                <Button variant="secondary" onClick={() => setFilter(statuses[0])}>
                  Show all sources
                </Button>
              )}
            </div>
          )}
        </Card>
        {selectedSource && (
          <Card>
            <div className="pd-card-heading">
              <div>
                <Heading>Source details</Heading>
                <p>{selectedSource.name}</p>
              </div>
              <Button
                variant="ghost"
                className="pd-icon-button"
                aria-label="Close source details"
                onClick={() => setSelected(null)}
              >
                <Icon name="close" />
              </Button>
            </div>
            {selectedSource.reason ? (
              <Notice tone="red">{selectedSource.reason}</Notice>
            ) : (
              <ul className="pd-rows pd-activity">
                <li>File uploaded and parsed</li>
                <li>
                  {selectedSource.status === "Ready"
                    ? "Text extraction and chunk indexing complete"
                    : selectedSource.status}
                </li>
              </ul>
            )}
            {selectedSource.status === "Ready" && (
              <>
                <Heading level={3}>PII summary</Heading>
                <p className="pd-muted">
                  {selectedSource.piiTokens?.length
                    ? "Detected and masked during ingestion:"
                    : "No PII patterns detected in this file."}
                </p>
                {selectedSource.piiTokens && selectedSource.piiTokens.length > 0 && (
                  <div className="pd-actions">
                    {selectedSource.piiTokens.map((tok) => (
                      <Chip key={tok} tone="cyan">
                        {tok}
                      </Chip>
                    ))}
                  </div>
                )}
                <ActionLink href="/workspace/pii/">Review PII policy</ActionLink>
              </>
            )}
            <Button
              className="pd-space-top"
              variant="secondary"
              onClick={() => {
                void deleteSource(selectedSource.id).then(() => {
                  setSelected(null);
                  setMessage("Source removed from workspace.");
                });
              }}
            >
              Remove source
            </Button>
          </Card>
        )}
      </div>
    </>
  );
}
