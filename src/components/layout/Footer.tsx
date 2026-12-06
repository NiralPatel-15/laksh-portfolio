"use client";

import React from "react";

const Footer = () => {
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer>
      <div className="footer-logo">
        L4KSH
      </div>

      <div className="footer-copy">© 2025 Laksh. All rights reserved.</div>

      <span className="footer-back" onClick={scrollToTop}>
        Back to Top ↑
      </span>
    </footer>
  );
};

export default Footer;