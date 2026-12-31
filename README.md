# Joint Service Compass

📋 SYSTEM DESIGN & ARCHITECTURE BRIEF FOR DYAD
1. VISUAL IDENTIFIER & BRAND SYSTEM
Color Palette: Tactical Navy (#0b132b), Stealth Black (#1c2541), Olive Green (#2f3e46), Gold Accent (#ffb703), Alert Red (#e63946).

Typography: Bold sans-serif headers (Montserrat / Industry) with clean body typography (Inter / Roboto).

UI Theme: Paramilitary, high-contrast, security-focused, responsive desktop and mobile view.

2. NAVIGATION & SITE ARCHITECTURE
Plaintext
[TOP BAR] -> Emergency Hotline | Security Alerts | Personnel Portal Login | Language Switcher
[MAIN MENU]:
├─ HOME
├─ ABOUT THE SERVICE
│  ├─ History & Mission
│  ├─ Leadership & High Command
│  ├─ Organizational Structure
│  └─ Legal Framework & Mandate
├─ OPERATIONS & UNITS
│  ├─ Tactical Field Operations
│  ├─ Counter-Insurgency & Intelligence
│  ├─ Joint Task Taskforces
│  └─ Community Defense & Logistics
├─ RECRUITMENT & ENLISTMENT PORTAL
│  ├─ General Enlistment (Tradesmen & Non-Tradesmen)
│  ├─ Direct Short Service Commission (DSSC)
│  ├─ Requirements & Guidelines
│  └─ Application Status Check / e-Recruitment Login
├─ PUBLIC RELATIONS & MEDIA
│  ├─ Official Press Releases
│  ├─ Security Advisories
│  ├─ Gallery & Video Archive
│  └─ Operational Bulletins
├─ VERIFICATION & PUBLIC SERVICES
│  ├─ Personnel ID & Clearance Verification
│  ├─ Anonymous Threat & Crime Tip Line
│  └─ Missing Persons & Wanted Persons Registry
└─ CONTACT & COMMAND HEADQUARTERS
📝 EXACT COPYWRITING CONTENT FOR WEBPAGE SECTIONS
HERO SECTION (Homepage Top Banner)
Main Headline: CIVIL JOINT TASK SERVICE — SAFEGUARDING THE NATION THROUGH VIGILANCE AND SERVICE

Sub-headline: The official auxiliary defense and community intelligence network, standing side-by-side with statutory security forces to protect territorial integrity and grassroots safety.

Call to Action Buttons:

[ 2026 RECRUITMENT PORTAL ]

[ VERIFY PERSONNEL CLEARANCE ]

[ SUBMIT CONFIDENTIAL TIP ]

SECTION: ABOUT THE SERVICE & MANDATE
1. Mission Statement
"To maintain state security, neutralize grassroots threats, and complement statutory armed forces through disciplined local intelligence, rapid tactical deployment, and strategic community defense."

2. Vision Statement
"To serve as Africa’s most trusted, organized, and integrated auxiliary paramilitary force, fostering peace, stability, and civil resilience across every sector."

3. Core Principles
Vigilance: Unwavering monitoring and defense of vulnerable communities.

Integrity: Strict adherence to tactical discipline, rules of engagement, and human rights standards.

Synergy: Seamless inter-agency integration with the Military, Police, and Civil Defense networks.

Courage: Unyielding dedication to national defense and civil stability.

SECTION: LEADERSHIP & COMMAND STRUCTURE
Plaintext
OFFICE OF THE COMMANDER GENERAL
- High Command Directorate
- Chief of Field Operations (CFO)
- Director of Counter-Intelligence & Reconnaissance
- Chief of Logistics & Supply Chain
- Provost Marshal & Disciplinary Council
- Director of Media & Public Relations (DPR)
SECTION: RECRUITMENT & ENLISTMENT PORTAL (DYAD Instructions)
Recruitment Hero Text:

"Answer the Call to National Duty. Build a Career in Paramilitary Service, Intelligence, and Community Defense."

Categories for Recruitment:
General Enlistment (Regular Cadre): For secondary school graduates and vocational specialists seeking tactical and field deployment.

Direct Short Service Commission (DSSC / Officer Cadre): For degree holders, medical personnel, engineers, cyber analysts, and legal professionals.

Eligibility Standards:
Must be a citizen by birth.

Age Requirement: 18 to 28 years (General Enlistment); up to 30 years for Specialist/DSSC Candidates.

Height Standard: Minimum 1.68m for Males, 1.62m for Females.

Educational Qualification: Minimum of 5 O’Level credits including English and Mathematics.

Clean Background: No felony convictions or pending legal prosecutions. Must provide verifiable endorsements from traditional rulers or local government chairmen.

Step-by-Step Portal Workflow for DYAD:
Step 1: Account Creation via NIN / BVN & Email Verification.

Step 2: Bio-Data & Medical History Form.

Step 3: Educational Qualifications & Certification Uploads.

Step 4: Guarantor & Traditional Institution Endorsement Uploads.

Step 5: Downloadable Acknowledgment Slip & Screening Center Pass.

SECTION: PERSONNEL VERIFICATION SYSTEM (DYAD Functionality Brief)
Section Header: OFFICIAL PERSONNEL BIOMETRIC & CLEARANCE VERIFICATION PORTAL

Description Text:

"To prevent impersonation, illegal security activities, and unauthorized representation, members of the public, private security firms, and statutory agencies can instantly verify the active deployment status of any CJTS officer."

Data Inputs Required:

Service Number / ID Code (e.g., CJTS-2026-8942)

Outputs Rendered Upon Query:

Full Name & Official Rank

Operational Command / State Unit

Active Duty Status (VERIFIED / ACTIVE, SUSPENDED, or DISCHARGED)

Enlistment Date & Clearance ID

Cryptographic Security Seal & Digital Verification QR Code

SECTION: ANONYMOUS INTELLIGENCE & CRIME REPORTING (Tip Line)
Section Header: CONFIDENTIAL INTELLIGENCE DISPATCH SYSTEM

Description Text:

"Your identity remains 100% protected. Help us protect your community by submitting actionable security intelligence, threat alerts, or reports of criminal activity."

Form Fields Required for DYAD:

Incident Category: (e.g., Infiltration/Insurgency, Illegal Arms Trade, Kidnapping Risk, Vandalism, Sabotage, Civil Unrest)

Location/LGA: Droplist of States, Local Governments, and coordinates/landmarks.

Incident Details: Narrative box for actionable intel.

Media Attachment Upload: (Upload photos/audio/documents).

Encrypted Reference Generator: Generates a secure tracking code for follow-ups without requiring personal contact details.

SECTION: PUBLIC RELATIONS, MEDIA & PRESS RELEASES
Sample News Headlines for Placement:
“CJTS Headquarters Announces Commencement of 2026 Nationwide Enlistment Exercise.”

“Joint Security Operations Neutralize Local Threat Networks in Sector 4 Command.”

“Directorate of Training Conducts Advanced Counter-Infiltration Workshop for Field Officers.”

“Press Release: Public Advisory on Unofficial/Fake Security Recruitment Portals.”

SECTION: FOOTER & LEGAL MANDATE
Plaintext
CIVIL JOINT TASK SERVICE (CJTS)
Headquarters Command Complex, Central Business District, FCT, Nigeria.

Emergency Response Center: 112 / 0800-CJTS-HELP
Public Relations Directorate: press@cjts.gov.ng / media@cjts-portal.org
Official Portal: www.cjts-portal.org

Disclaimer: The Civil Joint Task Service operates in strict compliance with state security frameworks, supporting statutory law enforcement and military authorities. Unauthorized use of CJTS uniforms, service IDs, or emblems is punishable under civil and military law.

© 2026 Civil Joint Task Service. All Rights Reserved.

Instructions for your DYAD prompt:
Copy the System Design Architecture above to structure the pages and routes in DYAD.

Tell DYAD to implement Tailwind CSS for styling, using dark paramilitary tones (slate-900, zinc-900, emerald-700, amber-500).

Direct DYAD to build the interactive features: Form Wizard for Recruitment, Search Query Engine for Personnel ID Verification, and Confidential Tip Dispatch Form.

🛡️ DYAD INSTRUCTION: HIGH COMMAND ADMINISTRATIVE DASHBOARD & DATABASEPlaintextAdd a restricted "High Command HQ Admin Portal" accessible only via secure authentication (Role-Based Access Control / Supabase Auth). 

This portal must serve as the central command center for High Command staff to manage personnel, review applications, monitor intelligence tips, and audit operations across all states.
1. ACCESS CONTROL & AUTHENTICATION (Security Architecture)Route: /admin/login and /admin/dashboardAccess Rules:Public users cannot view /admin/*. Redirect unauthenticated or standard users to the main website homepage.Require Multi-Factor Authentication (MFA) or Passcode/Key + Service Number Login for High Command personnel.User Roles:SUPER_ADMIN (Commander General / HQ Admin): Full view and edit permissions nationwide.STATE_COMMANDER (State Operations Director): View and manage personnel/tips restricted to their assigned state.DESK_OFFICER (Recruitment / Tip Desk): View/edit specific operational queues (e.g., vetting applications or intelligence review).2. DASHBOARD OVERVIEW (Main Summary Panel)Provide a real-time analytics dashboard with tactical metric cards and dynamic charts:Key Performance Metric Cards:Total Active Officers: Total nationwide count (Filterable by State, LGA, and Unit).Pending Enlistments: Applications awaiting screening/vetting.Intelligence Alerts Received: Total confidential tip-line submissions (Flagged: High Priority, Medium, Resolved).Verified Clearances Today: Number of personnel ID checks conducted by external agencies/public.Interactive Heatmap / State Selector: Filter overall portal data by State Command (e.g., Borno, Kaduna, Lagos, FCT HQ).3. CORE ADMIN MODULES & FEATURESA. Personnel Management Directory (Personnel Database)A complete, searchable master list of all registered CJTS personnel.Filter Options: State, LGA, Unit Wing (Intelligence, Tactical Field, Logistics, Provost), Rank, and Active Status (Active, Suspended, Discharged, Deceased).Data Fields Displayed:Service Number (e.g., CJTS-2026-8942)Full Name & Profile PhotoRank / Designation (e.g., Commandant, Superintendent, Field Officer I)Assigned State & Local Government Area (LGA) CommandBiometric / NIN Verification StatusEmergency Contact & Guarantor DetailsActions Available:[ Edit Personnel Details ][ Promote / Change Rank ][ Change Duty Status ] (Active, Suspended, Dismissed)[ Print Official ID Card / Digital Badge ]B. e-Recruitment & Enlistment Vetting PortalWhere High Command reviews applicants who submitted through the front-end recruitment form.Application Queue Table: Displays candidate name, applied role (General Enlistment vs. DSSC Specialist), O'Level/Degree status, and automated eligibility score.Vetting Workflow:Document Verification: Preview uploaded NIN, O’Level/Degree certificates, Medical Fitness, and Guarantor forms.Traditional Leader/Guarantor Verification: One-click check to mark guarantor signatures as verified.Screening Decision Controls:[ Approve for Physical Screening ] -> Automatically generates and sends Screening Pass & SMS/Email notification.[ Flag for Further Vetting ][ Reject Application ]C. Confidential Intelligence & Threat Operations RoomA secure desk for reading and processing anonymous tips submitted by citizens.Threat Feed Table:Threat Level Indicator (CRITICAL / RED, ELEVATED / YELLOW, LOW / GREEN).Category (Infiltration, Illegal Arms, Kidnapping Risk, Sabotage, Vandalism).Location Coordinates / LGA / Landmark.Encrypted Tracking Code.Action Controls:[ Dispatch to State Command ][ Attach Field Report ][ Mark Threat as Resolved / Archived ]D. System Audit & Personnel Verification LogAudit Trail: Log every administrative action taken on the backend (e.g., "Admin Officer [ID: 004] updated status of Officer CJTS-2026-8942 to Suspended").Public Verification Monitoring: Shows which Service Numbers are being searched by the public on the front-end verification portal to spot suspicious lookup patterns.4. DATABASE SCHEMA BRIEF FOR DYAD (Backend Setup)Instruct DYAD to generate the backend tables (using Supabase or Neon) with the following structure:   SQL-- 1. Personnel Table
CREATE TABLE personnel (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    service_number VARCHAR(20) UNIQUE NOT NULL,
    full_name VARCHAR(250) NOT NULL,
    rank VARCHAR(100) NOT NULL,
    state_command VARCHAR(100) NOT NULL,
    lga_unit VARCHAR(100) NOT NULL,
    status VARCHAR(50) DEFAULT 'ACTIVE', -- ACTIVE, SUSPENDED, DISCHARGED
    nin_number VARCHAR(11) UNIQUE,
    enlistment_date DATE NOT NULL,
    avatar_url TEXT
);

-- 2. Recruitment Applications Table
CREATE TABLE recruitment_applications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    application_ref VARCHAR(30) UNIQUE NOT NULL,
    full_name VARCHAR(250) NOT NULL,
    category VARCHAR(50) NOT NULL, -- GENERAL_ENLISTMENT, DSSC
    state_of_origin VARCHAR(100) NOT NULL,
    guarantor_status VARCHAR(50) DEFAULT 'PENDING_VERIFICATION',
    vetting_status VARCHAR(50) DEFAULT 'UNDER_REVIEW'
);

-- 3. Intelligence Tips Table
CREATE TABLE intelligence_tips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tracking_code VARCHAR(30) UNIQUE NOT NULL,
    category VARCHAR(100) NOT NULL,
    threat_level VARCHAR(20) DEFAULT 'MEDIUM',
    state VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'NEW'
);

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://joint-service-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/a902a90e-bf77-460c-87b3-d98da915a868).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
