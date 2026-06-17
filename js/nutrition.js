// Nutrition Monitoring Controller - Computes caloric densities and compliance ratings using raw inventory values

let macroChart = null;
let radialChart = null;

document.addEventListener('DOMContentLoaded', function() {
    const dateInput = document.getElementById('nutrition-date');
    if (dateInput) {
        dateInput.value = new Date().toISOString().split('T')[0];
        dateInput.max = new Date().toISOString().split('T')[0];
    }

    loadDailyNutrition();
    renderWeeklyNutritionTable();
});

window.loadDailyNutrition = function() {
    const dateStr = document.getElementById('nutrition-date').value;
    if (!dateStr) return;

    const meals = StorageDB.get(STORAGE_KEYS.MEAL_DISTRIBUTION) || [];
    const meal = meals.find(m => m.distribution_date === dateStr);

    const macroCalEl = document.getElementById('macro-calories');
    const macroProtEl = document.getElementById('macro-protein');
    const macroFatEl = document.getElementById('macro-fats');
    const compPercentEl = document.getElementById('compliance-percent');
    const compStmtEl = document.getElementById('compliance-statement');

    if (!meal || (meal.primary_students_served + meal.upper_primary_students_served === 0)) {
        // No meal recorded on this day
        macroCalEl.textContent = '0 kcal';
        macroProtEl.textContent = '0 g';
        macroFatEl.textContent = '0 g';
        compPercentEl.textContent = '0%';
        compStmtEl.textContent = 'No meals distributed on this date.';
        compStmtEl.style.color = 'var(--text-muted)';
        
        // Reset charts
        resetCharts();
        return;
    }

    // Nutrient calculation formula based on raw weights cooked (Assume cooked grains are apportioned to: Rice=75%, Dal=15%, Veg=8%, Oil=2%)
    // Let's calculate total calorie and protein output:
    const cookedMass = meal.total_cooked_meal_qty; // in kg
    const totalStudents = meal.primary_students_served + meal.upper_primary_students_served;

    const riceQty = cookedMass * 0.70;
    const dalQty = cookedMass * 0.18;
    const vegQty = cookedMass * 0.10;
    const oilQty = cookedMass * 0.02;

    // Density values: Rice (3450 kcal/kg, 68g protein), Dal (3430 kcal/kg, 220g protein), Veg (360 kcal/kg, 18g protein), Oil (8840 kcal/kg, 0g protein)
    const calories = (riceQty * 3450) + (dalQty * 3430) + (vegQty * 360) + (oilQty * 8840);
    const protein = (riceQty * 68) + (dalQty * 220) + (vegQty * 18);
    const fats = (oilQty * 1000) + (dalQty * 15); // estimation

    // Divide by student numbers
    const avgCalVal = Math.round(calories / totalStudents);
    const avgProtVal = parseFloat((protein / totalStudents).toFixed(1));
    const avgFatVal = parseFloat((fats / totalStudents).toFixed(1));

    macroCalEl.textContent = avgCalVal + ' kcal';
    macroProtEl.textContent = avgProtVal + ' g';
    macroFatEl.textContent = avgFatVal + ' g';

    // Government Mandates avg target: 450 kcal (Primary) & 700 kcal (UpperPrimary). Combined target calculated proportionally:
    const primaryRatio = meal.primary_students_served / totalStudents;
    const upperRatio = meal.upper_primary_students_served / totalStudents;
    const targetCalories = (primaryRatio * 450) + (upperRatio * 700);

    const compliancePercentage = Math.min(Math.round((avgCalVal / targetCalories) * 100), 100);
    compPercentEl.textContent = compliancePercentage + '%';

    let ratingColor = 'var(--primary-color)';
    if (compliancePercentage >= 90) {
        compStmtEl.textContent = 'Excellent! Meals fully comply with statutory energy/protein mandates.';
        compStmtEl.style.color = 'var(--primary-color)';
        ratingColor = '#059669';
    } else if (compliancePercentage >= 80) {
        compStmtEl.textContent = 'Optimal levels achieved. Nutrition is within safe boundaries.';
        compStmtEl.style.color = 'var(--secondary-color)';
        ratingColor = '#0d9488';
    } else {
        compStmtEl.textContent = 'Warning: Nutrients fall below regulatory guidelines. Adjust cooking ratios.';
        compStmtEl.style.color = 'var(--alert-danger)';
        ratingColor = '#ef4444';
    }

    drawMacroChart(avgCalVal, avgProtVal, avgFatVal);
    drawRadialChart(compliancePercentage, ratingColor);
};

