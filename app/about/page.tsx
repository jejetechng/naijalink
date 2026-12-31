export const metadata = {
  title: "About Us | NaijaLink",
  description: "Learn about NaijaLink, a platform connecting people with Nigerian businesses, local services and opportunities.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <main className="info-page-shell">
      <header className="info-page-header">
        <a className="info-brand" href="/">Naija<span>Link</span></a>
        <nav aria-label="Main navigation">
          <a href="/">Home</a>
          <a href="/help-support">Help &amp; Support</a>
        </nav>
      </header>
      <section className="info-hero about-hero">
        <span className="info-eyebrow">GET TO KNOW US</span>
        <h1>About NaijaLink</h1>
        <p>Connecting people with local businesses, skilled service providers and opportunities across Nigeria.</p>
      </section>
      <article className="info-content">
        <section>
          <span className="info-eyebrow">WHO WE ARE</span>
          <h2>Discover local. Connect better.</h2>
          <p>NaijaLink is a discovery platform built to make it easier for people to find businesses, local services and job opportunities in one place.</p>
          <p>We bring useful local information together so visitors can explore what is available, compare options and take the next step.</p>
        </section>
        <section className="info-highlight">
          <h2>What you can do on NaijaLink</h2>
          <ul>
            <li><strong>Explore businesses:</strong> discover shops, companies and other businesses.</li>
            <li><strong>Find local services:</strong> look for skilled providers such as plumbers, electricians, tailors and more.</li>
            <li><strong>Discover opportunities:</strong> browse job adverts and community-posted opportunities.</li>
            <li><strong>Share a listing:</strong> eligible members can create an account and publish a service or job listing.</li>
          </ul>
        </section>
        <section>
          <span className="info-eyebrow">OUR AIM</span>
          <h2>Make local discovery simpler</h2>
          <p>Our aim is to help people discover useful services and opportunities while giving businesses and service providers another way to be found.</p>
          <p>NaijaLink is growing, and we are continually working to make the platform clearer, more useful and easier to navigate.</p>
        </section>
        <div className="info-actions">
          <a className="info-button primary" href="/">Explore NaijaLink</a>
          <a className="info-button secondary" href="/help-support">Visit Help &amp; Support</a>
        </div>
      </article>
      <footer className="info-page-footer"><a href="/">NaijaLink</a><span>Made for Nigeria 🇳🇬</span></footer>
    </main>
  );
}
