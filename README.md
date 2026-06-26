<div align="center">

# 🎯 AuraHealth: AI Doctor Assignment System

### Clinical Report OCR, AI-Powered Triage, and Smart Doctor Routing

[![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)](https://supabase.com/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-8E75C2?style=for-the-badge&logo=googlegemini&logoColor=white)](https://deepmind.google/technologies/gemini/)

*A modern, robust healthcare platform for clinical report parsing, featuring Google Gemini-powered triage, automated doctor assignment, and secure admin overlays. Built with Next.js, TypeScript, Prisma, and Supabase.*

</div>

---

## 🌐 Live Deployment

Access the live platform hosted on Vercel:

👉 **Production URL**: [https://intership-project-shotlin.vercel.app](https://intership-project-shotlin.vercel.app)

> [!NOTE]
> To seed the initial administrative and physician accounts on your database, run the seed handler by visiting `https://intership-project-shotlin.vercel.app/api/auth/seed` in your browser.

### 🔑 Test Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **System Administrator** (Admin) | `admin@aurahealth.com` | `AdminPassword123!` |
| **Cardiology Specialist** (Doctor) | `sarah.jenkins@aurahealth.com` | `DoctorPassword123!` |

---

## ✨ Features at a Glance

<table>
<tr>
<td width="50%">

### 🎯 Core Features
- 📝 **Medical Report Uploads** - Seamless PDF and image report submission.
- 🔍 **Automated OCR Parsing** - Intelligent text extraction from uploaded attachments.
- 🤖 **Gemini Triage Engine** - AI-powered clinical classification and analysis.
- 🩺 **Specialist Routing** - Dynamic matching of reports to specialized doctors.
- 🌓 **Premium Glass Theme** - Sleek clinical dark mode with liquid glassmorphism.
- 📱 **Responsive Design** - Works perfectly on desktops, tablets, and mobile devices.

</td>
<td width="50%">

### 🚀 Advanced Features
- 🛡️ **Role-Based Workspaces** - Custom portals for Patients, Doctors, and Admins.
- ⚖️ **Triage Adjustments** - Administrative overrides for clinical details and urgency levels.
- 📂 **Prisma & Supabase DB** - Robust PostgreSQL schema with Prisma ORM client.
- 🔒 **Secure Authorization** - Hashed credentials and JWT session authentication.
- 📋 **System Audit Logging** - Track overrides, re-runs, and system routing events.
- ⚡ **Turbopack Dev Speed** - Fast builds and HMR using Next.js Turbopack.

</td>
</tr>
</table>

---

## 🚀 Tech Stack

<div align="center">

![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-2D3748?style=for-the-badge&logo=prisma&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Google Gemini](https://img.shields.io/badge/Google_Gemini-8E75C2?style=for-the-badge&logo=googlegemini&logoColor=white)

</div>

### Frontend
- **Next.js 16 (App Router)** with TypeScript
- **Tailwind CSS** + custom glassmorphism design system
- **Framer Motion** for fluid micro-animations and route transitions
- **Lucide React** for clean iconography

### Backend & Database
- **Supabase** (PostgreSQL) hosted cloud database
- **Prisma Client** (ORM) mapping and syncing schema types
- **Next.js Route Handlers** implementing JWT auth sessions, OCR, and AI pipelines
- **Bcryptjs** password hashing

### AI & Analysis Engine
- **Google Gemini API** SDK analyzing transcript context and medical data
- **OCR Text Extraction Engine** parsing uploaded PDFs and images into structured medical text

---

## 📂 Project Structure

```
intership project [shotlin]/
│
├── 📁 app/
│   ├── 📁 admin/          # Admin patient/doctor dashboards & triage override panels
│   ├── 📁 doctor/         # Doctor case review dashboard, profile, & details
│   ├── 📁 patient/        # Patient report uploads, history, & status boards
│   ├── 📁 api/            # API endpoints (Auth, OCR, Gemini triage, Seeding)
│   └── 📁 generated/      # Output location of generated Prisma types
│
├── 📁 components/
│   ├── 📁 glass/          # Reusable glassmorphic UI components (GlassCard, GlassButton, etc.)
│   └── SpaceBackground.tsx# Dark clinical hospital overlay and radial glowing backdrop
│
├── 📁 prisma/
│   └── schema.prisma      # Prisma database models & relationships
│
├── 📁 services/
│   ├── 📁 admin/          # Administrative business logic
│   ├── 📁 doctor/         # Doctor listing & review status hooks
│   ├── 📁 ocr/            # OCR extraction wrappers
│   └── gemini.ts          # Google Gemini generative AI clinical routing config
│
├── 📄 .env                # Secret environment variables (DB URLs, API Keys)
└── 📄 README.md           # You are here!
```

---

## ⚙️ How It Works

### 1️⃣ **Report Upload & OCR (Patient)**
```
Upload Document (PDF/Image) 
     ↓
Trigger OCR Extraction Service 
     ↓
Save Structured Transcript Text to Report Record
```

### 2️⃣ **AI Triage & Categorization (Gemini)**
```javascript
// Services: services/gemini.ts
// Call Gemini to classify the OCR clinical transcript
const prompt = `Analyze this clinical report transcript...`;
const response = await model.generateContent(prompt);
const parsedResult = JSON.parse(response.text);

// Returns: Suggested Category, Urgency Level, Confidence Score, Medical Keywords, and Reasoning
```
AI classifications automatically update the record and trigger the smart physician routing system.

### 3️⃣ **Smart Specialist Routing**
```
Match Suggested Specialty Category → Find Available Physicians → Auto-Route Case to Active Doctor
```

### 4️⃣ **Manual Routing Override & Controls (Admin)**
```
Review Auto-Triage Logs → Manually Assign Doctor (Override) or Trigger Re-Extraction/Re-Analysis
```

---

## 🎯 API Integration & Database Schema

### Prisma Database Architecture (PostgreSQL)
```prisma
// User Role Definitions
enum UserRole {
  PATIENT
  DOCTOR
  ADMIN
}

// Specialty Categories
enum DoctorCategory {
  GENERAL_PHYSICIAN
  CARDIOLOGIST
  NEUROLOGIST
  PEDIATRICIAN
  DERMATOLOGIST
  ORTHOPEDIC
  GYNECOLOGIST
  ENT_SPECIALIST
  DIABETOLOGIST
  OTHER
}

// User Record model
model User {
  id              String           @id @default(uuid())
  fullName        String
  email           String           @unique
  password        String
  role            UserRole
  createdAt       DateTime         @default(now())
}

// Medical Reports model
model PatientReport {
  id               String             @id @default(uuid())
  patientId        String
  symptoms         String             @db.Text
  uploadedFile     String
  fileType         String
  reportTranscript String             @db.Text
  ocrStatus        OCRStatus          @default(UPLOADING)
  status           ReportStatus       @default(PENDING)
  assignedDoctorId String?
  aiAnalysisLogs   AIAnalysisLog[]
  assignments      DoctorAssignment[]
}
```

---

## 🚧 Setup & Installation

### Prerequisites
- Node.js 18+
- Supabase account (PostgreSQL Database)
- Google AI (Gemini) API Key

### 1. Clone the Repository
```bash
git clone https://github.com/Shubham1392003/intership-project-shotlin.git
cd intership-project-shotlin
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Variables
Create a `.env` file in the root directory:
```env
DATABASE_URL="postgresql://postgres:Shubham%40123@db.pspbuuhjtxuvgbabehoc.supabase.co:5432/postgres?schema=public"
NEXT_PUBLIC_SUPABASE_URL="https://pspbuuhjtxuvgbabehoc.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="sb_publishable_AQOMzVufd1y2gMekBxy3Jw_8dbROcxl"
GEMINI_API_KEY="your_google_gemini_api_key"
JWT_SECRET="your_custom_jwt_secret"
```

### 4. Push Database Schema
```bash
npx prisma db push
```

### 5. Seed initial Accounts (Admin & Doctors)
Once the server is running, hit the database seed endpoint in your browser to generate default clinical test data:
```
http://localhost:3000/api/auth/seed
```

### 6. Run the Application
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## 💡 Key Features Breakdown

### 🤖 Google Gemini Triage Engine
- Automatically parses clinical parameters, recognizing medical keywords.
- Suggests doctor categories (e.g. `CARDIOLOGIST`) and evaluates urgency from `LOW` to `CRITICAL`.
- Returns clear reasoning, assisting administrators during triage reviews.

### 🩺 Dynamic Physician Routing
- Instantly matches reports with doctors that are marked as `AVAILABLE` inside the AI-suggested category.
- Administrators can override assignments manually at any time using the Admin Console.

### 📋 Full System Auditing
- Tracks modifications made to doctor records, manual routing assignments, OCR re-extractions, and AI re-analyses.

---

## 👨💻 Author

<div align="center">

### **Developed & Built by Shubham Madhav Kendre**

*AI/ML & Full Stack Developer*

[![Portfolio](https://img.shields.io/badge/Portfolio-FF5722?style=for-the-badge&logo=google-chrome&logoColor=white)](https://sk-coral.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-100000?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Shubham1392003)
[![Instagram](https://img.shields.io/badge/Instagram-E4405F?style=for-the-badge&logo=instagram&logoColor=white)](https://www.instagram.com/shubham.x003/)

</div>

---

<div align="center">

### ⭐ Star this repo if you found it helpful!

**Made with ❤️ and lots of ☕**

</div>
