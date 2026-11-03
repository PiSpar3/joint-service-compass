# CJTS Portal — Task List

- [x] Brand system, site chrome (top bar, nav, footer), home page
- [x] About, Operations, Media, Contact, Registry pages
- [x] Database: personnel, recruitment_applications, intelligence_tips, user_roles, audit_log, verification_logs + public RPCs + seed data
- [x] Personnel Verification portal (/verify) with QR clearance seal + ?sn= deep link
- [x] Confidential Tip Line (/tip-line) with tracking-code status check
- [x] Recruitment pages: info, application form, status check
- [x] Admin portal: login + gated dashboard (overview KPIs, audit trail)
- [x] Admin modules: tips triage, applications vetting, personnel registry (add/edit, promote, duty status, print ID with QR)
- [x] Role-appropriate admin access: super_admin nationwide, state_commander own state, desk_officer read-only (RLS + gated UI)
- [x] End-to-end verification of public + admin flows (browser-tested against the live app)
- [ ] Email notifications when an application's vetting status changes — BLOCKED on sender domain setup (user owns a domain; scaffold tool requires it first, then wire sendTemplateEmail into a vetting server function)
- [x] Live officer tracking: officer duty check-in page (/duty, phone GPS, service no. + clearance ID), admin duty posts with map picking, 24h movement trail, live map in admin console (auto-refresh), location history table + RLS + RPCs
- [ ] Adopt uploaded official CJTF emblem: replace placeholder Emblem across header/footer/admin/ID cards, set favicon
