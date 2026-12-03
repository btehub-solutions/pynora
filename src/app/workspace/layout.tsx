import type { ReactNode } from "react";
import WorkspaceShell from "../../product/WorkspaceShell";
import "../../product/product.css";

export const metadata = { title: "Workspace preview · Pynora" };

export default function WorkspaceLayout({ children }: { children: ReactNode }) {
  return <WorkspaceShell>{children}</WorkspaceShell>;
}
