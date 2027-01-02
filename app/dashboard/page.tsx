import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "./sign-out-button";

export default async function DashboardPage() {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();

  if (error || !data.user) {
    redirect("/login");
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <h1>G R O V E</h1>
        <SignOutButton />
      </header>

      <section className="dashboard-content">
        <p className="dashboard-label">PRIVATE DIGITAL WORLD</p>
        <h2>Welcome to Grove.</h2>
        <p>Signed in as {data.user.email}</p>

        <div className="development-notice">
          DASHBOARD — IN DEVELOPMENT
        </div>
      </section>
    </main>
  );
}
