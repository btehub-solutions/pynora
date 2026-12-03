export const screens = [
  { id: "overview", label: "Overview", icon: "grid", href: "/workspace/" },
  { id: "knowledge", label: "Knowledge", icon: "files", href: "/workspace/knowledge/" },
  { id: "assistant", label: "Assistant", icon: "sliders", href: "/workspace/assistant/" },
  { id: "playground", label: "Playground", icon: "chat", href: "/workspace/playground/" },
  { id: "evaluation", label: "Evaluation", icon: "check", href: "/workspace/evaluation/" },
  { id: "api", label: "API", icon: "code", href: "/workspace/api/" },
  { id: "usage", label: "Usage", icon: "chart", href: "/workspace/usage/" },
  { id: "members", label: "Members", icon: "users", href: "/workspace/members/" },
  { id: "pii", label: "PII policy", icon: "shield", href: "/workspace/pii/" },
  { id: "list", label: "All workspaces", icon: "folder", href: "/workspace/list/" },
] as const;

export type ScreenId = (typeof screens)[number]["id"];
