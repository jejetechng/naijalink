"use client";

import { useEffect, useState } from "react";
import { createClient } from "@supabase/supabase-js";

const ADMIN_EMAIL = "jejelowosebastian05@gmail.com";
const ANALYTICS_URL = "https://vercel.com/jejetechng/naijalink/analytics";

type Stats = {
  registered_users: number;
  users_ever_signed_in: number;
  sign_ins_30_days: number;
  recent_sign_ins: { signed_in_at: string }[];
  published_jobs: number;
  published_services: number;
  published_businesses: number;
};

export default function AdminDashboard() {
  const [status, setStatus] = useState("Checking administrator access…");
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !key) { setStatus("The dashboard could not connect to its database."); return; }
    const client = createClient(url, key);
    client.auth.getUser().then(async ({ data, error }) => {
      if (error || !data.user) { setStatus("Please sign in to your NaijaLink administrator account on the homepage, then open this page again."); return; }
      if ((data.user.email || "").toLowerCase() !== ADMIN_EMAIL) { setStatus("Access denied. This account is not an administrator."); return; }
      const { data: result, error: statsError } = await client.rpc("naijalink_admin_stats");
      if (statsError) setStatus("Could not load dashboard data: " + statsError.message);
      else { setStats(result as Stats); setStatus(""); }
    });
    return () => { void client.auth.getSession(); };
  }, []);

  const card = (label: string, value: number | undefined) => (
    <article key={label} style={{ background: "#fff", border: "1px solid #e4e9e2", borderRadius: 12, padding: 22 }}>
      <div style={{ color: "#65756b", fontSize: 13, fontWeight: 700 }}>{label}</div>
      <div style={{ color: "#073d2c", fontSize: 34, fontWeight: 800, marginTop: 8 }}>{value ?? "—"}</div>
    </article>
  );

  return <main style={{ minHeight: "100vh", background: "#f5f7f1", color: "#15271f", padding: "32px max(5vw,20px)", fontFamily: "Arial,sans-serif" }}>
    <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 35 }}>
      <div><a href="/" style={{ color: "#087b4b", fontWeight: 800, textDecoration: "none" }}>← NaijaLink</a><h1 style={{ color: "#073d2c", marginBottom: 5 }}>Admin dashboard</h1><p style={{ color: "#65756b", marginTop: 0 }}>Private overview of NaijaLink activity</p></div>
      <a href={ANALYTICS_URL} target="_blank" rel="noreferrer" style={{ background: "#087b4b", color: "#fff", borderRadius: 8, padding: "13px 17px", fontWeight: 700, textDecoration: "none" }}>Open visitor analytics ↗</a>
    </header>
    {status ? <p role="status" style={{ background: "#fff", borderRadius: 10, padding: 20 }}>{status}</p> : stats && <>
      <p style={{ color: "#65756b", fontSize: 13 }}>Account totals and activity recorded by NaijaLink. Sign-in history starts when this update is deployed.</p>
      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 14, marginTop: 22 }}>
        {card("Registered accounts", stats.registered_users)}
        {card("Accounts with a recorded sign-in", stats.users_ever_signed_in)}
        {card("Sign-ins recorded (30 days)", stats.sign_ins_30_days)}
        {card("Published jobs", stats.published_jobs)}
        {card("Published services", stats.published_services)}
        {card("Verified businesses published", stats.published_businesses)}
      </section>
      <section style={{ background: "#fff", border: "1px solid #e4e9e2", borderRadius: 12, padding: 22, marginTop: 22 }}>
        <h2 style={{ color: "#073d2c", fontSize: 18 }}>Recent sign-ins</h2>
        {stats.recent_sign_ins.length ? <ol>{stats.recent_sign_ins.map((entry, i) => <li key={i} style={{ padding: "8px 0" }}>{new Date(entry.signed_in_at).toLocaleString()}</li>)}</ol> : <p style={{ color: "#65756b" }}>No sign-in events have been recorded yet. New successful sign-ins will appear here.</p>}
      </section>
      <p style={{ color: "#65756b", fontSize: 12, marginTop: 20 }}>Visitor and page-view totals are provided by Vercel Analytics. Use the button above to view them.</p>
    </>}
  </main>;
}
