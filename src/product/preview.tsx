"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import { API_V1_BASE, apiFetch } from "../lib/api";
import { getAuthToken } from "../lib/auth";

export const organisation = "Pynora";
export const question = "What does our uploaded document say?";
export const sampleSource = "Uploaded source";
export const samplePage = 1;
export const samplePassage = "";
export const sampleAnswer = "";
export const config = {
  fileMB: 10,
  queries: 1000,
  storageMB: 100,
  cases: 20,
  correctness: 85,
  refusal: 90,
};

export type Source = {
  id: string;
  name: string;
  type: string;
  status: "Uploaded" | "Processing" | "Ready" | "Failed";
  size: number;
  reason?: string;
  piiTokens?: string[];
};
type Policy = "Mask" | "Block file" | "Allow";
export type TestCase = { question: string; expected: string };
export type Citation = {
  source_id: string;
  source_name: string;
  page?: number | null;
  excerpt: string;
};
export type ChatResult = {
  workspace_id: string;
  answer: string;
  supported: boolean;
  model?: string | null;
  citations: Citation[];
};
export type Workspace = {
  id: string;
  name: string;
  status: "Draft" | "Live" | "Paused";
  sources: Source[];
  policy: Policy;
  reviewed: boolean;
  evaluation: "Not run" | "Pass" | "Fail" | "Override";
  keys: { id: string; label: string; suffix: string; calls: number }[];
  queries: number;
  tokens: number;
  storage: number;
  assistant: {
    name: string;
    instructions: string;
    tone: string;
    topics: string;
    noAnswer: string;
    language: string;
  };
  versions: number;
  tests: TestCase[];
  activity: string[];
};

type BackendWorkspace = {
  id: string;
  name: string;
  status: "Draft" | "Live" | "Paused";
  policy: "Mask" | "Block" | "Allow";
  assistant: { name: string; instructions: string; no_answer: string };
  queries_used: number;
  storage_mb: number;
  evaluation_status: string;
  reviewed: boolean;
  sources: {
    id: string;
    name: string;
    type: string;
    size_mb: number;
    status: "Uploaded" | "Processing" | "Ready" | "Failed";
    reason?: string | null;
    pii_tokens: string[];
  }[];
  api_keys: { id: string; name: string; prefix: string; created_at: string }[];
  members: { id: string; name: string; email: string; role: string; status: string }[];
  activity: string[];
};

function mapBackendWorkspace(b: BackendWorkspace): Workspace {
  const evalStatus: Workspace["evaluation"] =
    b.evaluation_status === "Pass" ||
    b.evaluation_status === "Override" ||
    (b.evaluation_status.includes("passed") && !b.evaluation_status.startsWith("0/"))
      ? b.evaluation_status === "Override"
        ? "Override"
        : "Pass"
      : b.evaluation_status === "Not run"
        ? "Not run"
        : "Fail";
  return {
    id: b.id,
    name: b.name,
    status: b.status,
    sources: b.sources.map((s) => ({
      id: s.id,
      name: s.name,
      type: s.type,
      status: s.status,
      size: s.size_mb,
      reason: s.reason ?? undefined,
      piiTokens: s.pii_tokens,
    })),
    policy: b.policy === "Block" ? "Block file" : b.policy,
    reviewed: b.reviewed,
    evaluation: evalStatus,
    keys: b.api_keys.map((k) => ({
      id: k.id,
      label: k.name,
      suffix: k.prefix,
      calls: 0,
    })),
    queries: b.queries_used,
    tokens: 0,
    storage: b.storage_mb,
    assistant: {
      name: b.assistant.name,
      instructions: b.assistant.instructions,
      tone: "Direct and clear",
      topics: "",
      noAnswer: b.assistant.no_answer,
      language: "English",
    },
    versions: 1,
    tests: [],
    activity: b.activity,
  };
}

