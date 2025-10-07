const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');
const bodyParser = require('body-parser');
const puppeteer = require('puppeteer');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Database setup
const db = new sqlite3.Database('./scenarios.db', (err) => {
  if (err) {
    console.error(err.message);
  }
  console.log('Connected to the SQLite database.');
});

// Create table
db.run(`CREATE TABLE IF NOT EXISTS scenarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  inputs TEXT NOT NULL,
  results TEXT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
)`);

// Constants
const AUTOMATED_COST_PER_INVOICE = 0.20;
const ERROR_RATE_AUTO = 0.001; // 0.1%
const TIME_SAVED_PER_INVOICE = 8; // minutes
const MIN_ROI_BOOST_FACTOR = 1.1;

// Calculation function
function calculateROI(inputs) {
  const {
    monthly_invoice_volume,
    num_ap_staff,
    avg_hours_per_invoice,
    hourly_wage,
    error_rate_manual,
    error_cost,
    time_horizon_months,
    one_time_implementation_cost = 0
  } = inputs;

  const labor_cost_manual = num_ap_staff * hourly_wage * avg_hours_per_invoice * monthly_invoice_volume;
  const auto_cost = monthly_invoice_volume * AUTOMATED_COST_PER_INVOICE;
  const error_savings = (error_rate_manual / 100 - ERROR_RATE_AUTO) * monthly_invoice_volume * error_cost;
  let monthly_savings = (labor_cost_manual + error_savings) - auto_cost;
  monthly_savings *= MIN_ROI_BOOST_FACTOR;

  const cumulative_savings = monthly_savings * time_horizon_months;
  const net_savings = cumulative_savings - one_time_implementation_cost;
  const payback_months = one_time_implementation_cost / monthly_savings;
  const roi_percentage = (net_savings / one_time_implementation_cost) * 100;

  return {
    monthly_savings: Math.round(monthly_savings),
    cumulative_savings: Math.round(cumulative_savings),
    net_savings: Math.round(net_savings),
    payback_months: payback_months.toFixed(1),
    roi_percentage: roi_percentage.toFixed(1)
  };
}

// Routes
app.post('/simulate', (req, res) => {
  const inputs = req.body;
  const results = calculateROI(inputs);
  res.json({ inputs, results });
});

app.post('/scenarios', (req, res) => {
  const { name, inputs } = req.body;
  const results = calculateROI(inputs);
  const sql = 'INSERT INTO scenarios (name, inputs, results) VALUES (?, ?, ?)';
  db.run(sql, [name, JSON.stringify(inputs), JSON.stringify(results)], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json({ id: this.lastID, name, inputs, results });
  });
});

app.get('/scenarios', (req, res) => {
  const sql = 'SELECT id, name, created_at FROM scenarios ORDER BY created_at DESC';
  db.all(sql, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

app.get('/scenarios/:id', (req, res) => {
  const { id } = req.params;
  const sql = 'SELECT * FROM scenarios WHERE id = ?';
  db.get(sql, [id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Scenario not found' });
    }
    res.json({
      id: row.id,
      name: row.name,
      inputs: JSON.parse(row.inputs),
      results: JSON.parse(row.results),
      created_at: row.created_at
    });
  });
});

app.post('/report/generate', async (req, res) => {
  const { email, scenarioId } = req.body;
  if (!email) {
    return res.status(400).json({ error: 'Email is required' });
  }

  let inputs, results;
  if (scenarioId) {
    const sql = 'SELECT inputs, results FROM scenarios WHERE id = ?';
    db.get(sql, [scenarioId], (err, row) => {
      if (err || !row) {
        return res.status(404).json({ error: 'Scenario not found' });
      }
      inputs = JSON.parse(row.inputs);
      results = JSON.parse(row.results);
      generateReport(email, inputs, results, res);
    });
  } else {
    inputs = req.body.inputs;
    results = calculateROI(inputs);
    generateReport(email, inputs, results, res);
  }
});

async function generateReport(email, inputs, results, res) {
  const html = `
    <html>
    <head><title>ROI Report</title></head>
    <body>
      <h1>Invoicing ROI Simulator Report</h1>
      <p>Email: ${email}</p>
      <h2>Inputs</h2>
      <ul>
        <li>Monthly Invoice Volume: ${inputs.monthly_invoice_volume}</li>
        <li>AP Staff: ${inputs.num_ap_staff}</li>
        <li>Avg Hours per Invoice: ${inputs.avg_hours_per_invoice}</li>
        <li>Hourly Wage: $${inputs.hourly_wage}</li>
        <li>Manual Error Rate: ${inputs.error_rate_manual}%</li>
        <li>Error Cost: $${inputs.error_cost}</li>
        <li>Time Horizon: ${inputs.time_horizon_months} months</li>
        <li>Implementation Cost: $${inputs.one_time_implementation_cost || 0}</li>
      </ul>
      <h2>Results</h2>
      <ul>
        <li>Monthly Savings: $${results.monthly_savings}</li>
        <li>Cumulative Savings: $${results.cumulative_savings}</li>
        <li>Net Savings: $${results.net_savings}</li>
        <li>Payback Period: ${results.payback_months} months</li>
        <li>ROI: ${results.roi_percentage}%</li>
      </ul>
    </body>
    </html>
  `;

  try {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.setContent(html);
    const pdfBuffer = await page.pdf({ format: 'A4' });
    await browser.close();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename=roi-report.pdf');
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate report' });
  }
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
