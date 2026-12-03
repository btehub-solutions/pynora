"use client";

import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Button } from "../components/ui";
import { config, usePreview, type Citation } from "./preview";
import { ActionLink, Card, Chip, Disclosure, Heading, Icon, Input, Notice, PageIntro } from "./ui";

type Message = {
  id: string;
  prompt: string;
  supported: boolean;
  reply: string;
  model?: string | null;
  citations: Citation[];
  vote?: "up" | "down";
};

export default function Playground() {
  const { workspace, sendChat } = usePreview();
  const [messages, setMessages] = useState<Message[]>([]);
  const [prompt, setPrompt] = useState("");
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const stream = useRef<HTMLDivElement>(null);
  const paused = workspace.status === "Paused";
  const full = workspace.queries >= config.queries;

  useEffect(() => {
    if (stream.current && (pending || messages.length > 0)) {
      stream.current.scrollTop = stream.current.scrollHeight;
    }
  }, [pending, messages.length]);

  async function send(text: string) {
    const value = text.trim();
    if (!value || pending || paused || full) return;
    setError("");
    setPrompt("");
    setPending(value);
    try {
      const res = await sendChat(value);
      setMessages((items) => [
        ...items,
        {
          id: crypto.randomUUID(),
          prompt: value,
          supported: res.supported,
          reply: res.answer,
          model: res.model,
          citations: res.citations,
        },
      ]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach backend.");
    } finally {
      setPending("");
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(prompt);
  }

  return (
    <>
      <PageIntro
        title="Playground"
        description="Ask questions against your uploaded workspace sources and inspect live OpenRouter responses and citations."
        actions={<ActionLink href="/workspace/assistant/">Assistant settings</ActionLink>}
      />
      {paused && (
        <Notice tone="amber">
          Workspace paused. Resume it from the overview to send another query.
        </Notice>
      )}
      {full && (
        <Notice tone="red">
          Query quota reached. This workspace isn’t accepting new requests.
        </Notice>
      )}
      {error && <Notice tone="red">{error}</Notice>}
      <div className="pd-grid pd-play-grid">
        <Card className="pd-chat">
          <div className="pd-card-heading">
            <div className="pd-inline">
              <span className="pd-metric-icon" data-tone="violet">
                <Icon name="chat" />
              </span>
              <div>
                <Heading>{workspace.assistant.name}</Heading>
                <small>
                  {workspace.sources.length} sources · {workspace.policy} PII policy
                </small>
              </div>
            </div>
            <Chip tone={workspace.status === "Paused" ? "amber" : "green"}>
              {workspace.status}
            </Chip>
          </div>
          <div className="pd-stream" ref={stream} aria-live="polite">
            {messages.length === 0 && !pending && (
              <div className="pd-empty">
                <Icon name="chat" />
                <Heading level={3}>Ask your workspace</Heading>
                <p>
                  Send a question below to query OpenRouter with your uploaded knowledge sources.
                </p>
              </div>
            )}
            {messages.map((message) => (
              <div className="pd-message-pair" key={message.id}>
                <p className="pd-prompt">{message.prompt}</p>
                <div className="pd-reply">
                  <div className="pd-actions">
                    <Chip tone={message.supported ? "green" : "amber"}>
                      {message.supported ? "Grounded" : "General reply"}
                    </Chip>
                    {workspace.policy === "Mask" && <Chip tone="cyan">PII masked</Chip>}
                    {message.model && <Chip tone="neutral">{message.model}</Chip>}
                  </div>
                  <div className="pd-reply-body">
                    {message.reply
                      .split(/\n{2,}/)
                      .map((block) => block.trim())
                      .filter(Boolean)
                      .map((block, idx) => {
                        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean);
                        const isList = lines.length > 1 && lines.every((l) => /^[-•]\s+/.test(l));
                        if (isList) {
                          return (
                            <ul key={idx} className="pd-reply-list">
                              {lines.map((line, lineIdx) => (
                                <li key={lineIdx}>{line.replace(/^[-•]\s+/, "")}</li>
                              ))}
                            </ul>
                          );
                        }
                        return (
                          <p key={idx} className="pd-reply-paragraph">
                            {block}
                          </p>
                        );
                      })}
                  </div>
                  {message.citations.length > 0 && (
                    <div className="pd-actions">
                      {message.citations.map((cit, idx) => (
                        <Disclosure
                          key={`${cit.source_id}-${idx}`}
                          trigger={`${cit.source_name}${cit.page ? ` · p. ${cit.page}` : ""}`}
                          title="Cited passage"
                        >
                          <p className="pd-muted">
                            {cit.source_name}
                            {cit.page ? ` · Page ${cit.page}` : ""}
                          </p>
                          <blockquote>{cit.excerpt}</blockquote>
                        </Disclosure>
                      ))}
                    </div>
                  )}
                  <div className="pd-reply-foot">
                    <small className="pd-mono">
                      {message.citations.length} citation{message.citations.length === 1 ? "" : "s"}
                    </small>
                    <div className="pd-actions">
                      {(["up", "down"] as const).map((vote) => (
                        <Button
                          key={vote}
                          variant="ghost"
                          aria-pressed={message.vote === vote}
                          onClick={() =>
                            setMessages((items) =>
                              items.map((item) =>
                                item.id === message.id
                                  ? { ...item, vote: item.vote === vote ? undefined : vote }
                                  : item,
                              ),
                            )
                          }
                        >
                          {vote === "up" ? "Thumbs up" : "Thumbs down"}
                        </Button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {pending && (
              <div className="pd-message-pair">
                <p className="pd-prompt">{pending}</p>
                <p className="pd-reply pd-loading">Querying OpenRouter…</p>
              </div>
            )}
          </div>
          <div className="pd-composer">
            <form onSubmit={submit}>
              <Input
                type="text"
                placeholder="Ask a question about your uploaded files"
                aria-label="Question for the assistant"
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                disabled={paused || full || !!pending}
              />
              <Button type="submit" disabled={paused || full || !!pending || !prompt.trim()}>
                Send <Icon name="send" />
              </Button>
            </form>
          </div>
        </Card>
        <div className="pd-stack">
          <Card>
            <div className="pd-card-heading">
              <Heading>Safety layer</Heading>
              <Icon name="shield" />
            </div>
            <p className="pd-muted">
              {workspace.policy === "Mask"
                ? "Detected PII is masked before indexing and retrieval."
                : `Active policy: ${workspace.policy}.`}
            </p>
          </Card>
          <Card>
            <div className="pd-card-heading">
              <Heading>Sources</Heading>
              <Icon name="files" />
            </div>
            <p className="pd-muted">
              {workspace.sources.filter((source) => source.status === "Ready").length} ready of{" "}
              {workspace.sources.length} files
            </p>
            <ActionLink href="/workspace/knowledge/">Manage sources</ActionLink>
          </Card>
        </div>
      </div>
    </>
  );
}
