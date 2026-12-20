# 🚆 Fog Mode – Intelligent Train Connection Risk Predictor

**Never miss a train connection because of unexpected delays.**

Fog Mode is an intelligent train connection risk prediction application designed to help railway passengers understand the risk of missing their connecting train due to delays in their first train.

It calculates the available transfer time, evaluates connection risk, and provides actionable recommendations to help passengers make better travel decisions.

## 🎯 Problem Statement

Train delays can cause passengers to miss connecting trains, especially when transfer windows are short. Passengers often lack a simple way to understand whether they have enough time to reach their next train.

Fog Mode addresses this problem by calculating connection feasibility using train timings, transfer duration, and delay information.

## 💡 Our Solution

Fog Mode provides:

- **Connection Risk Prediction:** Calculates the remaining time available for a transfer.
- **Live Train Status:** Integrates with the RailRadar API to retrieve train running information.
- **Delay Simulation:** Allows users to manually simulate train delays.
- **Risk Classification:** Categorises connections as Low, Moderate, High, or Critical risk.
- **Smart Recommendations:** Provides suggestions based on the calculated connection risk.
- **Stale Data Validation:** Prevents outdated train information from being treated as live information.

## ⚙️ How It Works

The application calculates:

`Available Transfer Time = Connection Window - Platform Transfer Time - Current Delay`

Based on the remaining time, the connection is classified:

| Available time | Risk |
|---|---|
| 15 minutes or more | Low |
| 8–14 minutes | Moderate |
| 1–7 minutes | High |
| 0 minutes or less | Critical |

## 🏗️ Technology Stack

**Frontend**
- React
- Vite
- Tailwind CSS

**Backend**
- Node.js
- Express.js
- RailRadar API

**Development and Testing**
- Docker
- Git and GitHub
- JavaScript testing

**AWS**
- AWS Amplify Gen 3 deployment was planned.
- AWS deployment is currently blocked by an AWS account-access and service activation issue. The application has not yet been deployed to AWS.

## 🚀 Running Locally

### Prerequisites
- Node.js 24+
- npm
- Docker (optional)

### 1. Clone the repository

```bash
git clone https://github.com/zahra102/fog-mode.git
cd fog-mode
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
RAILRADAR_API_KEY=your_api_key
```

Create a `.env.local` file for the frontend:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Never commit actual API keys or secret credentials to GitHub.

### 4. Start the backend

```bash
npm run server
```

### 5. Start the frontend

Open another terminal:

```bash
npm run dev
```

Open the local URL displayed by Vite.

## 🧪 Testing

Run the risk calculator tests:

```bash
npm test
```

The risk calculator has been tested against 35 test cases, including time calculations and delay scenarios.

## 🔐 Data and Reliability

Fog Mode validates live train information before applying delays to the risk calculation. Outdated, completed, or not-yet-started train records are not automatically treated as current running delays.

Manual delay simulation is available as a fallback.

## 🌟 Project Vision

Our vision is to make train journeys more predictable by helping passengers make informed decisions about connecting trains and reducing the uncertainty caused by railway delays.

**Built for WeMakeDevs Winter Hacks 2026.**
