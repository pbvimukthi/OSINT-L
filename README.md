# OSNIT-L | CV Generator & Record Manager

<p align="center">
  <b>Organize Information. Generate Documents. Stay in Control.</b>
</p>

<p align="center">
  A modern, privacy-focused information management and CV generation application.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Framework-Next.js-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/Library-React-61DAFB?logo=react&logoColor=black" alt="React" />
  <img src="https://img.shields.io/badge/Language-TypeScript-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Storage-IndexedDB-orange" alt="IndexedDB" />
  <img src="https://img.shields.io/badge/Platform-Web-4285F4" alt="Web" />
</p>

---

## Overview

**OSNIT-L** is a modern web application designed to organize personal, professional, and publicly sourced information into structured records and generate professional PDF documents.

Combining a CV generator with a portfolio-style record management system, OSNIT-L provides a centralized environment for creating profiles, organizing information, managing multiple records, and generating downloadable documents.

Built with modern web technologies, the application focuses on simplicity, usability, and local-first data management.

Unlike cloud-dependent platforms, OSNIT-L is designed to keep its records within the user's browser, giving users direct control over their locally stored information and backups.

## Table of Contents

- [Features](#features)
- [Information Categories](#information-categories)
- [Technology Stack](#technology-stack)
- [Getting Started](#getting-started)
- [Application Structure](#application-structure)
- [Data Storage and Privacy](#data-storage-and-privacy)
- [Backup and Restoration](#backup-and-restoration)
- [Development Commands](#development-commands)
- [Responsible Use](#responsible-use)
- [Future Development](#future-development)
- [Repository](#repository)
- [License](#license)
- [Author](#author)

---

## Features

### 01. CV Generator

Create detailed, structured profiles and turn them into professional PDF documents.

- Create comprehensive personal and professional profiles.
- Upload, preview, change, and remove profile photographs.
- Organize information into dedicated sections.
- Add multiple entries to supported fields.
- Automatically calculate age using date of birth.
- Generate professional A4 PDF documents.
- Download CVs directly to your device.
- Generate documents from both new and saved records.

### 02. Record Management

Manage multiple profiles through a clean, portfolio-style interface.

- Create and save multiple records.
- Browse profiles through a dedicated records directory.
- Search for saved records.
- Open individual profiles on dedicated pages.
- Rename records without modifying their original profile names.
- Edit existing records.
- Duplicate records.
- Delete records with confirmation.
- Generate PDFs from saved profiles.

### 03. Local-First Data Storage

Keep your information accessible without depending on a cloud database.

- Store records using IndexedDB.
- Store profile photographs alongside their associated records.
- Preserve records across page refreshes and browser restarts.
- No mandatory account registration.
- No cloud database dependency for local record management.
- Maintain separate draft and saved-record data.

### 04. Backup and Restoration

Transfer and protect your records using portable JSON backup files.

- Export records into a self-contained JSON backup.
- Include profile information and photographs.
- Preserve record identifiers and metadata.
- Import backups from another browser or computer.
- Merge imported records with existing records.
- Replace existing records after explicit confirmation.
- Validate backup files before importing.
- Handle unsupported formats and corrupted files safely.

### 05. Modern User Experience

Designed to provide a clean and intuitive application experience.

- Responsive layouts for desktop, tablet, and mobile.
- Minimal and professional interface.
- Smooth navigation and transitions.
- Modern animations and interactive components.
- Portfolio-style profile presentation.
- Consistent visual design and typography.

---

## Information Categories

OSNIT-L organizes information into eight primary categories.

| Category | Included Information |
|---|---|
| Personal Identifiers | Full name, aliases, date of birth, age, gender, nationality |
| Location & Contact | Addresses, phone numbers, email addresses, GPS locations |
| Professional & Educational Background | Employment history, resumes, academic degrees, certifications |
| Online Presence & Activity | Social media profiles, blogs, websites, GitHub repositories |
| Financial & Legal Records | Property, business affiliations, court records, political information |
| Relationships & Social Circles | Family, relatives, friends, connections, relationship information |
| Behavioral & Interest Insights | Hobbies, travel history, shopping preferences, opinions |
| Extra Notes | Additional information and personal notes |

Supported fields can contain multiple entries where applicable, allowing users to maintain organized and detailed records.

---

## Technology Stack

OSNIT-L is built using a modern frontend technology stack.

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | Component-based user interface |
| TypeScript | Type safety and maintainability |
| Tailwind CSS | Styling and responsive layouts |
| Framer Motion | Animations and transitions |
| Lucide React | Interface icons |
| jsPDF | PDF document generation |
| IndexedDB | Local browser database |

---

## Getting Started

Follow the instructions below to run OSNIT-L on your local machine.

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/)
- [Git](https://git-scm.com/)
- npm (included with Node.js)

### 1. Clone the Repository

```bash
git clone https://github.com/pbvimukthi/OSINT-L.git
```

### 2. Navigate to the Project Directory

```bash
cd OSINT-L
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Start the Development Server

```bash
npm run dev
```

### 5. Open OSNIT-L

Visit the following address in your browser:

```text
http://localhost:3000
```

You should now be able to access the application locally.

---

## Application Structure

OSNIT-L follows a modular Next.js App Router architecture.

```text
OSINT-L/
│
├── app/
│   ├── page.tsx
│   ├── layout.tsx
│   ├── globals.css
│   └── records/
│       ├── page.tsx
│       └── [id]/
│           └── page.tsx
│
├── components/
│   ├── ui/
│   ├── cv/
│   └── records/
│
├── lib/
│   ├── db/
│   ├── pdf/
│   └── backup/
│
├── public/
│
├── types/
│
├── package.json
├── tsconfig.json
├── next.config.ts
└── README.md
```

*The structure above is illustrative. Actual project directories and filenames may vary depending on the implementation.*

---

## Data Storage and Privacy

OSNIT-L follows a local-first storage approach.

### How Data Is Stored

- Profile records are stored in the browser using IndexedDB.
- Profile photographs are stored locally with their associated records.
- Drafts and saved records are managed separately.
- Backup and restoration operations are performed locally through JSON files.
- No cloud database is required for the local record-management functionality.

### Important Storage Considerations

Local browser storage is not equivalent to permanent storage.

Records may become unavailable if:

- Browser site data is cleared.
- The browser profile is removed.
- The browser is reinstalled without preserving its data.
- A different browser or computer is used.

Users are encouraged to export backups regularly and store them in a secure location.

---

## Backup and Restoration

OSNIT-L includes manual backup and restoration functionality to help users maintain control over their records.

### Exporting a Backup

1. Open the Records section.
2. Select **Export Backup**.
3. Save the generated JSON file.
4. Store the backup somewhere secure.

### Importing a Backup

1. Open the Records section.
2. Select **Import Backup**.
3. Choose a previously exported JSON file.
4. Review the backup information.
5. Select the desired import method.
6. Confirm the operation.

### Import Methods

| Method | Description |
|---|---|
| Merge Records | Import new records while preserving existing records |
| Replace All Records | Replace the current record collection with the imported records |

Always verify backup files before performing a replacement operation.

---

## Development Commands

Useful commands for local development and production builds.

| Command | Description |
|---|---|
| `npm install` | Install project dependencies |
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Start the production server |
| `npm run lint` | Run the configured linter |

*Some commands may depend on the scripts configured in package.json.*

---

## Responsible Use

OSNIT-L is intended for legitimate information organization, educational research, documentation, and professional profile management.

Users are responsible for ensuring that they have appropriate authorization and a lawful basis to collect, store, or process information about other individuals.

OSNIT-L must not be used for:

- Harassment or intimidation.
- Unauthorized surveillance.
- Identity theft or impersonation.
- Doxxing or malicious exposure of personal information.
- Any unlawful or harmful activity.

Users should handle personal and sensitive information responsibly and apply appropriate security measures when storing or sharing records.

---

## Future Development

Potential areas for future improvement include:

- Additional PDF customization options.
- Enhanced record search and filtering.
- Improved data validation.
- Additional export formats.
- Accessibility improvements.
- Expanded profile management capabilities.

---

## Repository

<p align="center">
  <a href="https://github.com/pbvimukthi/OSINT-L">
    <img src="https://img.shields.io/badge/GitHub-View%20Repository-181717?style=for-the-badge&logo=github" alt="View on GitHub" />
  </a>
</p>

**Repository:** https://github.com/pbvimukthi/OSINT-L

---

## License

No open-source license has currently been specified.

Unless a license is added to this repository, all rights are reserved by the copyright holder. Permission should be obtained before redistributing or reusing the project's code.

---

## Author

**Developed by R3DF0X (The Ancestral Creator)**

GitHub: [@AC037](https://github.com/AC037)

---

<p align="center">
  <b>OSNIT-L</b>
  <br />
  <i>Organize Information. Generate Documents. Stay in Control.</i>
  <br /><br />
  Made with dedication by R3DF0X.
</p>
