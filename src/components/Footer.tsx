import { useState, type FormEvent } from 'react';

export function Footer() {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (email && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setSubmitted(true);
      setEmail('');
    }
  };

  return (
    <footer className="site-footer" role="contentinfo">
      <div className="footer-content">
        <div className="footer-brand">
          <a className="wordmark" href="#top">KRONOS<span>®</span></a>
          <p>Time, poured in silver.</p>
        </div>
        <form className="footer-newsletter" onSubmit={handleSubmit} aria-label="Newsletter signup">
          <label htmlFor="email" className="newsletter-label">Stay timeless</label>
          <div className="newsletter-form">
            <input
              type="email"
              id="email"
              name="email"
              className="newsletter-input"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitted}
              aria-required="true"
            />
            <button type="submit" className="newsletter-btn" disabled={submitted}>
              {submitted ? 'Subscribed' : 'Subscribe'}
            </button>
          </div>
        </form>
        <div className="footer-legal">
          <p>© 2026 KRONOS. All rights reserved.</p>
          <p>Handcrafted with intention.</p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>KRONOS® — Time, poured in silver.</span>
        <a href="#top" className="back-to-top">BACK TO TOP ↑</a>
      </div>
    </footer>
  );
}