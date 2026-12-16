import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/orbitron";
import "./globals.css";

export const metadata: Metadata = {
  title: "CodeXa Intern",
  description: "CodeXa Agency’s intern learning and development workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
