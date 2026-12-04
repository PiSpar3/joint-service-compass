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
- [x] Update public contact email to cjtslagosdivision@gmail.com
- [ ] Email alerts for new applications, vetting status changes, officer registrations, and key admin activity — recipient is cjtslagosdivision@gmail.com; blocked until a CJTS-owned sender domain is verified
- [x] Live officer tracking: officer duty check-in page (/duty, phone GPS, service no. + clearance ID), admin duty posts with map picking, 24h movement trail, live map in admin console (auto-refresh), location history table + RLS + RPCs
- [x] Adopt uploaded official CJTF emblem: replace placeholder Emblem across header/footer/admin/ID cards, set favicon
- [x] Harden access controls: separate private officer duty check-in code from public verification lookup, restrict internal admin/helper DB functions, and switch location read functions to invoker permissions
- [x] Complete admin portal: mobile-responsive navigation, linked overview KPIs + state breakdown + public verification lookup log, officer check-in code reveal/copy/rotate + optional NIN fix + wing filter + super-admin delete, candidate dossier review modal & search across applications/tips
- [ ] Public officer registration form with staff-only review list; email alert delivery waits for verified sender domain
- [ ] Restricted first-time signup for cjtslagosdivision@gmail.com with display-name profile and Super Admin access; user creates their own password
