import { notFound } from "next/navigation";
import Api from "../../../product/Api";
import Evaluation from "../../../product/Evaluation";
import Knowledge from "../../../product/Knowledge";
import Playground from "../../../product/Playground";
import SecondaryScreens from "../../../product/SecondaryScreens";
import { screens } from "../../../product/routes";

const routes = screens.filter(({ id }) => id !== "overview");
export const dynamicParams = false;

export function generateStaticParams() {
  return routes.map(({ id }) => ({ screen: id }));
}

export async function generateMetadata({ params }: { params: Promise<{ screen: string }> }) {
  const { screen } = await params;
  return { title: `${routes.find(({ id }) => id === screen)?.label ?? "Workspace"} · Pynora` };
}

export default async function WorkspaceScreen({ params }: { params: Promise<{ screen: string }> }) {
  const { screen } = await params;
  switch (screen) {
    case "knowledge":
      return <Knowledge />;
    case "playground":
      return <Playground />;
    case "api":
      return <Api />;
    case "evaluation":
      return <Evaluation />;
    case "assistant":
    case "pii":
    case "usage":
    case "members":
    case "list":
      return <SecondaryScreens screen={screen} />;
    default:
      notFound();
  }
}