function resetCharts() {
    if (macroChart) { macroChart.destroy(); macroChart = null; }
    if (radialChart) { radialChart.destroy(); radialChart = null; }
}

function drawMacroChart(calories, protein, fats) {
    const canvas = document.getElementById('macroShareChart');
    if (!canvas) return;

    if (macroChart) macroChart.destroy();

    // Show carbohydrate estimate dynamically (carbs make up the rest of calories)
    // 1g protein = 4 kcal, 1g fat = 9 kcal. Rest is Carbs (1g carb = 4 kcal)
    const carbKcal = calories - (protein * 4) - (fats * 9);
    const avgCarbVal = Math.max(Math.round(carbKcal / 4), 0);

    macroChart = new Chart(canvas.getContext('2d'), {
        type: 'bar',
        data: {
            labels: ['Carbs (g)', 'Protein (g)', 'Fats (g)'],
            datasets: [{
                data: [avgCarbVal, protein, fats],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.7)', // Blue
                    'rgba(16, 185, 129, 0.7)', // Emerald
                    'rgba(245, 158, 11, 0.7)'  // Amber
                ],
                borderWidth: 0,
                borderRadius: 5
            }]
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                x: { beginAtZero: true },
                y: { grid: { display: false } }
            }
        }
    });
}

function drawRadialChart(percent, color) {
    const canvas = document.getElementById('complianceRadialChart');
    if (!canvas) return;

    if (radialChart) radialChart.destroy();

    radialChart = new Chart(canvas.getContext('2d'), {
        type: 'doughnut',
        data: {
            datasets: [{
                data: [percent, 100 - percent],
                backgroundColor: [color, 'var(--border-color)'],
                borderWidth: 0
            }]
        },
        options: {
            cutout: '80%',
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false }, tooltip: { enabled: false } }
        }
    });
}

function renderWeeklyNutritionTable() {
    const tableBody = document.getElementById('weekly-nutrition-table-body');
    if (!tableBody) return;

    const meals = StorageDB.get(STORAGE_KEYS.MEAL_DISTRIBUTION) || [];
    
    // Sort latest first
    const sorted = [...meals].sort((a, b) => new Date(b.distribution_date) - new Date(a.distribution_date)).slice(0, 7);

    if (sorted.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No logs available.</td></tr>`;
        return;
    }

    tableBody.innerHTML = sorted.map(m => {
        const totalStudents = m.primary_students_served + m.upper_primary_students_served;
        if (totalStudents === 0) return '';

        const cookedMass = m.total_cooked_meal_qty;
        
        // Approximate values
        const calories = (cookedMass * 0.70 * 3450) + (cookedMass * 0.18 * 3430) + (cookedMass * 0.02 * 8840);
        const protein = (cookedMass * 0.70 * 68) + (cookedMass * 0.18 * 220);
        const avgCal = Math.round(calories / totalStudents);
        const avgProt = parseFloat((protein / totalStudents).toFixed(1));

        // Combined Target Calories
        const primaryRatio = m.primary_students_served / totalStudents;
        const upperRatio = m.upper_primary_students_served / totalStudents;
        const targetCalories = (primaryRatio * 450) + (upperRatio * 700);
        
        const rate = (avgCal / targetCalories) * 100;

        let badge = '';
        if (rate >= 92) {
            badge = '<span class="badge badge-success">Highly Nutrient</span>';
        } else if (rate >= 82) {
            badge = '<span class="badge badge-info">Optimal</span>';
        } else {
            badge = '<span class="badge badge-danger">Below Mandate</span>';
        }

        const dateFormatted = new Date(m.distribution_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

        return `
            <tr>
                <td><strong>${dateFormatted}</strong></td>
                <td>${m.primary_students_served} Students</td>
                <td>${m.upper_primary_students_served} Students</td>
                <td>${avgCal} kcal / kid</td>
                <td>${avgProt} g / kid</td>
                <td>${badge}</td>
            </tr>
        `;
    }).join('');
}
