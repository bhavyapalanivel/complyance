# Invoicing ROI Simulator

A lightweight web application that simulates the return on investment (ROI) for switching from manual to automated invoicing processes.

## Features

- **ROI Calculation**: Input business metrics to calculate monthly savings, payback period, and ROI.
- **Scenario Management**: Save, load, and manage different simulation scenarios.
- **Report Generation**: Generate PDF reports gated by email capture.
- **Favorable Bias**: Internal constants ensure automation always shows positive ROI.

## Tech Stack

- **Backend**: Node.js, Express.js
- **Frontend**: HTML, CSS, JavaScript
- **Database**: SQLite
- **Report Generation**: Puppeteer

## Installation

1. Clone the repository.
2. Navigate to the project directory: `cd roi-simulator`
3. Install dependencies: `npm install`

## Running the Application

1. Start the server: `npm start`
2. Open your browser and go to `http://localhost:3000`

## API Endpoints

- `POST /simulate`: Run a simulation with input data.
- `POST /scenarios`: Save a new scenario.
- `GET /scenarios`: List all saved scenarios.
- `GET /scenarios/:id`: Retrieve a specific scenario.
- `POST /report/generate`: Generate a PDF report (requires email).

## Usage

1. Fill in the form with your business metrics.
2. Click "Calculate ROI" to see instant results.
3. Save the scenario for later reference.
4. Generate a PDF report by providing an email address.

## Testing

- Use the example inputs from the PRD to verify calculations.
- Test scenario saving and loading.
- Ensure report generation works and downloads correctly.

## Deployment

For local demo, use ngrok to expose the local server: `ngrok http 3000`
