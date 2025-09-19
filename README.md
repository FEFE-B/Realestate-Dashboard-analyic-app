## 🔧 Project Overview

- **Frontend:** React + Chart.js  
- **Backend:** Node.js + Express + MongoDB  
- **Automation:** Cron jobs, PDF reports, email delivery, and CI/CD with GitHub Actions  
- **Use Case:** Real estate or logistics companies needing KPI tracking and insights

---

## 🧭 Step-by-Step Instructions (For Agent Mode)

### 🟩 Step 1: Scaffold Backend Folder

**Prompt for Agent Mode:**
```
Create a folder named `backend` with Express server setup, MongoDB connection via mongoose, and folders for models, routes, and controllers. Include models for Client, Property, and Report.
```

---

### 🟦 Step 2: Set Up Frontend App

**Prompt:**
```
Create a folder named `frontend` and initialize a React app. Install Chart.js and Axios. Create a basic dashboard layout with a sidebar and charts section.
```

---

### 🟨 Step 3: KPI Processing Script

**Prompt:**
```
In backend/utils, write a script that takes an array of properties and calculates:
- Average property value
- Vacancy rate
- Rental yield
- Time-on-market
Store results as a JSON object for the Reports model.
```

---

### 🟥 Step 4: Scheduled Cron Job

**Prompt:**
```
Add a `cron.js` script that runs daily at 2AM. It fetches new data from the database, applies the KPI engine, and stores results in the `reports` collection. Include error logging and send an email alert on failure.
```

---

### 🟪 Step 5: PDF Report Generator

**Prompt:**
```
Write a Node.js script using `pdfkit` that takes a client's KPI results and generates a professional PDF summary. Email this to the client using `nodemailer` every Monday. Make it work for multiple clients using a JSON config file.
```

---

### 🟫 Step 6: React KPI Dashboard

**Prompt:**
```
In the frontend, use Chart.js to visualize:
- Property value trends over months
- Occupancy rate gauge
- Vacancy rate as a bar or line chart
Fetch data from the backend `/reports/:clientId` route.
```

---

### 🟧 Step 7: Add Dev Scripts

**Prompt:**
```
Update `package.json` files with scripts:
- Backend: "dev": "nodemon index.js"
- Frontend: "start": "react-scripts start"
```

---

### ⚙️ Step 8: GitHub Actions for Automation

**Prompt:**
```
Create a `.github/workflows/deploy.yml` file to:
- Run the KPI cron job nightly
- Deploy frontend/backend to Vercel or other host
- Send Slack summary using webhook URL from environment variable
```

---

### 📦 Step 9: Setup Environment Files

**Prompt:**
```
Create `.env` with the following:
MONGO_URI=
EMAIL_HOST=
EMAIL_PORT=
EMAIL_USER=
EMAIL_PASS=
SLACK_WEBHOOK=
```

Also generate `.env.example` for safe repo inclusion.
```

---

## 🚀 Deployment Notes

- Use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) for remote DB hosting  
- Deploy frontend with Vercel, Netlify, or Surge  
- Host backend on Render, Railway, or similar PaaS

---

## 🧪 Testing Suggestions

- Seed test data using a script in `backend/scripts/seed.js`  
- Use Thunder Client or Postman to test routes  
- Add chart placeholders while developing frontend logic

---