const emptyWorkspace: Workspace = {
  id: "default",
  name: "Primary workspace",
  status: "Draft",
  sources: [],
  policy: "Mask",
  reviewed: false,
  evaluation: "Not run",
  keys: [],
  queries: 0,
  tokens: 0,
  storage: 0,
  assistant: {
    name: "Workspace assistant",
    instructions: "Answer using only verified workspace sources and cite the source.",
    tone: "Direct and clear",
    topics: "",
    noAnswer: "I could not find a supported answer in the uploaded workspace sources.",
    language: "English",
  },
  versions: 1,
  tests: [],
  activity: [],
};

export type EvalResultItem = {
  question: string;
  passed: boolean;
  answer: string;
  model?: string | null;
};
export type EvalRunResult = {
  workspace_id: string;
  passed: number;
  total: number;
  correctness: number;
  refusal: number;
  citations_rate: number;
  status: string;
  results: EvalResultItem[];
};
type PreviewContext = {
  workspace: Workspace;
  workspaces: Workspace[];
  choose: (id: string) => void;
  update: (change: (item: Workspace) => Workspace, target?: string) => void;
  members: { email: string; name: string; role: "Owner" | "Admin" | "Member"; pending?: boolean }[];
  invite: (email: string, role: "Admin" | "Member") => void;
  refresh: () => Promise<void>;
  uploadSource: (file: File) => Promise<Source>;
  deleteSource: (sourceId: string) => Promise<void>;
  sendChat: (questionText: string) => Promise<ChatResult>;
  createKey: (name: string) => Promise<string>;
  deleteKey: (keyId: string) => Promise<void>;
  generateEvalCases: () => Promise<TestCase[]>;
  runEvaluation: (cases: TestCase[]) => Promise<EvalRunResult>;
  searchWorkspace: (queryText: string) => Promise<{ workspace_id: string; results: Citation[] }>;
};

const Preview = createContext<PreviewContext | null>(null);

