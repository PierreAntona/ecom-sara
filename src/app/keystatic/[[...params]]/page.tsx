import { notFound } from "next/navigation";
import { isKeystaticEnabled } from "@/lib/keystatic-access";
import KeystaticApp from "../keystatic";

export default function Page() {
  if (!isKeystaticEnabled()) notFound();
  return <KeystaticApp />;
}
