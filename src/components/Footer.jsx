import React from "react";
import { Link } from "react-router-dom";
import { Flower } from "./icons/Icons";
import "../css/Footer.css";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <Flower className="site-footer-flower" />

      <div className="wrap site-footer-inner">
        <div className="site-footer-top">
          <Link
            to="/"
            className="site-footer-logo"
            aria-label="Palace Events home"
          >
            <Flower className="site-footer-logo-flower" />
            <span className="site-footer-logo-text">
              Palace Events<span className="site-footer-logo-dot">.</span>
            </span>
          </Link>
          <p className="site-footer-tagline">
            A community calendar for the arts. Find something good to go to, or
            put your own event on the map.
          </p>
        </div>

        <div className="site-footer-rule" aria-hidden="true" />

        <div className="site-footer-bottom">
          <p className="site-footer-made">Made for neighbors, by neighbors.</p>
          <p className="site-footer-credit">
            © {year} Palace Events · Created by <strong>Nelson Holtz</strong>
          </p>
        </div>
      </div>
    </footer>
  );
}
