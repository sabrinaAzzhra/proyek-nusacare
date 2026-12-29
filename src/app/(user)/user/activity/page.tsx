import { redirect } from "next/navigation";

export default function UserActivityRedirect() {
  redirect("/app/activity");
}
