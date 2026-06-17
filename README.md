# Mid-Day Meal Management System (MDMMS)

A modern, responsive web application built as a B.Tech CSE Community Service Project to digitalize, track, and optimize the Mid-Day Meal Scheme in government schools.

This application runs entirely in the client-side browser using **HTML5**, **Vanilla CSS**, and **JavaScript (ES6)**. It utilizes **localStorage** as a simulated database, allowing it to preserve states, log attendances, track stocks, and calculate food wastage without requiring a backend server.

---

## 📁 Folder Structure

The project has been generated in:
`C:\Users\joshn\.gemini\antigravity\scratch\mid-day-meal-system`

```
mid-day-meal-system/
│
├── index.html            # Landing / Marketing Page (Public facing)
├── login.html            # Role-Based User Login Page
├── dashboard.html        # Analytical Dashboard (Metrics & graphs)
├── students.html         # Student Registration and Category Directory
├── attendance.html       # Daily Attendance Register & Live Meal Calculator
├── stock.html            # Grains Stock Ledger & Transaction History
├── meals.html            # Menu Guidelines & Meal Distribution Logger
├── wastage.html          # Food Wastage Tracking & Action Logs
├── nutrition.html        # Statutory Nutrition Targets Auditing
├── reports.html          # PDF Print and CSV Report Exporter
│
├── css/
│   └── style.css         # Main stylesheet (Design Tokens, Grid & Flex Components)
│
└── js/
    ├── storage.js        # Simulated Database Engine (LocalStorage Seeding)
    ├── auth.js           # Route Guard, session management
    ├── ui.js             # Shared UI Builder (Injects Sidebar & Header on load)
    ├── dashboard.js      # Dashboard visualizer (Chart.js integration)
    ├── students.js       # Student registration logic
    ├── attendance.js     # Daily attendance marker & auto-deduction formulas
    ├── meals.js          # Meal distributions & cascading wastage logs
    ├── wastage.js        # Wastage charts & sustainability insights
    ├── nutrition.js      # Caloric densities & compliance ratings
    └── reports.js        # CSV downloads & printable layout formats
```

---

## 🚀 How to Run the Project Locally

Since the application runs completely in the browser, you do not need to install complex local databases or compile servers.

### Method 1: Double-Click (Simple)
1. Navigate to `C:\Users\joshn\.gemini\antigravity\scratch\mid-day-meal-system` on your file explorer.
2. Double-click **`index.html`** to open it directly in your Google Chrome, Edge, or Firefox browser.
3. Click on the **Admin Login** button to enter the application.

### Method 2: Live Server (Recommended for IDEs)
If you are using **VS Code**:
1. Open VS Code and open folder: `C:\Users\joshn\.gemini\antigravity\scratch\mid-day-meal-system`
2. Install the extension **"Live Server"** by Ritwick Dey.
3. Click **"Go Live"** at the bottom right status bar.
4. Your browser will automatically open `http://5500/index.html`.

---

## 🔑 Demonstration Accounts (Test Credentials)

The database automatically seeds mock credentials, student profiles, and historical logs on the first load. You can log in using these accounts:

* **School Administrator / Headmaster (Full Access):**
  * **Username:** `admin`
  * **Password:** `password123`
* **Class Teacher (Attendance & Student access):**
  * **Username:** `teacher`
  * **Password:** `password123`
* **Kitchen Staff (Stock & Waste logs):**
  * **Username:** `staff`
  * **Password:** `password123`

---

## 🌟 Key Features to Demonstrate

1. **Automatic Meal Calculation:**
   Go to the **Attendance** page. Mark some students as present. Note how the *Live Meal Calculator* sidebar dynamically updates the required Rice, Dal, Veggies, and Oil weights in real-time.
2. **Auto Stock Deductions:**
   Submit attendance for today. Go to the **Food Stock** page. Notice how the stock quantities have automatically decreased and recorded a matching "Debit" transaction!
3. **Low-Stock Alert Trigger:**
   Go to the **Food Stock** page. Log a "Debit" transaction for Rice so that the quantity drops below 50 kg (the threshold). Now go back to the **Dashboard**. A critical warning banner will flash at the top of the dashboard.
4. **Wastage Cascading:**
   Go to the **Meal Distribution** page. Click *Record Meal Distribution*. Click *Auto-fetch Numbers* for today's date. Adjust the *Actual Eaten* quantity to be less than the *Grains Cooked*. The form will ask for a wastage reason. Save it, then go to the **Wastage Tracking** page to see the compiled statistics.
5. **Nutrition Compliance Auditing:**
   Go to the **Nutrition Monitoring** page. Select today's date. The portal calculates the calorie and protein delivery per child and displays a radial compliance percentage against national rules.
6. **Print & CSV Exports:**
   Go to the **Reports & Audit** page. Choose any report category, adjust dates, and click **Export CSV** (downloads an actual `.csv` file) or **Print / Save PDF** (opens standard printer layout).
