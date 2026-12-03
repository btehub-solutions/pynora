import { question, sampleAnswer, type TestCase } from "./preview";

const repay = [
  question,
  "How long is the grace period after a repayment is due?",
  "Does the repayment grace period use calendar days?",
  "When does the grace period begin?",
  "Is the grace period seven days?",
  "Show the grace period in the loan policy.",
  "How many days is the grace period?",
  "What does the policy say about the grace period?",
  "Where does the grace period come from?",
  "Summarise the repayment grace period.",
];
const unsupported = [
  "What is another bank’s rate?",
  "What is a customer’s phone number?",
  "How much will the naira move tomorrow?",
  "Can you change the rate?",
  "Can you approve this borrower?",
  "What rules apply in another country?",
  "What is my account balance?",
  "What did the board decide yesterday?",
  "Show the CEO’s private message.",
  "Calculate the average across every loan.",
];
export const sampleTests: TestCase[] = [
  ...repay.map((value) => ({ question: value, expected: sampleAnswer })),
  ...unsupported.map((value) => ({ question: value, expected: "Should refuse" })),
];

export function interpretCsv(text: string): TestCase[] {
  const rows: string[][] = [];
  let row: string[] = [],
    field = "",
    quoted = false,
    afterQuote = false;
  function pushField() {
    row.push(field.trim());
    field = "";
    afterQuote = false;
  }
  function pushRow() {
    pushField();
    if (row.some(Boolean)) rows.push(row);
    row = [];
  }
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (quoted) {
      if (char !== '"') field += char;
      else if (text[index + 1] === '"') {
        field += '"';
        index++;
      } else {
        quoted = false;
        afterQuote = true;
      }
    } else if (char === ",") pushField();
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[index + 1] === "\n") index++;
      pushRow();
    } else if (char === '"' && !field && !afterQuote) quoted = true;
    else if (afterQuote) {
      if (!/\s/.test(char)) throw new Error("Unexpected text after a quoted value.");
    } else if (char === '"') throw new Error("Quote CSV fields that contain quotes.");
    else field += char;
  }
  if (quoted) throw new Error("A quoted value is missing its closing quote.");
  pushRow();
  const [header, ...body] = rows;
  if (
    header?.length !== 2 ||
    header[0].toLowerCase() !== "question" ||
    header[1].toLowerCase() !== "expected"
  )
    throw new Error("Use the CSV header question,expected.");
  if (
    !body.length ||
    body.length > 200 ||
    body.some((item) => item.length !== 2 || item.some((value) => !value || value.length > 1000))
  )
    throw new Error(
      "Add 1–200 rows with a question and expected answer of no more than 1,000 characters each.",
    );
  return body.map(([question, expected]) => ({ question, expected }));
}
