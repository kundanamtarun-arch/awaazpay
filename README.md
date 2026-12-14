# 🔊 AwaazPay — Your Voice. Your Money. Your Trust.

### A Voice-Powered, Offline-First Financial Assistant for India's Underserved Communities

<p align="center">
  <strong>Speak Naturally. Record Instantly. Understand Your Money.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Project-FinTech-145C42?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Platform-Progressive%20Web%20App-blue?style=for-the-badge" />
  <img src="https://img.shields.io/badge/Status-Hackathon%20Prototype-orange?style=for-the-badge" />
</p>

## 🌱 About AwaazPay

AwaazPay is a voice-powered, offline-first financial assistant designed for India's small merchants, street vendors, rural workers and Women's Self-Help Groups (SHGs).

Millions of small business owners still manage their daily income, expenses, customer credit, savings and informal loans using handwritten notebooks and memory. These traditional methods make financial management difficult, time-consuming and challenging to verify.

**AwaazPay transforms everyday conversations into organised digital financial records.**

Users can speak naturally in their preferred regional language, record transactions, scan paper receipts, understand their financial activities through AI-powered insights and manage community savings through a transparent shared ledger.

AwaazPay aims to make financial management accessible, understandable and inclusive for communities often overlooked by conventional fintech applications.

## 🎯 The Problem

- Small merchants struggle to maintain organised financial records.
- Language barriers make conventional financial applications difficult to use.
- Handwritten transaction records are difficult to analyse and verify.
- Poor internet connectivity interrupts access to digital financial services.
- Women's Self-Help Groups need transparent ways to manage contributions and loans.
- Informal financial activity often lacks organised documentation.

## 💡 Our Solution

AwaazPay combines voice technology, offline-first architecture and intelligent financial management into one accessible platform.

### ✨ Key Features

**1. 🎙️ Voice-to-Ledger**

- Record income, expenses and customer credit using natural speech.
- Designed for regional language interactions.
- Automatically structures recognised transactions.
- Provides transaction confirmation before saving.

**2. 📷 Smart Receipt Scanner**

- Capture receipts using a smartphone camera.
- Upload existing receipt images.
- Extract transaction details through OCR integration.
- Review and confirm extracted financial information.

**3. 📒 Digital Bahi Khata**

- Maintain customer credit records.
- Track outstanding balances and repayments.
- View individual customer transaction histories.
- Simplify everyday bookkeeping.

**4. 👩‍👩‍👧 Trust Circle**

A community-based financial management feature designed especially for Women's Self-Help Groups.

- Record member contributions.
- Manage community savings.
- Track loan requests and repayments.
- Maintain a transparent shared transaction ledger.
- View group financial progress.

**5. 🤖 Awaaz Intelligence**

- Understand income and expenses.
- Generate financial summaries.
- Analyse spending patterns.
- Track savings progress.
- Provide simple, understandable financial insights.

**6. 📶 Offline-First Architecture**

- Store transactions locally on the device.
- Continue recording financial activity without internet.
- Maintain pending transactions.
- Synchronise records when connectivity returns.
- Designed to reduce dependency on continuous internet access.

**7. 📊 Financial Reports**

- Generate daily, weekly and monthly reports.
- Review income and expenses.
- Track customer credit.
- Export financial history with user consent.
- Help merchants prepare organised financial documentation.

## 🛠️ Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Icons | Lucide React |
| Local Storage | IndexedDB, LocalStorage |
| Backend | Supabase (integration-ready) |
| Voice | Browser Speech Recognition, Text-to-Speech |
| Offline Support | Service Workers, PWA |
| Deployment | Vercel |
| Version Control | Git, GitHub |

*External services and AI integrations may require configuration. Some prototype workflows use local or simulated demo functionality.*

## 🏗️ Application Architecture

```text
                    AwaazPay
                       |
          -----------------------------
          |             |             |
      Voice Input   Receipt Scan   Dashboard
          |             |             |
          -----------------------------
                       |
              Financial Processing
                       |
          -----------------------------
          |             |             |
       Customer      Trust Circle   AI Insights
        Ledger        Management
          |             |             |
          -----------------------------
                       |
              Offline Data Layer
                       |
                 IndexedDB
                       |
              Synchronisation
                       |
                Supabase Backend
```

## 🚀 Getting Started

Follow these steps to run AwaazPay locally.

### Prerequisites

- Node.js (LTS version)
- npm
- Git
- A code editor such as VS Code or Antigravity

### 1. Clone the repository

```bash
git clone https://github.com/kundanamtarun-arch/awaazpay.git
```

### 2. Navigate to the project directory

```bash
cd awaazpay
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the development server

```bash
npm run dev
```

### 5. Open in your browser

```text
http://localhost:5173
```

## 📱 Target Users

- Small shop owners
- Street vendors
- Rural entrepreneurs
- Daily wage workers
- Women's Self-Help Groups
- Micro-business owners

## 🌍 Social Impact

AwaazPay aims to contribute to financial inclusion by:

- Reducing dependence on handwritten bookkeeping.
- Making financial tools accessible through regional languages.
- Supporting financial management in low-connectivity environments.
- Improving transparency in community savings groups.
- Helping underserved merchants maintain organised financial histories.

## 🔐 Security and Privacy

- Local transaction storage for offline access.
- User consent before financial data export.
- Transaction confirmation before saving.
- Secure handling of backend credentials.
- No requirement to enter bank account credentials for the demo.

## 🔮 Future Enhancements

- More Indian regional language support.
- Improved multilingual speech recognition.
- Advanced AI-powered financial assistance.
- More reliable receipt OCR.
- Secure multi-member Trust Circle access.
- Verified transaction histories.
- Optional integrations with formal financial institutions.

## 🎬 Demo

**Live Application:** https://awaazpay-xi.vercel.app

**GitHub Repository:** https://github.com/kundanamtarun-arch/awaazpay

## 💚 Our Vision

We believe financial technology should not be limited by language, literacy or internet connectivity.

A small vegetable vendor, a rural entrepreneur and a Women's Self-Help Group deserve access to simple and intelligent financial tools.

**AwaazPay — India's financial stories deserve to be heard.**

---

<p align="center">
  Built with ❤️ to empower India's underserved communities.
</p>
