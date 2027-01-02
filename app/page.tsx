 "use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@supabase/supabase-js";

type Business = {
  source_record_id: number;
  name: string;
  category: string | null;
  city: string | null;
  state: string | null;
  address: string | null;
  phone: string | null;
  description: string | null;
  website_url: string | null;
};

type Listing = {
  id: string;
  title: string;
  description: string;
  category: string;
  location: string;
  listing_type: "service" | "job";
  contact_phone?: string | null;
  whatsapp_phone?: string | null;
  created_at?: string;
  employer_name?: string | null; employment_type?: string | null; salary_range?: string | null;
  experience_level?: string | null; education_level?: string | null; application_email?: string | null;
  application_phone?: string | null; application_whatsapp?: string | null; application_url?: string | null;
  application_deadline?: string | null; requirements?: string | null; poster_role?: string | null;
};

const states = [
  "All states", "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa",
  "Benue", "Borno", "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu",
  "FCT", "Gombe", "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi",
  "Kogi", "Kwara", "Lagos", "Nasarawa", "Niger", "Ogun", "Ondo", "Osun",
  "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba", "Yobe", "Zamfara"
];

const locations: Record<string, string[]> = {
  Lagos: ["All areas", "Ikeja", "Lekki", "Victoria Island", "Surulere", "Yaba", "Ajah", "Ikorodu", "Festac", "Agege"],
  FCT: ["All areas", "Abuja Municipal", "Gwarinpa", "Wuse", "Maitama", "Garki", "Kubwa", "Lugbe"],
  Ogun: ["All areas", "Abeokuta", "Sagamu", "Ijebu Ode", "Ota"],
  Rivers: ["All areas", "Port Harcourt", "Obio-Akpor", "Eleme"],
  Oyo: ["All areas", "Ibadan", "Ogbomosho", "Oyo"],
  Kano: ["All areas", "Kano Municipal", "Nassarawa", "Fagge"]
};


const seedJobs = [
  {
    title: "Receptionist",
    company: "The Label Store",
    location: "Surulere, Lagos",
    type: "Full-time · Entry level",
    deadline: "1 Feb 2027",
    description: "Welcome visitors, handle calls and enquiries, maintain visitor records and support daily reception administration. The advert requests OND, HND or a degree and completed NYSC; applicants should live in or around Surulere.",
    url: "https://www.hembarecruiter.com/job/3249/receptionist-at-the-label-store-pxqfg1"
  },
  {
    title: "Customer Service Executive",
    company: "AWARI Real Estate Limited",
    location: "Abule Egba, Lagos",
    type: "Full-time · On-site",
    deadline: "13 Jan 2027",
    description: "Support guests, tenants and property owners with enquiries, bookings, complaints and follow-ups. Requires OND, HND or a degree and 1–3 years of relevant experience. Salary: ₦120,000 monthly. Apply by emailing your CV with the role title as the subject to career@awarihomes.com.",
    url: "https://www.myjobnigeria.com/jobs/customer-service-executive-awari/"
  },
  {
    title: "Receptionist",
    company: "Talent Source Nigeria",
    location: "Lekki, Lagos",
    type: "Full-time · On-site",
    deadline: "10 Jan 2027",
    description: "Front-desk role for a hospitality brand, covering guest check-ins and check-outs, reservations and guest relations. The advert asks for front-desk experience and familiarity with hotel software and Microsoft Office.",
    url: "https://www.myjobnigeria.com/work-arrangement/on-site/page/4/"
  },
  {
    title: "Facility/Admin Assistant",
    company: "CLEEN Foundation",
    location: "Lagos",
    type: "Full-time",
    deadline: "8 Jan 2027",
    description: "Support office facilities, maintenance, supplies, vendors and records. Recent graduate with completed NYSC required; a related degree is an advantage. Salary not stated. Apply with a one-page application and CV (maximum 3 pages) to searchcommittee@cleen.org.",
    url: "https://cleen.org/wp-content/uploads/2026/12/VACANCY-FOR-FACILITY-AND-ADMIN-ASSISTANT-LAGOS-OFFICE.pdf"
  },
  {
    title: "Front Desk Officer",
    company: "STEM Kitchen Limited",
    location: "Wuse Zone 6, Abuja",
    type: "Full-time · Entry level",
    deadline: "30 Jan 2027",
    description: "Welcome guests, manage reservations and enquiries, coordinate orders, answer calls and support billing and customer records. Requires OND or HND in a related field. Apply by emailing your CV and cover letter to Stemkitchen840@gmail.com.",
    url: "https://www.myjobnigeria.com/jobs/front-desk-officer-stem-kitchen-limited/"
  },
  {
    title: "Customer Relationship Officer",
    company: "Food & Environment Consult",
    location: "Garki, Abuja",
    type: "Full-time · Field-based",
    deadline: "16 Jan 2027",
    description: "Engage clients, deliver compliance notices, document follow-ups and maintain records. Requires HND, BSc or equivalent and strong communication skills. Basic salary ₦100,000 monthly plus 2% commission on successful documented outcomes. Apply through the recruitment form in the original advert.",
    url: "https://www.myjobnigeria.com/jobs/customer-relationship-officer-food-environment-consult/"
  },
  {
    title: "Media Manager",
    company: "Castel Resources Consultancy Limited",
    location: "Port Harcourt, Rivers State",
    type: "Full-time · On-site",
    deadline: "31 Jan 2027",
    description: "Media strategy, content planning, production and communications role. The advert requests a relevant Bachelor's degree or HND and 3–5 years of experience. Salary not stated. Email your CV with “Media Manager” as the subject to castelhrjobs@gmail.com.",
    url: "https://www.myjobnigeria.com/jobs/media-manager-castel-resources/"
  },
  {
    title: "Customer Service Officer / Customer Care Representative",
    company: "Castel Resources Consultancy Limited",
    location: "Port Harcourt, Rivers State",
    type: "Full-time · Mid-level",
    deadline: "31 Jan 2027",
    description: "Handle customer enquiries and complaints across phone, email and social channels, record outcomes and follow up. Requires OND, HND or a degree in a related field and previous customer-service experience. Email your CV with the role title as the subject to castelhrjobs@gmail.com.",
    url: "https://www.myjobnigeria.com/jobs/customer-service-officer-castel/"
  },
  {
    title: "Computer Sales Officer",
    company: "Compovine Technologies Limited",
    location: "Ikeja, Lagos · Ibadan, Oyo · Port Harcourt, Rivers",
    type: "Full-time · 3 openings",
    deadline: "31 Jan 2027",
    description: "Three on-site sales vacancies across Lagos, Ibadan and Port Harcourt. The advert does not specify a qualification level or years of experience. Email your CV with “Computer Sales Officer” as the subject to hr@compovine.com.",
    url: "https://www.myjobnigeria.com/jobs/computer-sales-officer-compovine-technologies-156978/"
  },
  {
    title: "Customer Service Representative",
    company: "LEAM Consulting Limited",
    location: "Gate, Ibadan, Oyo State",
    type: "Full-time",
    deadline: "10 Jan 2027",
    description: "Welcome visitors, answer calls and messages, resolve customer complaints and maintain records. The previously researched advert states HND or BSc and relevant customer-service experience; salary reported as ₦70,000 monthly. Check the original advert for current application instructions.",
    url: "https://eltojobs.com/customer-service-representative-at-leam-consulting-limited-onsite-ibadan/"
  },
  {
    title: "Catering Management Trainee",
    company: "Sundry Foods",
    location: "Abuja / Onitsha (also Owerri)",
    type: "Contract · Trainee",
    deadline: "31 Jan 2027",
    description: "Training opportunity covering catering-site operations, customer service, stock management and team coordination. The previously researched advert requests a BSc or HND; check the original advert for full eligibility and application details.",
    url: "https://eltojobs.com/catering-management-trainee-at-sundry-foods-onsite-abuja-owerri-and-onitsha/"
  },
  {
    title: "Front Desk Officer / Hospital Receptionist",
    company: "MEV Specialist Hospital",
    location: "Wuse II, Abuja",
    type: "Full-time",
    deadline: "8 Jan 2027",
    description: "Register patients, manage appointments, answer enquiries and coordinate reception records. The previously researched advert requests a relevant BSc or HND and 1–2 years of experience. Check the original advert for application instructions.",
    url: "https://sabihire.com/jobs/front-desk-officer-hospital-receptionist-m-f7da5f10dbe8"
  }
];;;

