import Link from "next/link";
import PynoraMark from "./PynoraMark";

export default function PilotEntry({
  className,
  showMark = false,
  onNavigate,
}: {
  className: string;
  showMark?: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link href="/workspace/" className={`${className} pynora-pixel-arrow`} onNavigate={onNavigate}>
      <span>
        {showMark && (
          <span className="pynora-cta-mark" aria-hidden="true">
            <PynoraMark />
          </span>
        )}
        Explore the pilot
      </span>
    </Link>
  );
}
