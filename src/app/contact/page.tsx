import type { Metadata } from "next";
import "../../landing/landing.css";
import "./contact.css";
import ContactClient from "./ContactClient";

export const metadata: Metadata = {
  title: "Get in touch | Pynora",
  description: "Contact the Pynora team for private knowledge workspaces, support, and pilot access.",
};

export default function ContactPage() {
  return <ContactClient />;
}
