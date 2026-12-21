import Link from "next/link";
import { ChevronsUp } from "lucide-react";
export function Brand() {
  return (
    <Link href="/" className="brand" aria-label="Motor Empire — início">
      <span className="brand-symbol">
        <ChevronsUp size={27} />
      </span>
      <span>
        MOTOR<span className="brand-light">EMPIRE</span>
        <small>SUPREME TECH / AUTOMOTIVE TYCOON</small>
      </span>
    </Link>
  );
}
