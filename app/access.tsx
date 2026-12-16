import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

export function Brand() {
  return <Link className="brand" href="/">
    <Image src="/brand/codexa-logo.png" alt="" width={40} height={40} priority />
    <span>CODEXA <strong>INTERN</strong></span>
  </Link>;
}

export function Access({ title, children }: { title: string; children: React.ReactNode }) {
  return <main className="access panel">
    <Brand />
    <h1>{title}</h1>
    {children}
    <a className="text-link" href="mailto:internship@codxa-agency.online">
      Contact internship support <ArrowRight size={16} aria-hidden />
    </a>
  </main>;
}
