# 888Africa Tools

A portal for 888Africa utilities and calculators.

## 📚 Reference
- [Betslip Calculations (Google Sheet)](https://docs.google.com/spreadsheets/d/1OI17PEMPqbJLjkuArShXij3N9ZjQB7mchccgSogrAEo/edit?gid=0#gid=0)

## 🚀 Getting Started

### Prerequisites
- Node.js installed
- Firebase CLI installed (`npm install -g firebase-tools`)

### 🛠️ Development (Boot Services)

To start the local development server:

1.  **Install dependencies** (first time only):
    ```bash
    npm install
    ```

2.  **Start the dev server**:
    ```bash
    npm run dev
    ```
    The app will be available at `http://localhost:3000`.

### 📦 Build & Deploy

To deploy the application to Firebase Hosting:

1.  **Login to Firebase** (one time setup):
    ```bash
    firebase login
    ```

2.  **Deploy Updates**:
    ```bash
    npm run build
    firebase deploy
    ```

## 🌍 Live Environments

| Environment | URL | Description |
| :--- | :--- | :--- |
| **Production / Staging** | [https://a-tools-stg.web.app](https://a-tools-stg.web.app) | The live version of the application. |
| **Local Development** | [http://localhost:3000](http://localhost:3000) | Your local testing environment. |

## 🔄 QA Workflow

How to test changes:

1.  **Local Testing (Real-time)**:
    - Run `npm run dev`.
    - Make code changes.
    - The browser at `http://localhost:3000` updates instantly (Hot Module Replacement).
    - **Use this for 99% of your development.**

2.  **Live Testing (The "Real Web")**:
    - Once you are happy with your local changes:
    - Run `npm run build && firebase deploy`.
    - Visit [https://a-tools-stg.web.app](https://a-tools-stg.web.app) to see the changes on the internet.
    - Share this URL with others for feedback.

## 🏗️ Project Structure
- `src/pages`: Application pages (Landing, Login, etc.)
- `src/tools`: Utility components (Betslip Calculator)
- `src/contexts`: Global state (AuthContext)
- `src/firebase.ts`: Firebase configuration
