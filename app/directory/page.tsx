"use client";
import './directory.css';
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

type Business = {
  source_record_id: string;
  name: string;
  category: string;
  city: string;
  state: string;
  address: string;
  phone: string;
  description: string;
  website_url: string;
};

const states = ["Abia","Adamawa","Akwa Ibom","Anambra","Bauchi","Bayelsa","Benue","Borno","Cross River","Delta","Ebonyi","Edo","Ekiti","Enugu","FCT","Gombe","Imo","Jigawa","Kaduna","Kano","Katsina","Kebbi","Kogi","Kwara","Lagos","Nasarawa","Niger","Ogun","Ondo","Osun","Oyo","Plateau","Rivers","Sokoto","Taraba","Yobe","Zamfara"];

export default function DirectoryPage() {
  const [data, setData] = useState<Business[]>([]);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
      setError("Supabase configuration is missing from this deployment.");
      setLoading(false);
      return;
    }

    const db = createClient(url, key);
    const loadBusinesses = async () => {
      try {
        const { data: rows, error: queryError } = await db
          .from("businesses")
          .select("source_record_id,name,category,city,state,address,phone,description,website_url")
          .eq("is_published", true)
          .eq("verification_status", "verified")
          .order("name")
          .limit(1000);

        if (queryError) {
          console.error("NaijaLink directory query failed:", queryError);
          setError(queryError.message);
        } else {
          setData((rows || []) as Business[]);
        }
      } catch (cause: unknown) {
        console.error("NaijaLink directory request failed:", cause);
        setError(cause instanceof Error ? cause.message : "Unknown request error");
      } finally {
        setLoading(false);
      }
    };

    void loadBusinesses();
  }, []);

  const cats = useMemo(() => [...new Set(data.map(x => x.category).filter(Boolean))].sort(), [data]);
  const cities = useMemo(() => [...new Set(data.filter(x => !state || x.state === state).map(x => x.city).filter(Boolean))].sort(), [data, state]);
  const filtered = useMemo(
    () => data.filter(x =>
      (!q || x.name.toLowerCase().includes(q.toLowerCase())) &&
      (!cat || x.category === cat) &&
      (!city || x.city === city) &&
      (!state || x.state === state)
    ),
    [data, q, cat, city, state]
  );

  return (
    <main className="dir">
      <header className="dirHead">
        <Link href="/" className="back">← NaijaLink home</Link>
        <div className="eyebrow">DISCOVER LOCAL BUSINESSES</div>
        <h1>Find the right business,<br /><em>right around Nigeria.</em></h1>
        <p>Explore businesses and services across all 36 states and the FCT.</p>
        <div className="search"><span>⌕</span><input aria-label="Search business names" placeholder="Search by business name..." value={q} onChange={e => setQ(e.target.value)} /></div>
      </header>
      <section className="dirBody">
        <div className="filters">
          <label>Category<select value={cat} onChange={e => setCat(e.target.value)}><option value="">All categories</option>{cats.map(x => <option key={x}>{x}</option>)}</select></label>
          <label>State<select value={state} onChange={e => { setState(e.target.value); setCity(""); }}><option value="">All states & FCT</option>{states.map(x => <option key={x}>{x}</option>)}</select></label>
          <label>City<select value={city} onChange={e => setCity(e.target.value)}><option value="">All cities</option>{cities.map(x => <option key={x}>{x}</option>)}</select></label>
          <button onClick={() => { setQ(""); setCat(""); setCity(""); setState(""); }}>Clear filters</button>
        </div>
        <div className="resultbar"><strong>{loading ? "Loading businesses…" : error ? "Directory unavailable" : `${filtered.length.toLocaleString()} businesses`}</strong><span>Public directory · No sign-in required</span></div>
        {loading && <div className="empty">Loading the business directory. Please wait…</div>}
        {!loading && error && <div className="empty"><strong>We couldn't load the businesses.</strong><br />{error}<br />Please check the deployment's Supabase connection and database permissions.</div>}
        {!loading && !error && data.length === 0 && <div className="empty">No published businesses were returned by Supabase.</div>}
        <div className="cards">{filtered.map(b => <article className="biz" key={b.source_record_id}>
          <div className="bizTop"><span className="tag">{b.category || "Business"}</span><small>#{b.source_record_id}</small></div>
          <h2>{b.name}</h2><p className="place">⌖ {b.city}{b.city && b.state ? ", " : ""}{b.state}</p>
          {b.description && <p className="desc">{b.description}</p>}
          {b.address && <p className="address">{b.address}</p>}
          <div className="bizLinks">{b.phone && <a className="phone" href={`tel:${b.phone}`}>☎ {b.phone}</a>}{b.website_url && <a href={b.website_url} target="_blank" rel="noreferrer">Website ↗</a>}</div>
        </article>)}</div>
        {!loading && !error && data.length > 0 && filtered.length === 0 && <div className="empty">No businesses match those filters. Try a different search.</div>}
      </section>
      <footer className="dirFoot">NaijaLink · Connecting Nigeria to local businesses</footer>
    </main>
  );
}
