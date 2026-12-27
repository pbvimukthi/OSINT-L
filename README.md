# OSNIT-L | CV Generator & Record Manager

**A modern, privacy-focused information management and CV generation application.**

OSNIT-L is a modern web application designed to organize personal and professional information into structured records and generate clean, professional CV documents.

Built with modern web technologies, OSNIT-L provides a responsive interface, browser-based data storage, PDF generation, and manual backup and restoration capabilities.

---

## Overview

OSNIT-L combines structured information management with professional document generation in one application.

Users can create detailed profiles, organize information into different categories, save multiple records, and generate PDF documents using the information they provide.

The application is designed around local data management, allowing records to remain in the user's browser without requiring a cloud database or external account.

## Features

### CV Generator
- Create detailed personal and professional profiles.
- Upload and manage profile photographs.
- Organize information into structured sections.
- Add multiple entries to supported fields.
- Automatically calculate age from date of birth.
- Generate professional A4 PDF documents.
- Download CVs directly to your device.

### Record Management
- Save and manage multiple profiles.
- Browse records in a portfolio-style directory.
- Search saved records.
- View individual profiles on dedicated pages.
- Rename, edit, duplicate, and delete records.
- Generate PDFs from previously saved records.

### Local Data Storage
- Store records using IndexedDB.
- Keep information within the local browser environment.
- Preserve records across page refreshes and browser restarts.
- No mandatory account registration.
- No cloud database dependency.

### Backup & Restoration
- Export records into a portable JSON backup.
- Include profile information and photographs in backups.
- Import backups from another browser or computer.
- Merge imported records with existing records.
- Replace existing records through a confirmation process.
- Validate backup files before importing.

### Modern User Interface
- Responsive application layout.
- Clean and minimal design.
- Modern interactions and animations.
- Smooth navigation between application sections.
- Portfolio-style record presentation.

---

## Information Categories

OSNIT-L organizes profile information into eight main categories.

| Category | Information |
|---|---|
| Personal Identifiers | Full name, aliases, date of birth, age, gender, nationality |
| Location & Contact | Addresses, phone numbers, email addresses, GPS locations |
| Professional & Educational Background | Employment, resumes, degrees, certifications |
| Online Presence & Activity | Social media, blogs, websites, GitHub repositories |
| Financial & Legal Records | Property, business affiliations, court records, political information |
| Relationships & Social Circles | Family, friends, connections, relationship information |
| Behavioral & Interest Insights | Hobbies, travel, shopping preferences, opinions |
| Extra Notes | Additional information and personal notes |

The application supports repeatable entries where applicable, allowing users to organize multiple items under the same category.

---

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js | Application framework |
| React | User interface |
| TypeScript | Type safety |
| Tailwind CSS | Styling and responsive layouts |
| Framer Motion | Animations and transitions |
| Lucide React | Interface icons |
| jsPDF | PDF document generation |
| IndexedDB | Local browser database |

---

## Getting Started

Follow these instructions to run OSNIT-L locally.

### Prerequisites

Make sure you have installed:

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

### 5. Open the Application

Visit:

```text
http://localhost:3000
```

The application should now be running locally.

---

## Data Storage & Privacy

OSNIT-L is designed with a local-first data storage approach.

- Profile records are stored in the browser using IndexedDB.
- Profile photographs are stored locally with their associated records.
- Backup and restoration are handled through local JSON files.
- The application does not require a cloud database for its local record-management functionality.

**Important:** Browser storage is not a substitute for a permanent backup. Clearing browser site data, removing the browser profile, or using another browser or computer may make locally stored records unavailable.

Users should regularly export backups and store them somewhere safe.

### Responsible Use

OSNIT-L is intended for legitimate information organization, educational research, and documentation.

Users are responsible for ensuring they have appropriate authorization and a lawful reason to collect, store, or process information about other people.

The application should not be used for harassment, unauthorized surveillance, identity theft, doxxing, or other unlawful activities.

---

## Backup & Restore

OSNIT-L supports manual data backup and restoration.

### Export Backup
1. Open the Records section.
2. Select **Export Backup**.
3. Save the generated JSON file.
4. Keep the backup in a secure location.

### Import Backup
1. Open the Records section.
2. Select **Import Backup**.
3. Choose a previously exported backup file.
4. Review the backup information.
5. Choose whether to merge records or replace existing records.
6. Confirm the operation.

Always verify your backup before deleting or replacing existing records.

---

## Project Structure

The application follows a modular Next.js project structure.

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

*Note: This is an illustrative structure. Actual folders and filenames may differ depending on the current implementation.*

---

## Development

Start the development server:

```bash
npm run dev
```

Create a production build:

```bash
npm run build
```

Run the production application:

```bash
npm run start
```

Run the code linter, if configured:

```bash
npm run lint
```

---

## Repository

**GitHub:**  
https://github.com/pbvimukthi/OSINT-L

---

## License

No open-source license has been specified yet.

Unless a license is added to this repository, the project should not be assumed to be available for unrestricted reuse, modification, or redistribution.

---

## Author

**Developed by R3DF0X**

GitHub: [@pbvimukthi](https://github.com/pbvimukthi)

---

<p align="center">
  <b>OSNIT-L</b><br>
  Organize Information. Generate Documents. Stay in Control.
</p>
