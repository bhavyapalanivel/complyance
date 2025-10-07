const form = document.getElementById('roi-form');
const resultsDiv = document.getElementById('results');
const scenarioList = document.getElementById('scenario-list');
const saveBtn = document.getElementById('save-scenario');
const reportBtn = document.getElementById('generate-report');
const reportModal = document.getElementById('report-modal');
const confirmReportBtn = document.getElementById('confirm-report');
const cancelReportBtn = document.getElementById('cancel-report');
const reportEmail = document.getElementById('report-email');

let currentResults = null;
let currentInputs = null;

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const inputs = {
    scenario_name: document.getElementById('scenario_name').value,
    monthly_invoice_volume: parseInt(document.getElementById('monthly_invoice_volume').value),
    num_ap_staff: parseInt(document.getElementById('num_ap_staff').value),
    avg_hours_per_invoice: parseFloat(document.getElementById('avg_hours_per_invoice').value),
    hourly_wage: parseFloat(document.getElementById('hourly_wage').value),
    error_rate_manual: parseFloat(document.getElementById('error_rate_manual').value),
    error_cost: parseInt(document.getElementById('error_cost').value),
    time_horizon_months: parseInt(document.getElementById('time_horizon_months').value),
    one_time_implementation_cost: parseInt(document.getElementById('one_time_implementation_cost').value) || 0
  };

  try {
    const response = await fetch('/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(inputs)
    });
    const data = await response.json();
    displayResults(data.results);
    currentResults = data.results;
    currentInputs = inputs;
  } catch (error) {
    console.error('Error:', error);
  }
});

function displayResults(results) {
  document.getElementById('monthly-savings').textContent = `Monthly Savings: $${results.monthly_savings}`;
  document.getElementById('cumulative-savings').textContent = `Cumulative Savings: $${results.cumulative_savings}`;
  document.getElementById('net-savings').textContent = `Net Savings: $${results.net_savings}`;
  document.getElementById('payback-months').textContent = `Payback Period: ${results.payback_months} months`;
  document.getElementById('roi-percentage').textContent = `ROI: ${results.roi_percentage}%`;
  resultsDiv.style.display = 'block';
}

saveBtn.addEventListener('click', async () => {
  if (!currentInputs) return;
  try {
    const response = await fetch('/scenarios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: currentInputs.scenario_name,
        inputs: currentInputs
      })
    });
    const data = await response.json();
    loadScenarios();
    alert('Scenario saved!');
  } catch (error) {
    console.error('Error:', error);
  }
});

reportBtn.addEventListener('click', () => {
  reportModal.style.display = 'block';
});

confirmReportBtn.addEventListener('click', async () => {
  const email = reportEmail.value;
  if (!email) return;
  try {
    const response = await fetch('/report/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, inputs: currentInputs })
    });
    if (response.ok) {
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'roi-report.pdf';
      a.click();
      window.URL.revokeObjectURL(url);
      reportModal.style.display = 'none';
      reportEmail.value = '';
    } else {
      alert('Failed to generate report');
    }
  } catch (error) {
    console.error('Error:', error);
  }
});

cancelReportBtn.addEventListener('click', () => {
  reportModal.style.display = 'none';
  reportEmail.value = '';
});

async function loadScenarios() {
  try {
    const response = await fetch('/scenarios');
    const scenarios = await response.json();
    scenarioList.innerHTML = '';
    scenarios.forEach(scenario => {
      const li = document.createElement('li');
      li.textContent = `${scenario.name} - ${scenario.created_at}`;
      li.addEventListener('click', () => loadScenario(scenario.id));
      scenarioList.appendChild(li);
    });
  } catch (error) {
    console.error('Error:', error);
  }
}

async function loadScenario(id) {
  try {
    const response = await fetch(`/scenarios/${id}`);
    const scenario = await response.json();
    // Populate form
    Object.keys(scenario.inputs).forEach(key => {
      const element = document.getElementById(key);
      if (element) element.value = scenario.inputs[key];
    });
    displayResults(scenario.results);
    currentResults = scenario.results;
    currentInputs = scenario.inputs;
  } catch (error) {
    console.error('Error:', error);
  }
}

loadScenarios();
