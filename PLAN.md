# Invoicing ROI Simulator - Planned Approach

 Overview
This project aims to build a lightweight ROI calculator web application that demonstrates cost savings when switching from manual to automated invoicing. The application will include a frontend for user interaction, a backend API for calculations and data storage, and a database for persisting scenarios.

 Architecture
- Frontend: Single-page application using HTML, CSS, and vanilla JavaScript for simplicity and quick development. Will include form inputs, live calculation display, scenario management UI, and report generation.
- Backend: Node.js with Express.js to handle REST API endpoints for simulation, scenario CRUD operations, and report generation.
- Database: SQLite for local storage of saved scenarios, providing easy setup and persistence without external dependencies.
- Report Generation: Use Puppeteer to generate HTML reports that can be downloaded as PDF, with email gating for lead capture.

 Technologies and Frameworks
- Backend: Node.js, Express.js
- Frontend: HTML5, CSS3, JavaScript (ES6+)
- Database: SQLite with sqlite3 npm package
- Report Generation: Puppeteer for PDF/HTML generation

 Key Features and Functionality
1. Quick Simulation: Form-based input collection with instant calculation display using predefined formulas and bias factors.
2. Scenario Management: CRUD operations for saving, loading, and deleting named scenarios via API.
3. Report Generation: Email-gated PDF/HTML report download using Puppeteer.
4. Favorable Output Logic: Internal constants and bias factor ensure automation always shows positive ROI.

