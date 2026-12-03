"use client";

import { useState } from "react";
import { Button } from "../components/ui";
import { config, usePreview, type EvalResultItem, type TestCase } from "./preview";
import { interpretCsv } from "./testCases";
import { ActionLink, Card, Chip, Disclosure, Heading, Icon, Input, Notice, PageIntro } from "./ui";

export default function Evaluation() {
  const { workspace, update, generateEvalCases, runEvaluation } = usePreview();
  const [scores, setScores] = useState<{
    correctness: number;
    refusal: number;
    citations: number;
  }>();
  const [results, setResults] = useState<EvalResultItem[]>([]);
  const [running, setRunning] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [acknowledged, setAcknowledged] = useState(false);

  function replace(tests: TestCase[]) {
    setScores(undefined);
    setResults([]);
    setAcknowledged(false);
    update((item) => ({
      ...item,
      tests,
      evaluation: "Not run",
      status: item.status === "Live" ? "Draft" : item.status,
    }));
  }

  async function upload(file?: File) {
    if (!file) return;
    setError("");
    setMessage("");
    try {
      if (!file.name.toLowerCase().endsWith(".csv") || file.size > 256 * 1024) {
        throw new Error("Choose a CSV under 256 KB.");
      }
      const tests = interpretCsv(await file.text());
      replace(tests);
      setMessage(`${tests.length} test cases loaded.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not read the CSV.");
    }
  }

  async function handleGenerate() {
    setError("");
    setMessage("");
    setGenerating(true);
    try {
      const cases = await generateEvalCases();
      setResults([]);
      setScores(undefined);
      setMessage(`${cases.length} test cases generated from your uploaded sources.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not generate test cases.");
    } finally {
      setGenerating(false);
    }
  }

  async function run() {
    if (!workspace.tests.length || running) return;
    setError("");
    setMessage("");
    setRunning(true);
    try {
      const res = await runEvaluation(workspace.tests);
      setScores({
        correctness: res.correctness,
        refusal: res.refusal,
        citations: res.citations_rate,
      });
      setResults(res.results);
      setMessage(`Evaluation complete: ${res.passed}/${res.total} passed.`);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Evaluation failed.");
    } finally {
      setRunning(false);
    }
  }

  return (
    <>
      <PageIntro
        title="Evaluation"
        description="Generate test cases from your uploaded Knowledge sources or upload a CSV, then grade live OpenRouter answers."
        actions={<ActionLink href="/workspace/">Go-live readiness</ActionLink>}
      />
      <div className="pd-grid pd-overview-grid">
        <Card>
          <div className="pd-card-heading">
            <div>
              <Heading>Test set</Heading>
              <p>{workspace.tests.length} cases</p>
            </div>
            <Icon name="check" />
          </div>
          <div className="pd-actions">
            <Button variant="secondary" disabled={generating} onClick={() => void handleGenerate()}>
              {generating ? "Generating..." : "Generate from sources"}
            </Button>
            <label className="pd-file-button">
              Upload CSV
              <Input
                type="file"
                className="sr-only"
                accept=".csv,text/csv"
                onChange={(event) => {
                  void upload(event.currentTarget.files?.[0]);
                  event.currentTarget.value = "";
                }}
              />
            </label>
          </div>
          <p className="pd-muted pd-space-top">
            Click <b>Generate from sources</b> to create questions directly from your Knowledge
            files, or upload a CSV with columns <code>question,expected</code>.
          </p>
          {error && <Notice tone="red">{error}</Notice>}
          <p role="status" className="pd-feedback">
            {message}
          </p>
          {workspace.tests.length ? (
            <div className="pd-eval-table" role="table" aria-label="Test cases">
              <div className="pd-eval-head" role="row">
                <span role="columnheader">Question</span>
                <span role="columnheader">Expected keyword</span>
              </div>
              {workspace.tests.map((test, index) => (
                <div role="row" key={`${index}-${test.question}`}>
                  <span role="cell">{test.question}</span>
                  <span role="cell">{test.expected || "—"}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="pd-empty">
              <Icon name="check" />
              <Heading level={3}>No test cases yet</Heading>
              <p>
                Click &ldquo;Generate from sources&rdquo; to auto-create questions from your
                uploaded Knowledge files.
              </p>
            </div>
          )}
        </Card>
        <Card>
          <div className="pd-card-heading">
            <div>
              <Heading>Go-live gate</Heading>
              <p>Live evaluation against OpenRouter</p>
            </div>
            <Chip
              tone={
                workspace.evaluation === "Pass"
                  ? "green"
                  : workspace.evaluation === "Fail"
                    ? "red"
                    : workspace.evaluation === "Override"
                      ? "amber"
                      : "neutral"
              }
            >
              {workspace.evaluation}
            </Chip>
          </div>
          <ul className="pd-rows pd-activity">
            <li>
              <span>Sources ready</span>
              <b className="pd-mono">{workspace.sources.length}</b>
            </li>
            <li>
              <span>Pass threshold</span>
              <b className="pd-mono">&ge; 70%</b>
            </li>
            <li>
              <span>Test cases loaded</span>
              <b className="pd-mono">{workspace.tests.length}</b>
            </li>
          </ul>
          <Button
            className="pd-space-top"
            disabled={!workspace.tests.length || running}
            onClick={() => void run()}
          >
            {running ? "Running evaluation..." : "Run evaluation"}
          </Button>
          {scores && (
            <div className="pd-scores">
              <div>
                <small>Correctness</small>
                <b>{scores.correctness}%</b>
              </div>
              <div>
                <small>Refusal</small>
                <b>{scores.refusal}%</b>
              </div>
              <div>
                <small>Citations</small>
                <b>{scores.citations}%</b>
              </div>
            </div>
          )}
          {results.length > 0 && (
            <ul className="pd-rows pd-activity pd-space-top">
              {results.map((r, idx) => (
                <li key={idx}>
                  <span>{r.question}</span>
                  <Chip tone={r.passed ? "green" : "red"}>{r.passed ? "Pass" : "Fail"}</Chip>
                </li>
              ))}
            </ul>
          )}
          {workspace.evaluation === "Fail" && (
            <div className="pd-space-top">
              <Disclosure trigger="Review override" title="Manual evaluation override">
                <p>Mark evaluation as overridden to allow taking this workspace live.</p>
                <label className="pd-checkbox">
                  <Input
                    type="checkbox"
                    checked={acknowledged}
                    onChange={(event) => setAcknowledged(event.target.checked)}
                  />{" "}
                  I have reviewed the evaluation results
                </label>
                <Button
                  disabled={!acknowledged}
                  onClick={() =>
                    update((item) => ({
                      ...item,
                      evaluation: "Override",
                      activity: ["Evaluation overridden manually", ...item.activity],
                    }))
                  }
                >
                  Confirm override
                </Button>
              </Disclosure>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
