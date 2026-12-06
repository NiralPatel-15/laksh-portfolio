"use client";

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer>
      <div className="footer-logo">L4KSH</div>

      <div className="footer-copy">
        © {new Date().getFullYear()} Laksh. All rights reserved.
      </div>

      <div className="footer-credit">
        <a
          href="https://www.linkedin.com/in/niral15/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Visit Niral's LinkedIn profile"
        >
          Designed & Developed by Niral Patel
        </a>
      </div>
      

      <button type="button" className="footer-back" onClick={scrollToTop}>
        Back to Top ↑
      </button>
    </footer>
  );
};

export default Footer;
