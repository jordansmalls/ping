import { notFound, redirect } from "next/navigation";
import PingApp from "@/components/ping-app";
import { createClient } from "@/lib/supabase/server";
import { fromRow } from "@/lib/profile";
export const dynamic = "force-dynamic";
const routes = [
  "/",
  "/home",
  "/signup",
  "/login",
  "/onboarding/contact",
  "/onboarding/message",
];
export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const path = "/" + (slug || []).join("/");
  if (!routes.includes(path)) notFound();
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();
  if (
    authError &&
    authError.name !== "AuthSessionMissingError" &&
    authError.status !== 401 &&
    authError.status !== 403
  )
    throw new Error("Unable to reach sign-in. Please try again.");
  if (!user) {
    if (!["/signup", "/login"].includes(path)) redirect("/signup");
    return <PingApp initialProfile={null} />;
  }
  const { data, error } = await supabase
    .from("profiles")
    .select("id,username,contact_email,email_subject,email_message,created_at")
    .eq("id", user.id)
    .single();
  if (error || !data)
    throw new Error("Your profile could not be loaded. Please retry.");
  const profile = fromRow(data, user.email || "");
  {
    if (profile.complete && path !== "/home") redirect("/home");
    if (!profile.complete) {
      const next = profile.contact_email
        ? "/onboarding/message"
        : "/onboarding/contact";
      if (
        path !== next &&
        !(profile.contact_email && path === "/onboarding/contact")
      )
        redirect(next);
    }
  }
  return <PingApp key={user.id} initialProfile={profile} />;
}
