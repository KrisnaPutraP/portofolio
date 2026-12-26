import Link from "next/link";
import { colors } from "@/content";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main
      style={{
        display: "grid",
        placeContent: "center start",
        minHeight: "100svh",
        padding: "32px clamp(20px, 4.45cqw, 64px)",
        background: colors.orange,
        fontSize: 22,
      }}
    >
      <h1 style={{ fontSize: "min(45cqw, 60svh)", lineHeight: 1, fontWeight: 900 }}>404</h1>
      <p>There is no page at this address.</p>
      <Link href="/" style={{ fontWeight: 700 }}>
        Go to the home page
      </Link>
    </main>
  );
}