export default function PreviewProvider({ children }: { children: ReactNode }) {
  const [workspaces, setWorkspaces] = useState<Workspace[]>([emptyWorkspace]);
  const [id, choose] = useState("default");
  const idRef = useRef(id);
  idRef.current = id;
  const [members, setMembers] = useState<PreviewContext["members"]>([]);

  const refresh = useCallback(async () => {
    try {
      const list = await apiFetch<BackendWorkspace[]>("/workspaces");
      if (list.length > 0) {
        setWorkspaces(list.map(mapBackendWorkspace));
        const active = list.find((w) => w.id === idRef.current) ?? list[0];
        if (active.id !== idRef.current) {
          choose(active.id);
        }
        setMembers(
          active.members.map((m) => ({
            email: m.email,
            name: m.name,
            role: (m.role === "Owner" || m.role === "Admin" ? m.role : "Member") as
              | "Owner"
              | "Admin"
              | "Member",
          })),
        );
      }
    } catch {
      // Backend offline fallback keeps empty workspace ready
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const workspace = workspaces.find((item) => item.id === id) ?? workspaces[0];

  function update(change: (item: Workspace) => Workspace, target = id) {
    setWorkspaces((items) =>
      items.map((item) => {
        if (item.id !== target) return item;
        const next = change(item);
        void apiFetch(`/workspaces/${target}`, {
          method: "PATCH",
          body: JSON.stringify({
            status: next.status,
            policy: next.policy === "Block file" ? "Block" : next.policy,
            reviewed: next.reviewed,
            evaluation_status: next.evaluation,
            assistant: {
              name: next.assistant.name,
              instructions: next.assistant.instructions,
              no_answer: next.assistant.noAnswer,
            },
          }),
        }).catch(() => {});
        return next;
      }),
    );
  }

  async function uploadSource(file: File): Promise<Source> {
    const form = new FormData();
    form.append("file", file);
    const token = getAuthToken();
    const res = await fetch(`${API_V1_BASE}/workspaces/${workspace.id}/sources`, {
      method: "POST",
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
      body: form,
    });
    if (!res.ok) {
      throw new Error(`Upload failed (${res.status})`);
    }
    const created = (await res.json()) as BackendWorkspace["sources"][number];
    await refresh();
    return {
      id: created.id,
      name: created.name,
      type: created.type,
      status: created.status,
      size: created.size_mb,
      reason: created.reason ?? undefined,
      piiTokens: created.pii_tokens,
    };
  }

  async function deleteSource(sourceId: string): Promise<void> {
    await apiFetch(`/workspaces/${workspace.id}/sources/${sourceId}`, {
      method: "DELETE",
    });
    await refresh();
  }

  async function sendChat(questionText: string): Promise<ChatResult> {
    const result = await apiFetch<ChatResult>(`/workspaces/${workspace.id}/chat`, {
      method: "POST",
      body: JSON.stringify({ question: questionText }),
    });
    await refresh();
    return result;
  }

  function invite(email: string, role: "Admin" | "Member") {
    setMembers((items) =>
      items.some((item) => item.email === email)
        ? items
        : [...items, { email, name: email, role }],
    );
    void apiFetch(`/workspaces/${workspace.id}/members`, {
      method: "POST",
      body: JSON.stringify({ name: email.split("@")[0], email, role }),
    })
      .then(() => refresh())
      .catch(() => {});
  }

  async function createKey(name: string): Promise<string> {
    const created = await apiFetch<{ secret: string }>(`/workspaces/${workspace.id}/keys`, {
      method: "POST",
      body: JSON.stringify({ name }),
    });
    await refresh();
    return created.secret;
  }

  async function deleteKey(keyId: string): Promise<void> {
    await apiFetch(`/workspaces/${workspace.id}/keys/${keyId}`, {
      method: "DELETE",
    });
    await refresh();
  }

  async function generateEvalCases(): Promise<TestCase[]> {
    const items = await apiFetch<{ question: string; expected_keyword: string }[]>(
      `/workspaces/${workspace.id}/evaluate/generate`,
      { method: "POST" },
    );
    const mapped = items.map((i) => ({ question: i.question, expected: i.expected_keyword }));
    update((w) => ({ ...w, tests: mapped, evaluation: "Not run" }));
    return mapped;
  }

  async function runEvaluation(cases: TestCase[]): Promise<EvalRunResult> {
    const res = await apiFetch<EvalRunResult>(`/workspaces/${workspace.id}/evaluate`, {
      method: "POST",
      body: JSON.stringify({
        cases: cases.map((c) => ({ question: c.question, expected_keyword: c.expected })),
      }),
    });
    await refresh();
    return res;
  }

  async function searchWorkspace(queryText: string) {
    return apiFetch<{ workspace_id: string; results: Citation[] }>(
      `/workspaces/${workspace.id}/search`,
      {
        method: "POST",
        body: JSON.stringify({ query: queryText, limit: 4 }),
      },
    );
  }

  return (
    <Preview.Provider
      value={{
        workspace,
        workspaces,
        choose,
        update,
        members,
        invite,
        refresh,
        uploadSource,
        deleteSource,
        sendChat,
        createKey,
        deleteKey,
        generateEvalCases,
        runEvaluation,
        searchWorkspace,
      }}
    >
      {children}
    </Preview.Provider>
  );
}

export function usePreview() {
  const state = useContext(Preview);
  if (!state) throw new Error("PreviewProvider is required.");
  return state;
}

export function readiness(workspace: Workspace) {
  return [
    {
      label: "Sources ready",
      ready:
        workspace.sources.length > 0 &&
        workspace.sources.every((source) => source.status === "Ready"),
      href: "/workspace/knowledge/",
    },
    { label: "PII reviewed", ready: workspace.reviewed, href: "/workspace/pii/" },
    {
      label: "Evaluation passed",
      ready: workspace.evaluation === "Pass" || workspace.evaluation === "Override",
      href: "/workspace/evaluation/",
    },
    { label: "API key created", ready: workspace.keys.length > 0, href: "/workspace/api/" },
  ];
}