const categories = [
  { icon: "🔧", name: "Repairs & Maintenance", hint: "Plumbers, electricians, AC" },
  { icon: "🧹", name: "Home Services", hint: "Cleaning, laundry, moving" },
  { icon: "💇", name: "Beauty & Wellness", hint: "Barbers, salons, makeup" },
  { icon: "🚗", name: "Auto Services", hint: "Mechanics, car wash, towing" },
  { icon: "🍲", name: "Food & Catering", hint: "Chefs, bakers, caterers" },
  { icon: "📸", name: "Creative & Events", hint: "Photo, video, decorators" },
  { icon: "💻", name: "Technology", hint: "Repairs, design, IT support" },
  { icon: "📚", name: "Lessons & Training", hint: "Tutors, coaches, classes" }
];

export default function Home() {
  const [db, setDb] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [items, setItems] = useState<Listing[]>([]);
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [businessQuery, setBusinessQuery] = useState("");
  const [businessCategory, setBusinessCategory] = useState("All categories");
  const [businessState, setBusinessState] = useState("Lagos");
  const [localServiceCategory, setLocalServiceCategory] = useState("All");
  const [localServiceQuery, setLocalServiceQuery] = useState("");
  const [localServiceState, setLocalServiceState] = useState("Lagos");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General");
  const [location, setLocation] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [whatsappPhone, setWhatsappPhone] = useState("");
  const [employerName, setEmployerName] = useState("");
  const [employmentType, setEmploymentType] = useState("Full-time");
  const [salaryRange, setSalaryRange] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Entry level");
  const [educationLevel, setEducationLevel] = useState("");
  const [applicationEmail, setApplicationEmail] = useState("");
  const [applicationPhone, setApplicationPhone] = useState("");
  const [applicationWhatsapp, setApplicationWhatsapp] = useState("");
  const [applicationUrl, setApplicationUrl] = useState("");
  const [applicationDeadline, setApplicationDeadline] = useState("");
  const [requirements, setRequirements] = useState("");
  const [posterRole, setPosterRole] = useState("Another employer or company");
  const [permissionConfirmed, setPermissionConfirmed] = useState(false);
  const [kind, setKind] = useState<"service" | "job">("service");
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedState, setSelectedState] = useState("All states");
  const [selectedArea, setSelectedArea] = useState("All areas");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "signup">("login");
  const [confirmationSent, setConfirmationSent] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [showAllJobs, setShowAllJobs] = useState(false);
  const [homepageJobCategory, setHomepageJobCategory] = useState("All categories");
  const [showAllBusinesses, setShowAllBusinesses] = useState(false);
  const [showAllServices, setShowAllServices] = useState(false);

  async function loadListings(client: any) {
    const { data, error } = await client.from("listings").select("id,title,description,category,location,listing_type,contact_phone,whatsapp_phone,created_at,employer_name,employment_type,salary_range,application_email,application_phone,application_whatsapp,application_url,application_deadline,requirements")
      .eq("status", "published").order("created_at", { ascending: false }).limit(150);
    if (error) setMsg(error.message);
    else setItems(data || []);
  }

  useEffect(() => {
    let cancelled = false;
    let unsubscribe = () => {};

    async function initialiseSupabase() {
      const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
      if (!url || !key) {
        setMsg("The Supabase public URL and anon key need to be set in Vercel.");
        return;
      }

      const client = createClient(url, key);
      setDb(client);
      client.auth.getSession().then(({ data }: any) => {
        if (!cancelled) setUser(data.session?.user ?? null);
      });
      const { data: listener } = client.auth.onAuthStateChange((_event: string, session: any) => {
        if (!cancelled) setUser(session?.user ?? null);
        // Email confirmation can return to this page with a new authenticated session.
        // Refresh listings after the auth callback completes so the first post-verification
        // view has the same contact details as a later sign-in.
        setTimeout(() => { if (!cancelled) void loadListings(client); }, 0);
      });
      unsubscribe = () => listener.subscription.unsubscribe();
      void loadListings(client);

      const businessFields = "source_record_id,name,category,city,state,address,phone,description,website_url";
      const businessQuery = () => client.from("businesses").select(businessFields)
        .eq("is_published", true).eq("state", "Lagos")
        .lt("source_record_id", 910001).order("name");

      // Show the first page of directory results as soon as it arrives, while
      // continuing to load the remaining records in the background. No records
      // are discarded: the same 1,000-business maximum and all 20 service rows
      // are retained, just delivered in smaller batches.
      const [firstBusinessPage, serviceResult] = await Promise.all([
        businessQuery().range(0, 99),
        client.from("businesses").select(businessFields).eq("is_published", true)
          .eq("state", "Lagos").gte("source_record_id", 910001)
          .lte("source_record_id", 910020).order("name").limit(20)
      ]);

      if (firstBusinessPage.error || serviceResult.error) {
        console.error("NaijaLink directory search failed:", firstBusinessPage.error?.message || serviceResult.error?.message);
      } else if (!cancelled) {
        setBusinesses([...(firstBusinessPage.data || []), ...(serviceResult.data || [])] as Business[]);

        for (let start = 100; start < 1000; start += 100) {
          const { data, error } = await businessQuery().range(start, start + 99);
          if (cancelled) break;
          if (error) {
            console.error("NaijaLink directory page failed:", error.message);
            break;
          }
          if (!data?.length) break;
          setBusinesses(current => [...current, ...(data as Business[])]);
          if (data.length < 100) break;
        }
      }
    }

    void initialiseSupabase();
    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, []);

  async function auth(mode: "signup" | "login") {
    if (!db) return;
    setConfirmationSent(false);
    const cleanEmail = email.trim();
    if (mode === "signup" && /@gmail\.co$/i.test(cleanEmail)) {
      setMsg("This Gmail address ends in @gmail.co, which is not the correct Gmail domain. Check whether it should end in @gmail.com, then try again.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setMsg("Please enter a complete, valid email address.");
      return;
    }
    setBusy(true);
    const result = mode === "signup"
      ? await db.auth.signUp({ email: cleanEmail, password })
      : await db.auth.signInWithPassword({ email: cleanEmail, password });
    if (!result.error && mode === "login" && result.data?.user) {
      await db.rpc("naijalink_log_sign_in");
    }
    if (result.error) {
      const errorText = result.error.message.toLowerCase();
      const isEmailRateLimit = mode === "signup" && (
        result.error.status === 429 ||
        errorText.includes("email rate limit") ||
        errorText.includes("rate limit exceeded")
      );
      setMsg(isEmailRateLimit
        ? "Email limit reached. We've temporarily reached our email sending limit. Please try again in about one hour."
        : result.error.message);
    } else if (mode === "signup" && !result.data?.session) {
      setConfirmationSent(true);
      setMsg("Your confirmation email has been sent. Open your inbox and tap the confirmation link from NaijaLink. If you do not see it, check Spam or Junk.");
    } else {
      setMsg(mode === "signup" ? "Your account has been created and you are signed in." : "You are signed in.");
    }
    setBusy(false);
  }

  async function postListing() {
    if (!user) {
      setMsg("Please sign in before publishing a listing.");
      document.getElementById("account")?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    if (!title.trim() || !description.trim() || !location.trim() || (kind === "service" && !contactPhone.trim()) || (kind === "job" && (!employerName.trim() || (!applicationEmail.trim() && !applicationPhone.trim() && !applicationWhatsapp.trim() && !applicationUrl.trim()) || !permissionConfirmed))) {
      setMsg(kind === "job" ? "Add the employer, at least one application contact or link, and confirm you have permission to advertise this vacancy." : "Please complete the title, location and description.");
      return;
    }
    setBusy(true);
    const { error } = await db.from("listings").insert({
      user_id: user.id, title: title.trim(), description: description.trim(),
      category, location: location.trim(), listing_type: kind, status: "published",
      contact_phone: kind === "service" ? contactPhone.trim() : null,
      whatsapp_phone: kind === "service" ? (whatsappPhone.trim() || null) : null,
      employer_name: kind === "job" ? employerName.trim() : null,
      employment_type: kind === "job" ? employmentType : null,
      salary_range: kind === "job" ? salaryRange.trim() || null : null,
      experience_level: kind === "job" ? experienceLevel : null,
      education_level: kind === "job" ? educationLevel.trim() || null : null,
      application_email: kind === "job" ? applicationEmail.trim() || null : null,
      application_phone: kind === "job" ? applicationPhone.trim() || null : null,
      application_whatsapp: kind === "job" ? applicationWhatsapp.trim() || null : null,
      application_url: kind === "job" ? applicationUrl.trim() || null : null,
      application_deadline: kind === "job" ? applicationDeadline || null : null,
      requirements: kind === "job" ? requirements.trim() || null : null,
      poster_role: kind === "job" ? posterRole : null
    });
    if (error) setMsg(error.message);
    else {
      setMsg("Your listing has been published.");
      setTitle(""); setDescription(""); setLocation(""); setContactPhone(""); setWhatsappPhone("");
      setEmployerName(""); setSalaryRange(""); setEducationLevel(""); setApplicationEmail(""); setApplicationPhone(""); setApplicationWhatsapp(""); setApplicationUrl(""); setApplicationDeadline(""); setRequirements(""); setPermissionConfirmed(false);
      await loadListings(db);
    }
    setBusy(false);
  }

  const shown = useMemo(() => items.filter((item) => {
    const matchesType = filter === "all" || item.listing_type === filter;
    const text = `${item.title} ${item.description} ${item.category} ${item.location}`.toLowerCase();
    const matchesSearch = !query.trim() || text.includes(query.toLowerCase().trim());
    const loc = item.location.toLowerCase();
    const matchesState = selectedState === "All states" || loc.includes(selectedState.toLowerCase());
    const matchesArea = selectedArea === "All areas" || loc.includes(selectedArea.toLowerCase());
    return matchesType && matchesSearch && matchesState && matchesArea;
  }), [items, filter, query, selectedState, selectedArea]);

  const serviceListings = shown.filter(item => item.listing_type === "service");

  function makeDirectoryLogo(name: string, category: string | null) {
  const cleanName = name.trim();
  const words = cleanName.split(/\\s+/).filter(Boolean);
  const initials = (words.length > 1 ? words[0][0] + words[1][0] : cleanName.slice(0, 2)).toUpperCase();
  let hash = 0;
  for (const char of cleanName + (category || "")) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  return { initials, hue: hash % 360, pattern: hash % 3 };
}

function chooseCategory(name: string) {
    setQuery(name.split(" ")[0]);
    setFilter("service");
    document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" });
  }

  return (
    <main>
      <div className="topline">Your neighbourhood. Your people. Your NaijaLink. <span>Made for Nigeria 🇳🇬</span></div>
      <header className="site-header">
        <a className="brand" href="#" aria-label="NaijaLink home"><img className="brand-logo-image" src="/naijalink-mark.svg" alt="" aria-hidden="true" /><span>Naija<span className="brand-green">Link</span><small>LOCAL SERVICES • JOBS • BUSINESSES</small></span></a>
        <div className="header-quick-links" aria-label="Quick links"><a href="/about">About</a><a className="header-help-link" href="/help-support">Help</a></div>
        <button className="menu-toggle" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Toggle menu">☰</button>
        <nav className={mobileMenu ? "nav-links open" : "nav-links"}>
          <a href="#" onClick={() => setMobileMenu(false)}>Home</a>
          <a href="/jobs" onClick={() => setMobileMenu(false)}>Jobs</a>
          <a href="#businesses" onClick={() => setMobileMenu(false)}>Businesses</a>
          <a href="#local-services-categories" onClick={() => { setLocalServiceCategory("All"); setMobileMenu(false); }}>Local Services</a>
          <a href="/marketplace" onClick={() => setMobileMenu(false)}>Marketplace</a>
          <a className="nav-about" href="/about" onClick={() => setMobileMenu(false)}>About Us</a>
          <a className="nav-support" href="/help-support" onClick={() => setMobileMenu(false)}>Help &amp; Support</a>
          <a className="nav-login" href="#account" onClick={() => setMobileMenu(false)}>{user ? "My Account" : "Sign in"}</a>
          {user?.email?.toLowerCase() === "jejelowosebastian05@gmail.com" && <a className="nav-cta" href="/admin" onClick={() => setMobileMenu(false)}>Admin Dashboard</a>}
          <a className="nav-cta" href="#post" onClick={() => setMobileMenu(false)}>＋ Publish</a>
        </nav>
      </header>

      <section className="hero">
        <div className="hero-copy">
          <div className="eyebrow"><span className="live-dot"></span> THE MARKETPLACE THAT GETS NAIJA</div>
          <h1>Discover opportunities.<br /><em>Connect with Naija.</em></h1>
          <p>From the plumber down your street to your next big job opportunity — discover what you need, right here in Nigeria.</p>
          <div className="hero-actions">
            <a className="button button-primary" href="#categories">Explore NaijaLink <span>→</span></a>
            <a className="button button-light" href="#account">Sign in / Join</a>
          </div>
          <div className="hero-proof"><span>🇳🇬</span><div><strong>Built for Nigerians</strong><small>Connecting local talent to local needs.</small></div></div>
        </div>
        <div className="hero-visual">
          <div className="hero-photo"></div>
          <div className="photo-tag tag-top"><span>✦</span> Local talent, one tap away</div>
          <div className="photo-tag tag-bottom"><span className="tag-icon">✓</span><div><strong>Discover your next connection</strong><small>Services • Jobs • Businesses</small></div></div>
          <div className="hero-stamp">NAIJA<br />TO THE<br /><b>WORLD</b> ✦</div>
        </div>
        <div className="hero-bottom"><span>SCROLL TO DISCOVER</span><span className="scroll-line"></span><span>01 / 04</span></div>
      </section>

      <section className="search-panel" aria-label="Search listings">
        <div className="search-heading"><span className="search-icon">⌕</span><div><strong>What are you looking for?</strong><small>Find jobs, businesses and services across Nigeria.</small></div></div>
        <div className="search-controls">
          <label className="search-field"><span>⌕</span><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search jobs, businesses or services..." /></label>
          <label className="select-field"><small>STATE</small><select value={selectedState} onChange={e => { setSelectedState(e.target.value); setSelectedArea("All areas"); }} aria-label="Select state">{states.map(s => <option key={s}>{s}</option>)}</select></label>
          <label className="select-field"><small>CITY / AREA</small><select value={selectedArea} onChange={e => setSelectedArea(e.target.value)} aria-label="Select city or area"><option>All areas</option>{(locations[selectedState] || []).filter(x => x !== "All areas").map(x => <option key={x}>{x}</option>)}</select></label>
          <a className="button button-primary search-button" href="#explore">Search listings →</a>
        </div>
        <div className="popular-searches"><span>POPULAR:</span>{["Plumber", "Electrician", "Cleaning", "Mechanic", "Graphic designer"].map(x => <button key={x} onClick={() => { setQuery(x); setFilter("service"); }}>{x}</button>)}</div>
      </section>

      <section className="section categories-section" id="categories">
        <div className="section-heading"><div><span className="eyebrow">START HERE</span><h2>What are you looking for?</h2><p className="section-subtitle">Choose a section to get started.</p></div></div>
        <div className="directory-choice-grid">
          <a className="directory-choice" href="#jobs"><span>💼</span><strong>Jobs</strong><small>Find your next opportunity</small><b>Explore jobs →</b></a>
          <a className="directory-choice" href="#businesses"><span>🏢</span><strong>Businesses</strong><small>Discover Nigerian businesses</small><b>Explore businesses →</b></a>
          <a className="directory-choice" href="#local-services-categories" onClick={() => setLocalServiceCategory("All")}><span>🛠️</span><strong>Services</strong><small>Find skilled local providers</small><b>Explore services →</b></a>
          <a className="directory-choice" href="/marketplace"><span>🛍️</span><strong>Marketplace</strong><small>Discover products and local shops</small><b>Explore marketplace →</b></a>
        </div>
      </section>
      <section className="publish-options">
        <div><span className="eyebrow">GROW WITH NAIJALINK</span><h2>Have something to share?</h2><p>Choose what you want to publish. We'll take you to the right form.</p></div>
        <a className="publish-option job-publish" href="#post" onClick={() => setKind("job")}><span>💼</span><strong>Advertise a job</strong><small>Share a vacancy with job seekers</small><b>Post a job →</b></a>
        <a className="publish-option service-publish" href="#post" onClick={() => setKind("service")}><span>🛠️</span><strong>Publish a service</strong><small>Promote a skill or local service</small><b>List a service →</b></a>
      </section>
      <section className="section jobs-directory" id="jobs">
        <div className="section-heading"><div><span className="eyebrow">OPPORTUNITIES ACROSS NIGERIA</span><h2>Find jobs by category</h2><p className="section-subtitle">Choose a category here first, then open matching vacancies.</p></div></div>
        <div className="homepage-job-category-picker">
          <label htmlFor="homepage-job-category">Select a job category</label>
          <select id="homepage-job-category" value={homepageJobCategory} onChange={e => setHomepageJobCategory(e.target.value)}>
            <option>All categories</option>
            <option>Social media manager</option>
            <option>Video editing</option>
            <option>Motion graphics</option>
            <option>Customer care representative</option>
            <option>Pharmacy assistant</option>
            <option>Content creator</option>
            <option>AI video creator and editor</option>
            <option>Online survey</option>
            <option>Remote job / stay-at-home job</option>
            <option>Administrative officer</option>
            <option>Software engineer</option>
            <option>Secretary</option>
            <option>Housekeeping with accommodation</option>
            <option>Receptionist</option>
            <option>Teacher</option>
            <option>Front desk officer</option>
            <option>Online job</option>
            <option>Laboratory assistant</option>
            <option>Mobile videographer</option>
            <option>Junior Python officer</option>
            <option>Virtual assistant</option>
            <option>Programmer</option>
            <option>Chat support</option>
            <option>AI filmmaker</option>
            <option>Mechanical engineer</option>
            <option>SSCE jobs</option>
          </select>
          <a className="homepage-job-browse-button" href={homepageJobCategory === "All categories" ? "/jobs" : `/jobs?category=${encodeURIComponent(homepageJobCategory)}`}>Browse {homepageJobCategory === "All categories" ? "all jobs" : "this category"} ↗</a>
        </div>
        <div className="section-heading homepage-featured-heading"><div><span className="eyebrow">LATEST LISTINGS</span><h2>Featured jobs</h2><p className="section-subtitle">Explore current opportunities and check the original advert before applying.</p></div></div>
        <div className="job-directory-grid">
          {seedJobs.slice(0, showAllJobs ? seedJobs.length : 3).map((job, index) => <article className="job-directory-card" key={job.title + job.company}>
            <div className="job-card-heading"><span className="job-badge">{job.type}</span><span className="job-index">{String(index + 1).padStart(2,"0")}</span></div>
            <h3>{job.title}</h3><strong className="job-company">{job.company}</strong>
            <p className="job-location">⌖ {job.location}</p><p className="job-description">{job.description}</p>
            <div className="job-deadline">Closing date: {job.deadline}</div>
            <a className="job-apply" href={job.url} target="_blank" rel="noopener noreferrer">View original advert / Apply ↗</a>
          </article>)}
        </div>
        <p className="job-source-note">These are third-party adverts, not jobs offered by NaijaLink. Check the source page for current details. Never pay to apply.</p>
      </section>
      <section className="section business-section" id="businesses">
        <div className="section-heading"><div><span className="eyebrow">DISCOVER LOCAL COMPANIES AND SHOPS</span><h2>Explore Businesses</h2><p className="section-subtitle">Find shops, companies and established businesses across Lagos.</p></div><div className="section-heading-actions"><span className="business-count">{businesses.filter(b => b.source_record_id < 910001).length.toLocaleString()} businesses listed</span><button className="text-link" onClick={() => setShowAllBusinesses(!showAllBusinesses)}>{showAllBusinesses ? "Show fewer" : "View all businesses"} ↗</button></div></div>
        <div className="business-search"><label className="business-query"><span>⌕</span><input value={businessQuery} onChange={e => setBusinessQuery(e.target.value)} placeholder="Search a business, e.g. supermarket, pharmacy..." aria-label="Search businesses" /></label><select value={businessCategory} onChange={e => setBusinessCategory(e.target.value)} aria-label="Filter businesses by category"><option>All categories</option>{[...new Set(businesses.filter(b => b.source_record_id < 910001).map(b => b.category).filter((x): x is string => Boolean(x)))].sort().map(cat => <option key={cat}>{cat}</option>)}</select><select value={businessState} onChange={e => setBusinessState(e.target.value)} aria-label="Filter businesses by state">{states.map(st => <option key={st}>{st}</option>)}</select></div>
        <div className="business-grid">
          {businesses.filter(b => {if(b.source_record_id>=910001)return false;const q=businessQuery.trim().toLowerCase();const t=[b.name,b.category,b.city,b.state,b.address,b.description].filter(Boolean).join(" ").toLowerCase();return (!q||t.includes(q))&&(businessCategory==="All categories"||b.category===businessCategory)&&(businessState==="All states"||b.state===businessState)}).slice(0,showAllBusinesses?1000:6).map(b=>{const cat=(b.category||"Business").toLowerCase();const visual=cat.includes("food")||cat.includes("restaurant")||cat.includes("cater")?"🍽️":cat.includes("pharmacy")||cat.includes("health")||cat.includes("hospital")?"⚕️":cat.includes("supermarket")||cat.includes("store")?"🛍️":cat.includes("electronic")||cat.includes("tech")?"💻":cat.includes("hotel")?"🏨":cat.includes("school")||cat.includes("education")?"📚":cat.includes("salon")||cat.includes("beauty")?"✨":"🏬";const summary=b.description||(b.category?`${b.name} is listed under ${b.category} in ${[b.city,b.state].filter(Boolean).join(", ")||"Nigeria"}.`:`${b.name} is listed on NaijaLink.`);return <article className="business-card" key={b.source_record_id}><div className="business-art" aria-label={`Illustration for ${b.category||"business"} category`}><span>{visual}</span><small>{b.category||"LOCAL BUSINESS"}</small></div><div className="business-card-body"><span className="business-pill">{b.category||"Business"}</span><h3>{b.name}</h3><p className="business-place">⌖ {[b.city,b.state].filter(Boolean).join(", ")||"Nigeria"}</p><p className="business-summary">{summary}</p>{b.address&&<p className="business-address">{b.address}</p>}<div className="business-actions">{b.phone&&<a href={`tel:${b.phone}`}>☎ Call business</a>}{b.website_url&&<a href={b.website_url.startsWith("http")?b.website_url:`https://${b.website_url}`} target="_blank" rel="noreferrer">Visit website ↗</a>}</div></div></article>})}
          {businesses.filter(b=>b.source_record_id<910001).length===0&&<div className="business-empty">Business listings are loading or temporarily unavailable.</div>}
          {businesses.filter(b=>{if(b.source_record_id>=910001)return false;const q=businessQuery.trim().toLowerCase();const t=[b.name,b.category,b.city,b.state,b.address,b.description].filter(Boolean).join(" ").toLowerCase();return (!q||t.includes(q))&&(businessCategory==="All categories"||b.category===businessCategory)&&(businessState==="All states"||b.state===businessState)}).length===0&&businesses.some(b=>b.source_record_id<910001)&&<div className="business-empty">No businesses match that search. Try another name, category or state.</div>}
        </div><p className="business-note">Business cards keep their original category artwork and layout.</p>
      </section>

      <section className="section local-services-categories" id="local-services-categories">
        <div className="section-heading"><div><span className="eyebrow">SKILLED PEOPLE AND EVERYDAY HELP</span><h2>Explore Local Services</h2><p className="section-subtitle">Choose a service category to find providers. This directory is separate from Businesses.</p></div></div>
        <div className="local-service-category-grid">
          {[{name:"Fashion",icon:"👗"},{name:"Electrical",icon:"⚡"},{name:"Plumbing",icon:"🚰"},{name:"Cleaning",icon:"🧹"},{name:"Automobile",icon:"🚗"},{name:"Catering",icon:"🍽️"},{name:"Beauty & Salon",icon:"💇"},{name:"Furniture",icon:"🛋️"},{name:"Phone Repairs",icon:"📱"},{name:"Solar & Energy",icon:"☀️"}].map(item=><button type="button" key={item.name} className={localServiceCategory===item.name?"local-service-category active":"local-service-category"} onClick={()=>{setLocalServiceCategory(localServiceCategory===item.name?"All":item.name);document.getElementById("local-service-results")?.scrollIntoView({behavior:"smooth"});}}><span className="local-service-icon">{item.icon}</span><strong>{item.name}</strong><span className="local-service-arrow">↗</span></button>)}
        </div>
      </section>
      <section className="section local-service-results-section" id="local-service-results">
        <div className="local-service-heading"><div><span className="eyebrow">DIRECTORY OF SKILLED PROVIDERS</span><h2>Local Services</h2><p>Service providers are shown here, separately from business listings.</p></div><span className="local-service-total">{businesses.filter(b=>b.source_record_id>=910001).length} listed providers</span></div>
        <div className="local-service-filter-row"><input value={localServiceQuery} onChange={e=>setLocalServiceQuery(e.target.value)} placeholder="Search local services..." aria-label="Search local services"/><select value={localServiceState} onChange={e=>setLocalServiceState(e.target.value)} aria-label="Filter local services by state">{states.map(st=><option key={st}>{st}</option>)}</select><button type="button" onClick={()=>{setLocalServiceCategory("All");setLocalServiceQuery("");setLocalServiceState("Lagos");}}>Clear service filters</button></div>
        <div className="local-service-list">
          {businesses.filter(b=>{if(b.source_record_id<910001)return false;const q=localServiceQuery.trim().toLowerCase();const words:Record<string,string[]>={Fashion:["fashion","tailor","clothing"],Electrical:["electrical","electronic"],Plumbing:["plumb"],Cleaning:["clean","janitorial","pest"],Automobile:["auto","mechanic","car repair"],Catering:["cater","food","restaurant"],"Beauty & Salon":["beauty","salon","barber"],Furniture:["furniture","interior"],"Phone Repairs":["phone repair","mobile repair","telecommunication"],"Solar & Energy":["solar","energy","power"]};const terms=words[localServiceCategory]||[];const t=[b.name,b.category,b.city,b.state,b.address,b.description].filter(Boolean).join(" ").toLowerCase();return(localServiceCategory==="All"||terms.some(term=>t.includes(term)))&&(!q||t.includes(q))&&(localServiceState==="All states"||b.state===localServiceState)}).map(b=>{const logo=makeDirectoryLogo(b.name,b.category);return <article className="local-service-card" key={b.source_record_id}><div className="local-service-card-brand"><span className="directory-logo-mark" style={{background:`linear-gradient(145deg,hsl(${logo.hue} 58% 35%),hsl(${(logo.hue+42)%360} 68% 48%))`}}><i className={`directory-logo-pattern pattern-${logo.pattern}`} aria-hidden="true"></i><b>{logo.initials}</b></span><small>LOCAL SERVICE</small></div><div className="local-service-card-content"><div className="local-service-card-top"><span className="local-service-label">SERVICE PROVIDER</span><span className="local-service-card-category">{b.category||"Local service"}</span></div><h3>{b.name}</h3><p className="local-service-place">⌖ {[b.city,b.state].filter(Boolean).join(", ")||"Lagos"}</p><p className="local-service-description">{b.description||`Listed under ${b.category||"local services"}.`}</p>{b.address&&<p className="local-service-address">{b.address}</p>}<div className="local-service-card-actions">{b.phone&&<a href={`tel:${b.phone}`}>☎ Call Local Service</a>}{b.website_url&&<a href={b.website_url.startsWith("http")?b.website_url:`https://${b.website_url}`} target="_blank" rel="noreferrer">Website ↗</a>}</div></div></article>})}
          {businesses.some(b=>b.source_record_id>=910001)&&businesses.filter(b=>{if(b.source_record_id<910001)return false;const q=localServiceQuery.trim().toLowerCase();const words:Record<string,string[]>={Fashion:["fashion","tailor","clothing"],Electrical:["electrical","electronic"],Plumbing:["plumb"],Cleaning:["clean","janitorial","pest"],Automobile:["auto","mechanic","car repair"],Catering:["cater","food","restaurant"],"Beauty & Salon":["beauty","salon","barber"],Furniture:["furniture","interior"],"Phone Repairs":["phone repair","mobile repair","telecommunication"],"Solar & Energy":["solar","energy","power"]};const t=[b.name,b.category,b.city,b.state,b.address,b.description].filter(Boolean).join(" ").toLowerCase();return(localServiceCategory==="All"||(words[localServiceCategory]||[]).some(term=>t.includes(term)))&&(!q||t.includes(q))&&(localServiceState==="All states"||b.state===localServiceState)}).length===0&&<div className="business-empty">No providers match this service category. Choose another category or clear the filters.</div>}
        </div><p className="business-note">The initials and marks are generated directory identifiers, not official logos supplied by the providers.</p>
      </section>

      <section className="section listings-section" id="explore">
        <div className="section-heading"><div><span className="eyebrow">LOCAL TALENT AND SKILLS</span><h2>Community-posted services</h2><p className="section-subtitle">Services published directly by NaijaLink members.</p></div><button className="text-link" onClick={() => setShowAllServices(!showAllServices)}>{showAllServices ? "Show fewer" : "View all services"} ↗</button></div>
        <div className="listing-grid">
          {serviceListings.slice(0, showAllServices ? serviceListings.length : 6).length ? serviceListings.slice(0, showAllServices ? serviceListings.length : 6).map(item => <article className="listing-card" key={item.id}><div className="listing-card-top"><span className={item.listing_type === "job" ? "listing-type job-type" : "listing-type"}>{item.listing_type === "job" ? "JOB OPPORTUNITY" : "LOCAL SERVICE"}</span><span className="listing-category">{item.category}</span></div><h3>{item.title}</h3><p>{item.description}</p><div className="listing-location">⌖ {item.location}</div>{item.listing_type === "job" && <div className="job-extra-details"><strong>{item.employer_name || "Employer not specified"}</strong>{item.employment_type && <span>{item.employment_type}</span>}{item.salary_range && <span>{item.salary_range}</span>}{item.application_deadline && <span>Apply by: {item.application_deadline}</span>}{item.requirements && <p>{item.requirements}</p>}<div className="job-contact-actions">{item.application_email && <a href={`mailto:${item.application_email}`}>Email to apply</a>}{item.application_phone && <a href={`tel:${item.application_phone}`}>Call to apply</a>}{item.application_whatsapp && <a href={`https://wa.me/${item.application_whatsapp.replace(/\D/g, "").replace(/^0/, "234")}`} target="_blank" rel="noreferrer">WhatsApp</a>}{item.application_url && <a href={item.application_url} target="_blank" rel="noreferrer">Application link ↗</a>}</div></div>}{item.listing_type === "service" && (item.contact_phone || item.whatsapp_phone) && <div className="listing-contact">{item.contact_phone && <a href={`tel:${item.contact_phone}`}>☎ Call provider</a>}{(item.whatsapp_phone || item.contact_phone) && <a href={`https://wa.me/${(item.whatsapp_phone || item.contact_phone || "").replace(/\D/g, "").replace(/^0/, "234")}`} target="_blank" rel="noreferrer">☏ WhatsApp</a>}</div>}<div className="listing-card-footer"><span>Posted on NaijaLink</span><span className="listing-arrow">↗</span></div></article>) : <div className="empty-state"><span>🔎</span><h3>No matching listings just yet</h3><p>Try another search or location. New opportunities are added by the community.</p><button className="button button-primary" onClick={() => { setQuery(""); setSelectedState("All states"); setSelectedArea("All areas"); setFilter("all"); }}>Clear filters</button></div>}
        </div>
      </section>

      {/* Removed the duplicate jobs banner; job discovery is featured above. */}
      {false && <section className="jobs-banner"><div><span className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</span><h2>Talent is everywhere.<br /><em>Opportunity should be too.</em></h2><p>Discover job openings and connect with people looking for the skills you bring.</p><button className="button button-dark" onClick={() => { setFilter("job"); document.getElementById("explore")?.scrollIntoView({ behavior: "smooth" }); }}>Explore job opportunities →</button></div><div className="jobs-art"><div className="jobs-circle">✦</div><div className="jobs-note">YOUR<br />NEXT<br /><b>MOVE</b> ↗</div></div></section>}

      {false && <section className="section how-section" id="how"><div className="section-heading"><div><span className="eyebrow">SIMPLE AS ABC</span><h2>Getting connected<br />is easy.</h2></div><p className="how-intro">Whether you need a helping hand or have a skill to share, NaijaLink makes the connection simple.</p></div><div className="steps-grid"><div className="step"><span>01</span><div className="step-icon">🔍</div><h3>Discover</h3><p>Search services, businesses and job opportunities in your area.</p></div><div className="step"><span>02</span><div className="step-icon">🤝</div><h3>Connect</h3><p>Explore listings and find the people or opportunities that fit.</p></div><div className="step"><span>03</span><div className="step-icon">🚀</div><h3>Get moving</h3><p>Take the next step and grow with your local community.</p></div></div></section>}

      {false && <section className="join-banner"><div><span className="eyebrow">YOUR COMMUNITY IS HERE</span><h2>Have a skill? Have a business?<br /><em>Let NaijaLink know.</em></h2><p>Create an account to publish a listing and reach people looking for what you offer.</p></div><a className="button button-dark" href="#post">Get started free →</a></section>}

      <section className="account-strip" id="account">
        <div className="account-strip-copy">
          <span className="eyebrow">WELCOME TO THE COMMUNITY</span>
          <h2>{user ? "You're part of NaijaLink." : "Join NaijaLink or sign in."}</h2>
          <p>{user ? `Signed in as ${user.email}` : "Create an account to publish and manage listings, or sign in if you already have one."}</p>
        </div>
        {user ? <button className="button button-light auth-action" onClick={() => db.auth.signOut()}>Sign out</button> : <div className="auth-panel">
          <div className="auth-tabs" role="group" aria-label="Choose account action">
            <button type="button" className={authMode === "login" ? "auth-tab active" : "auth-tab"} aria-pressed={authMode === "login"} onClick={() => { setAuthMode("login"); setMsg(""); setConfirmationSent(false); }}>Sign in</button>
            <button type="button" className={authMode === "signup" ? "auth-tab active" : "auth-tab"} aria-pressed={authMode === "signup"} onClick={() => { setAuthMode("signup"); setMsg(""); setConfirmationSent(false); }}>Create account</button>
          </div>
          <p className="auth-intro">{authMode === "signup" ? "New to NaijaLink? Create your free account below." : "Welcome back. Enter your details to access your account."}</p>
          <label className="auth-label">Email address<input type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} /></label>
          <label className="auth-label">Password<input type="password" autoComplete={authMode === "signup" ? "new-password" : "current-password"} placeholder="Enter your password" value={password} onChange={e => setPassword(e.target.value)} /></label>
          <button type="button" className="button button-primary auth-submit" onClick={() => auth(authMode)} disabled={busy}>{busy ? "Please wait…" : authMode === "signup" ? "Create my account →" : "Sign in →"}</button>
          {authMode === "signup" && <p className="auth-confirm-hint">After creating your account, open your email app and look for a message from NaijaLink. Tap its confirmation link to activate your account.</p>}
          {msg && <div className={msg.startsWith("Email limit reached.") ? "notice auth-notice auth-rate-limit" : "notice auth-notice"} role="status" aria-live="polite">{msg}</div>}
          {authMode === "signup" && <div className="auth-email-actions"><a className="button button-primary auth-gmail-button" href="https://mail.google.com/mail/u/0/#inbox" target="_blank" rel="noopener noreferrer">Open Gmail ↗</a><p>{confirmationSent ? "Check the inbox for the exact email address you entered. If you use another email app, open that app instead. After confirming, return here and sign in." : "After NaijaLink confirms that your email was sent, use this button to open Gmail and check the inbox for the address you entered."}</p></div>}
        </div>}
      </section>

      <section className="section account-section" id="post"><div className="account-copy"><span className="eyebrow">GROW WITH NAIJALINK</span><h2>Put what you do<br />on the map.</h2><p>Share a service or job opportunity with people across your community. Browsing is open to everyone; an account is only needed to publish.</p><div className="account-benefit">✓ Reach people searching in your area</div><div className="account-benefit">✓ Manage your published listings</div></div><div className="form-card"><h3>Publish a listing</h3><p className="form-help">Sign in first if you already have an account.</p><label>Listing type<select value={kind} onChange={e => setKind(e.target.value as "service" | "job")}><option value="service">Local service</option><option value="job">Job opportunity</option></select></label><label>Title<input value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Experienced electrician" /></label><label>Category<input value={category} onChange={e => setCategory(e.target.value)} placeholder="e.g. Repairs & Maintenance" /></label><label>Location<input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g. Ikeja, Lagos" /></label>{kind === "service" && <><label>Contact phone number<input type="tel" value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="e.g. 08012345678" required /></label><label>WhatsApp number <small>(optional — enter it only if you use WhatsApp for this service)</small><input type="tel" value={whatsappPhone} onChange={e => setWhatsappPhone(e.target.value)} placeholder="e.g. 08012345678" /></label></>}{kind === "job" && <><div className="job-form-divider">JOB DETAILS</div><label>Employer or company name *<input value={employerName} onChange={e => setEmployerName(e.target.value)} placeholder="Who is hiring?" /></label><label>Who are you posting for?<select value={posterRole} onChange={e => setPosterRole(e.target.value)}><option>My company</option><option>Another employer or company</option><option>Recruitment agency</option><option>Individual employer</option></select></label><label>Employment type<select value={employmentType} onChange={e => setEmploymentType(e.target.value)}>{["Full-time","Part-time","Contract","Temporary","Internship","Graduate trainee","NYSC / Industrial attachment"].map(x => <option key={x}>{x}</option>)}</select></label><label>Salary or pay range (optional)<input value={salaryRange} onChange={e => setSalaryRange(e.target.value)} placeholder="e.g. ₦100,000–₦150,000 monthly or Negotiable" /></label><label>Experience level<select value={experienceLevel} onChange={e => setExperienceLevel(e.target.value)}>{["No experience required","Entry level","1–2 years","3–5 years","5+ years","Not specified"].map(x => <option key={x}>{x}</option>)}</select></label><label>Education or qualification (optional)<input value={educationLevel} onChange={e => setEducationLevel(e.target.value)} placeholder="e.g. SSCE, OND, HND, BSc" /></label><label>Requirements and skills (optional)<textarea value={requirements} onChange={e => setRequirements(e.target.value)} placeholder="List skills and qualifications applicants need." /></label><div className="job-form-divider">HOW TO APPLY</div><p className="form-help">Add at least one way for applicants to apply.</p><label>Application email<input type="email" value={applicationEmail} onChange={e => setApplicationEmail(e.target.value)} placeholder="recruitment@example.com" /></label><label>Application phone<input type="tel" value={applicationPhone} onChange={e => setApplicationPhone(e.target.value)} placeholder="Phone number for applicants" /></label><label>Application WhatsApp<input type="tel" value={applicationWhatsapp} onChange={e => setApplicationWhatsapp(e.target.value)} placeholder="WhatsApp number for applicants" /></label><label>Application website or link<input type="url" value={applicationUrl} onChange={e => setApplicationUrl(e.target.value)} placeholder="https://..." /></label><label>Application deadline<input type="date" value={applicationDeadline} onChange={e => setApplicationDeadline(e.target.value)} /></label><label className="permission-check"><input type="checkbox" checked={permissionConfirmed} onChange={e => setPermissionConfirmed(e.target.checked)} /> I confirm I have permission to advertise this vacancy and that the information is accurate.</label></>}<label>Description<textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Tell people what you offer..." /></label><button className="button button-primary form-submit" onClick={postListing} disabled={busy}>{busy ? "Please wait..." : "Publish listing →"}</button></div></section>



      <footer className="footer"><a className="brand footer-brand" href="#"><img className="brand-logo-image" src="/naijalink-mark.svg" alt="" aria-hidden="true" /><span>Naija<span className="brand-green">Link</span><small>LOCAL SERVICES • JOBS • BUSINESSES</small></span></a><p>Connecting local talent, services and opportunities across Nigeria.</p><nav className="footer-links" aria-label="Footer navigation"><a href="/about">About Us</a><a href="/help-support">Help &amp; Support</a><a href="#jobs">Jobs</a><a href="#businesses">Businesses</a><a href="#local-services-categories">Local Services</a><a href="/marketplace">Marketplace</a></nav><div className="footer-bottom"><span>© {new Date().getFullYear()} NaijaLink. Made for Nigeria 🇳🇬</span><span>Discover local. Connect better.</span></div></footer>
    </main>
  );
}
