import { redirect } from "next/navigation";

/** Legacy path — admin login is unlisted at /admin/login. */
export default function LegacyAdminLoginRedirect() {
  redirect("/admin/login");
}
