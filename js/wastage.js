// Food Wastage Controller - Compiles waste metrics, draws reason distribution charts, and logs actions

document.addEventListener('DOMContentLoaded', function() {
    renderWastageMetrics();
    renderWastageCharts();
    renderWastageTable();
});

function renderWastageMetrics() {
    const wastage = StorageDB.get(STORAGE_KEYS.WASTAGE) || [];
    const meals = StorageDB.get(STORAGE_KEYS.MEAL_DISTRIBUTION) || [];

    // 1. Total Grains Wasted
    const totalWasted = wastage.reduce((sum, w) => sum + parseFloat(w.quantity || w.waste_quantity || 0), 0);
    document.getElementById('stats-total-wasted').textContent = totalWasted.toFixed(2) + ' kg';

    // 2. Average Daily Waste
    const avgWaste = wastage.length > 0 ? (totalWasted / wastage.length) : 0;
    document.getElementById('stats-avg-waste').textContent = avgWaste.toFixed(2) + ' kg';

    // 3. Wastage Rate (Wasted / Cooked total)
    const totalCooked = meals.reduce((sum, m) => sum + parseFloat(m.total_cooked_meal_qty || 0), 0);
    const wasteRate = totalCooked > 0 ? ((totalWasted / totalCooked) * 100) : 0;
    document.getElementById('stats-waste-rate').textContent = wasteRate.toFixed(1) + '%';
}

function renderWastageCharts() {
    const wastage = StorageDB.get(STORAGE_KEYS.WASTAGE) || [];
    if (wastage.length === 0) return;

    // Sort chronologically for history chart
    const sortedWastage = [...wastage].sort((a, b) => new Date(a.waste_date) - new Date(b.waste_date));
    
    // Chart 1: Historical Trend Chart
    const historyCanvas = document.getElementById('wastageHistoryChart');
    if (historyCanvas) {
        const labels = sortedWastage.slice(-7).map(w => {
            const date = new Date(w.waste_date);
            return date.toLocaleDateString('en-US', { weekday: 'short', month: 'numeric', day: 'numeric' });
        });
        const data = sortedWastage.slice(-7).map(w => w.waste_quantity);

        new Chart(historyCanvas.getContext('2d'), {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Food Waste Weight (kg)',
                    data: data,
                    borderColor: '#ef4444',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    fill: true,
                    tension: 0.2,
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    y: { beginAtZero: true },
                    x: { grid: { display: false } }
                }
            }
        });
    }

    // Chart 2: Reasons Distribution Pie Chart
    const reasonCanvas = document.getElementById('wastageReasonChart');
    if (reasonCanvas) {
        // Group reasons
        const reasonCounts = {};
        wastage.forEach(w => {
            reasonCounts[w.reason] = (reasonCounts[w.reason] || 0) + parseFloat(w.waste_quantity);
        });

        const labels = Object.keys(reasonCounts);
        const data = Object.values(reasonCounts).map(v => parseFloat(v.toFixed(2)));

        new Chart(reasonCanvas.getContext('2d'), {
            type: 'doughnut',
            data: {
                labels: labels,
                datasets: [{
                    data: data,
                    backgroundColor: [
                        '#f59e0b', // Amber (Low Attendance)
                        '#ef4444', // Red (Excess Cooking)
                        '#3b82f6', // Blue (Spillage)
                        '#10b981'  // Emerald (Student leftovers)
                    ],
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'right',
                        labels: { font: { family: 'Inter', size: 11 } }
                    }
                }
            }
        });
    }
}

function renderWastageTable() {
    const tableBody = document.getElementById('wastage-table-body');
    if (!tableBody) return;

    const wastage = StorageDB.get(STORAGE_KEYS.WASTAGE) || [];
    const users = StorageDB.get(STORAGE_KEYS.USERS) || [];
    
    // Sort latest first
    wastage.sort((a, b) => new Date(b.waste_date) - new Date(a.waste_date));

    if (wastage.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="5" style="text-align: center; color: var(--text-muted);">No wastage logs found. Wastage is auto-calculated when meal distribution is lower than cooking quantity.</td></tr>`;
        return;
    }

    tableBody.innerHTML = wastage.map(w => {
        const user = users.find(u => u.user_id === w.logged_by);
        const userName = user ? user.full_name : 'Staff';
        const dateFormatted = new Date(w.waste_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

        return `
            <tr>
                <td><strong>${dateFormatted}</strong></td>
                <td><span style="color: var(--alert-danger); font-weight: 600;">${w.waste_quantity} kg</span></td>
                <td><span class="badge badge-warning">${w.reason}</span></td>
                <td>${w.action_taken}</td>
                <td>${userName}</td>
            </tr>
        `;
    }).join('');
}
