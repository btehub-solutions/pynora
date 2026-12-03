import { notFound } from "next/navigation";
import DesignSystem from "../../DesignSystem";

export default function DesignSystemPreview() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <DesignSystem />;
}
