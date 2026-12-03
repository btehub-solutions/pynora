import Link from "next/link";
import { notFound } from "next/navigation";
import { Brand, Card, Heading, Notice } from "../../../product/ui";
import "../../../product/product.css";

const documents = {
  terms: {
    title: "Terms of service",
    intro: "Draft outline for review. These are not the terms of a live service.",
    sections: [
      [
        "Access",
        "The design preview uses a fictional organisation. It doesn’t create an account, provision an API key, or accept a booking.",
      ],
      [
        "Data rights",
        "Use only fictional examples here. In the live service, organisations must have the right to use the data they submit.",
      ],
    ],
  },
  privacy: {
    title: "Privacy & processing locations",
    intro:
      "Draft outline for review. No production processing locations are confirmed on this page.",
    sections: [
      [
        "Design preview",
        "Preview interactions are processed in the browser and reset when you reload. Do not enter real credentials, personal information, or documents.",
      ],
      [
        "Product policy",
        "Your data is never used to train anyone else’s AI. The pilot specifies default masking before indexing and scoped access to workspaces.",
      ],
      [
        "Processing locations",
        "Before launch, the approved privacy notice and DPA must identify processing countries and subprocessors. This preview does not imply local processing or certification.",
      ],
    ],
  },
  "acceptable-use": {
    title: "Acceptable use",
    intro: "Draft outline for review, not a live acceptable-use agreement.",
    sections: [
      [
        "Use authorised data",
        "Use only data you have the right to use and avoid submitting sensitive materials into the preview.",
      ],
      [
        "Respect access controls",
        "Do not share workspace keys or use the service to access data outside your workspace.",
      ],
    ],
  },
  dpa: {
    title: "Data processing agreement",
    intro: "Download the draft outline for review. It is not an executed agreement.",
    sections: [
      [
        "Required before launch",
        "Confirm processing locations, subprocessors, roles, retention, deletion, and support for data-subject requests before any customer data is processed.",
      ],
    ],
  },
} as const;

export const dynamicParams = false;
export function generateStaticParams() {
  return Object.keys(documents).map((document) => ({ document }));
}

export default async function LegalPage({ params }: { params: Promise<{ document: string }> }) {
  const { document } = await params;
  if (!Object.prototype.hasOwnProperty.call(documents, document)) notFound();
  const content = documents[document as keyof typeof documents];
  return (
    <div className="pd pd-legal">
      <header className="pd-pilot-header">
        <Brand />
        <Link href="/workspace/">Workspace preview</Link>
      </header>
      <main className="pd-reading">
        <p className="pd-eyebrow">PYNORA / LEGAL PREVIEW</p>
        <Heading level={1}>{content.title}</Heading>
        <Notice tone="amber">{content.intro}</Notice>
        <Card>
          {content.sections.map(([title, copy]) => (
            <section key={title}>
              <Heading>{title}</Heading>
              <p>{copy}</p>
            </section>
          ))}
        </Card>
        {document === "dpa" && (
          <Link
            className="pd-action-link pd-action-primary"
            href="/pynora-dpa-preview.txt"
            download
          >
            Download draft DPA outline
          </Link>
        )}
        <nav className="pd-actions" aria-label="Legal pages">
          {Object.entries(documents).map(([key, value]) => (
            <Link key={key} href={`/legal/${key}/`}>
              {value.title}
            </Link>
          ))}
        </nav>
      </main>
    </div>
  );
}
