import { redirect } from "next/navigation";

export default function UserReportRedirect() {
  redirect("/app/reports/new");
}
