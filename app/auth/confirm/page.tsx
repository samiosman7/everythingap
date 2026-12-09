import { redirect } from "next/navigation";

export default function LegacyConfirmPage() {
  redirect("/sign-in?reason=expired-link");
}
