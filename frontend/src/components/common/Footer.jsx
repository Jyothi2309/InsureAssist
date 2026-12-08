import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import './Footer.css';

export default function Footer() {
  const location = useLocation();
  const currentYear = new Date().getFullYear();
  const path = location.pathname;

  // 1. Minimal Footer for Authentication Pages (Sign In & Registration)
  if (path === '/login' || path === '/register') {
    return (
      <footer className="footer-minimal" role="contentinfo">
        <div className="container footer-minimal-container">
          <div className="footer-minimal-brand">
            <span className="footer-brand-name">InsureAssist</span>
            <span className="footer-minimal-sep">•</span>
            <span className="footer-minimal-text">Independent Insurance Guidance Platform</span>
          </div>
          <p className="footer-minimal-disclaimer">
            InsureAssist is an educational awareness platform. We do not sell policies, collect premiums, or broker insurance contracts.
          </p>
          <div className="footer-minimal-bottom">
            <span>© {currentYear} InsureAssist. All rights reserved.</span>
            <div className="footer-minimal-links">
              <Link to="/health">Health Guide</Link>
              <Link to="/agriculture">Agri Guide</Link>
              <Link to="/compare">Compare</Link>
            </div>
          </div>
        </div>
      </footer>
    );
  }

  // 2. Compact Workspace Footer for Dashboard and Profile Pages
  if (path === '/dashboard' || path === '/profile') {
    return (
      <footer className="footer-compact" role="contentinfo">
        <div className="container footer-compact-container">
          <div className="footer-compact-left">
            <span className="footer-brand-name">InsureAssist</span>
            <span className="footer-compact-tagline">Portfolio & Guidance Workspace</span>
          </div>
          <div className="footer-compact-links">
            <Link to="/dashboard">Dashboard</Link>
            <Link to="/profile">My Profile</Link>
            <Link to="/health">Health Guide</Link>
            <Link to="/agriculture">Agri Guide</Link>
            <Link to="/compare">Compare Policies</Link>
          </div>
          <div className="footer-compact-right">
            <span>© {currentYear} InsureAssist • Independent Consumer Guidance</span>
          </div>
        </div>
      </footer>
    );
  }

  // 3. Full Comprehensive Footer for Home, Health, Agriculture, Policy Details, and Compare
  return (
    <footer className="footer-section" role="contentinfo">
      <div className="container footer-container">
        {/* Top Brand & Mission Strip */}
        <div className="footer-brand-strip">
          <div className="footer-brand">
            <div className="footer-brand-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" className="footer-svg">
                <path
                  d="M12 2L4 5.5v6.5C4 17 7.5 21.5 12 22.5c4.5-1 8-5.5 8-10.5V5.5L12 2z"
                  fill="#3b82f6"
                  fillOpacity="0.2"
                  stroke="#60a5fa"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M8.5 12.2l2.5 2.5 4.8-4.8"
                  stroke="#34d399"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <span className="footer-brand-name">InsureAssist</span>
              <p className="footer-tagline-text">
                Understand Insurance. Make Confident Decisions.
              </p>
            </div>
          </div>
          <p className="footer-desc">
            Independent guidance platform dedicated to simplifying health and agricultural insurance terms, demystifying waiting periods and exclusions, and providing step-by-step checklists for Indian families and farming communities.
          </p>
        </div>

        {/* 4 Clear Link Groups */}
        <div className="footer-grid">
          {/* Group 1: Platform */}
          <div className="footer-col">
            <h4 className="footer-col-title">Platform</h4>
            <ul className="footer-links">
              <li>
                <Link to="/">Platform Overview</Link>
              </li>
              <li>
                <Link to="/health">Health Insurance Guide</Link>
              </li>
              <li>
                <Link to="/agriculture">Agricultural Insurance Guide</Link>
              </li>
              <li>
                <Link to="/compare">Side-by-Side Comparison</Link>
              </li>
              <li>
                <Link to="/health#policies-catalog">Health Policy Catalog</Link>
              </li>
              <li>
                <Link to="/agriculture#schemes-catalog">Agricultural Scheme Catalog</Link>
              </li>
            </ul>
          </div>

          {/* Group 2: Insurance Categories */}
          <div className="footer-col">
            <h4 className="footer-col-title">Insurance Schemes</h4>
            <ul className="footer-links">
              <li>
                <Link to="/policies/pmjay">AB PM-JAY (Ayushman Bharat)</Link>
              </li>
              <li>
                <Link to="/policies/arogya-sanjeevani">Arogya Sanjeevani (IRDAI)</Link>
              </li>
              <li>
                <Link to="/policies/senior-mediclaim">Senior Citizen Care</Link>
              </li>
              <li>
                <Link to="/policies/pmfby">PM Fasal Bima Yojana (PMFBY)</Link>
              </li>
              <li>
                <Link to="/policies/rwbcis">Weather-Based Scheme (RWBCIS)</Link>
              </li>
              <li>
                <Link to="/policies/aic-plantation">AIC Perennial Horticulture</Link>
              </li>
            </ul>
          </div>

          {/* Group 3: Account & Portfolio */}
          <div className="footer-col">
            <h4 className="footer-col-title">Account & Portfolio</h4>
            <ul className="footer-links">
              <li>
                <Link to="/dashboard">My Dashboard</Link>
              </li>
              <li>
                <Link to="/profile">My Profile & Settings</Link>
              </li>
              <li>
                <Link to="/profile?action=add-policy">Record Existing Policy</Link>
              </li>
              <li>
                <Link to="/login">Sign In</Link>
              </li>
              <li>
                <Link to="/register">Create Free Account</Link>
              </li>
            </ul>
          </div>

          {/* Group 4: Important Information */}
          <div className="footer-col">
            <h4 className="footer-col-title">Official Sources</h4>
            <ul className="footer-links">
              <li>
                <a href="https://pmjay.gov.in" target="_blank" rel="noopener noreferrer">
                  PM-JAY National Portal ↗
                </a>
              </li>
              <li>
                <a href="https://pmfby.gov.in" target="_blank" rel="noopener noreferrer">
                  NCIP Crop Portal (PMFBY) ↗
                </a>
              </li>
              <li>
                <a href="https://irdai.gov.in" target="_blank" rel="noopener noreferrer">
                  IRDAI Insurance Regulatory ↗
                </a>
              </li>
              <li>
                <a href="https://www.newindia.co.in" target="_blank" rel="noopener noreferrer">
                  New India Assurance ↗
                </a>
              </li>
              <li>
                <a href="https://www.aicofindia.com" target="_blank" rel="noopener noreferrer">
                  AIC of India ↗
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Consumer Guidance Notice */}
        <div className="footer-notice-box">
          <span className="notice-badge">Consumer Guidance Notice</span>
          <p className="notice-body">
            InsureAssist is an educational awareness platform. We do not sell insurance policies, collect premiums, or broker insurance contracts. All eligibility assessments are preliminary and indicative. Final underwriting decisions remain exclusively with the respective insurance companies and statutory authorities.
          </p>
        </div>

        {/* Bottom Legal Bar */}
        <div className="footer-bottom-bar">
          <p className="footer-copyright">
            © {currentYear} InsureAssist. All rights reserved. Built for accessible, unbiased insurance guidance.
          </p>
          <div className="footer-bottom-links">
            <Link to="/">Platform Home</Link>
            <span>•</span>
            <Link to="/health">Health</Link>
            <span>•</span>
            <Link to="/agriculture">Agriculture</Link>
            <span>•</span>
            <Link to="/compare">Compare</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
