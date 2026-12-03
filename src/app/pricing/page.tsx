import type { Metadata } from "next";
import "../../landing/landing.css";
import "./pricing.css";
import PricingClient from "./PricingClient";

export const metadata: Metadata = {
  title: "Pricing | Pynora",
  description: "Simple, predictable plans for Nigerian organisations.",
};

export default function PricingPage() {
  return <PricingClient />;
}
