// Fictional source material for the public pilot preview, not customer data.
export const pilotExample = {
  question: "Which travel expenses can I claim?",
  document: "Travel & expenses policy",
  page: 4,
  answer:
    "Claim transport and accommodation for approved work trips. Attach receipts to your expense claim.",
  citedSentence: "Transport and accommodation are reimbursable for approved work trips.",
  supportingSentence: "Claims must include receipts.",
  relatedFiles: [
    { name: "Staff handbook", type: "DOCX" },
    { name: "Reimbursement categories", type: "CSV" },
  ],
} as const;
