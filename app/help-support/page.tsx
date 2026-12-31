export const metadata = {
  title: "Help & Support | NaijaLink",
  description: "Find answers to common questions and learn how to get help using NaijaLink.",
  alternates: { canonical: "/help-support" },
};

const faqs = [
  {
    q: "How do I find a business or service?",
    a: "Start from the homepage and choose Businesses or Local Services. You can search by name, category or location where filters are available."
  },
  {
    q: "How do I publish a service or job?",
    a: "Create an account or sign in, open the Publish a Listing section, choose the correct listing type and complete the form. Only publish information you are authorised to share."
  },
  {
    q: "How do I contact a business or service provider?",
    a: "Open its listing and use the contact options shown there, when available. Contact details on directory profiles may come from public listings and should be confirmed with the provider."
  },
  {
    q: "What if information on a listing is incorrect?",
    a: "Please do not rely on information that appears outdated. Confirm important details directly with the business or service provider. A dedicated reporting channel can be added as the support process is set up."
  },
  {
    q: "Does NaijaLink provide the jobs shown on the website?",
    a: "Some job opportunities link to third-party adverts. NaijaLink does not employ applicants for those roles. Always read the original advert, verify the employer and never pay someone simply to apply for a job."
  },
  {
    q: "Is an account required to browse?",
    a: "Browsing public listings is open to visitors. An account is needed for features that require members to publish and manage their own listings."
  }
];

export default function HelpSupportPage() {
  return (
    <main className="info-page-shell">
      <header className="info-page-header">
        <a className="info-brand" href="/">Naija<span>Link</span></a>
        <nav aria-label="Main navigation">
          <a href="/">Home</a>
          <a href="/about">About Us</a>
        </nav>
      </header>
      <section className="info-hero support-hero">
        <span className="info-eyebrow">WE'RE HERE TO HELP</span>
        <h1>Help &amp; Support</h1>
        <p>Find quick answers about using NaijaLink, publishing listings and contacting providers.</p>
      </section>
      <article className="info-content">
        <section className="support-hours-card">
          <div>
            <span className="info-eyebrow">SUPPORT HOURS</span>
            <h2>When support is available</h2>
            <p>West Africa Time (WAT)</p>
          </div>
          <dl>
            <div><dt>Monday–Friday</dt><dd>9:00 AM – 4:00 PM</dd></div>
            <div><dt>Saturday</dt><dd>10:00 AM – 1:00 PM</dd></div>
            <div><dt>Sunday</dt><dd>Closed</dd></div>
          </dl>
          <small>We aim to respond to support enquiries within 1–2 business days.</small>
        </section>
        <section className="support-contact-section">
          <span className="info-eyebrow">CONTACT OUR TEAM</span>
          <h2>Still need help?</h2>
          <p>Contact NaijaLink support using the details below. Support is available during the hours listed above.</p>
          <div className="support-contact-grid">
            <a className="support-contact-card" href="mailto:jejelowosebastian05@gmail.com">
              <span className="support-contact-label">EMAIL SUPPORT</span>
              <strong>jejelowosebastian05@gmail.com</strong>
              <span>Send us an email</span>
            </a>
            <a className="support-contact-card" href="https://wa.me/2349048049649" target="_blank" rel="noopener noreferrer">
              <span className="support-contact-label">WHATSAPP SUPPORT</span>
              <strong>09048049649</strong>
              <span>Chat with NaijaLink support</span>
            </a>
            <a className="support-contact-card" href="tel:+2349048049649">
              <span className="support-contact-label">PHONE SUPPORT</span>
              <strong>09048049649</strong>
              <span>Call NaijaLink support</span>
            </a>
          </div>
        </section>
        <section>
          <span className="info-eyebrow">COMMON QUESTIONS</span>
          <h2>How can we help?</h2>
          <div className="faq-list">
            {faqs.map((item) => (
              <details className="faq-item" key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
        <section className="support-guidance">
          <h2>Need help with a listing?</h2>
          <p>For questions about a particular business or service, use the contact options displayed on that listing, where available. Please confirm important details directly with the provider.</p>
          <p>For account or website assistance, check the answers above first. NaijaLink is preparing its dedicated support contact channel; public contact details will be added once that channel is ready to be managed safely.</p>
        </section>
        <div className="info-actions">
          <a className="info-button primary" href="/">Return to NaijaLink</a>
          <a className="info-button secondary" href="/about">About Us</a>
        </div>
      </article>
      <footer className="info-page-footer"><a href="/">NaijaLink</a><span>Made for Nigeria 🇳🇬</span></footer>
    </main>
  );
}
