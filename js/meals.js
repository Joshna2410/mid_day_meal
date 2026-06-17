// Meal Distribution Controller - Manages meal serving logs, attendance fetch integration, and cascading wastage records

document.addEventListener('DOMContentLoaded', function() {
    // Set default date to today
    const dateInput = document.getElementById('meal-date');
    if (dateInput) {
        dateInput.value = new Date().toISOString().split('T')[0];
        dateInput.max = new Date().toISOString().split('T')[0];
    }

    renderMealsTable();
    setupEventListeners();
});

function getMeals() {
    return StorageDB.get(STORAGE_KEYS.MEAL_DISTRIBUTION) || [];
}

function saveMeals(list) {
    StorageDB.set(STORAGE_KEYS.MEAL_DISTRIBUTION, list);
}

function renderMealsTable() {
    const tableBody = document.getElementById('meals-table-body');
    if (!tableBody) return;

    const meals = getMeals();
    // Sort latest first
    meals.sort((a, b) => new Date(b.distribution_date) - new Date(a.distribution_date));

    if (meals.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No distribution logs found. Click "Record Meal Distribution" to log a meal.</td></tr>`;
        return;
    }

    tableBody.innerHTML = meals.map(m => {
        const wasteQty = parseFloat((m.total_cooked_meal_qty - m.total_distributed_qty).toFixed(2));
        const wastePercent = m.total_cooked_meal_qty > 0 ? ((wasteQty / m.total_cooked_meal_qty) * 100).toFixed(1) : 0;
        
        let wasteText = `<span style="font-weight:600; color:var(--primary-color);">${wasteQty} kg (0%)</span>`;
        if (wasteQty > 0) {
            wasteText = `<span style="font-weight:600; color:var(--alert-danger);">${wasteQty} kg (${wastePercent}%)</span>`;
        }

        const dateFormatted = new Date(m.distribution_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

        return `
            <tr id="row-meal-${m.distribution_id}">
                <td><strong>${dateFormatted}</strong></td>
                <td>${m.primary_students_served} Students</td>
                <td>${m.upper_primary_students_served} Students</td>
                <td>${m.total_cooked_meal_qty} kg</td>
                <td>${m.total_distributed_qty} kg</td>
                <td>${wasteText}</td>
                <td>
                    <button class="btn btn-secondary btn-icon" onclick="openEditMealModal(${m.distribution_id})" title="Edit Log">
                        <i class="fas fa-edit" style="color: var(--secondary-color);"></i>
                    </button>
                    <button class="btn btn-secondary btn-icon" onclick="deleteMeal(${m.distribution_id})" title="Delete Log" style="margin-left: 5px;">
                        <i class="fas fa-trash-can" style="color: var(--alert-danger);"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

// Auto-fill student counts from Attendance Register matching the date
window.autofillFromAttendance = function() {
    const dateStr = document.getElementById('meal-date').value;
    if (!dateStr) {
        UI.showToast('Please select a date first.', 'warning');
        return;
    }

    const attendanceLogs = StorageDB.get(STORAGE_KEYS.ATTENDANCE) || [];
    const students = StorageDB.get(STORAGE_KEYS.STUDENTS) || [];

    const dateLogs = attendanceLogs.filter(a => a.attendance_date === dateStr && a.is_present);

    if (dateLogs.length === 0) {
        UI.showToast(`No attendance found for ${dateStr}. Please mark attendance first, or enter numbers manually.`, 'warning');
        return;
    }

    let primaryCount = 0;
    let upperCount = 0;

    dateLogs.forEach(log => {
        const student = students.find(s => s.student_id === log.student_id);
        if (student) {
            if (student.category === 'Primary') {
                primaryCount++;
            } else {
                upperCount++;
            }
        }
    });

    document.getElementById('primary-served').value = primaryCount;
    document.getElementById('upper-served').value = upperCount;
    
    UI.showToast(`Fetched student metrics: Primary = ${primaryCount}, Upper Primary = ${upperCount}.`, 'success');
    estimateWeight();
};

// Auto estimate grain weight to cook based on children counts
window.estimateWeight = function() {
    const priCount = parseInt(document.getElementById('primary-served').value) || 0;
    const uppCount = parseInt(document.getElementById('upper-served').value) || 0;

    // Standard formula: Primary needs 100g grains + 25g lentils = 125g (0.125 kg)
    // Upper Primary needs 150g grains + 30g lentils = 180g (0.18 kg)
    const totalGrains = (priCount * 0.125) + (uppCount * 0.180);
    
    // Autofill cooked quantity
    document.getElementById('cooked-qty').value = totalGrains.toFixed(2);
    // Suggest same distributed quantity initially
    document.getElementById('distributed-qty').value = totalGrains.toFixed(2);

    checkWastageRatio();
};

function checkWastageRatio() {
    const cookedVal = parseFloat(document.getElementById('cooked-qty').value) || 0;
    const distVal = parseFloat(document.getElementById('distributed-qty').value) || 0;

    const alertGroup = document.getElementById('waste-alert-group');
    const alertText = document.getElementById('waste-alert-text');

    if (cookedVal > distVal) {
        const diff = parseFloat((cookedVal - distVal).toFixed(2));
        alertText.innerHTML = `<strong>Attention Required:</strong> Leftover of <strong>${diff} kg</strong> will be logged as food wastage in sustainability records.`;
        alertGroup.style.display = 'block';
    } else {
        alertGroup.style.display = 'none';
    }
}

function setupEventListeners() {
    const modal = document.getElementById('meal-modal');
    const openBtn = document.getElementById('btn-add-meal');
    const closeBtn = document.getElementById('modal-close-btn');
    const cancelBtn = document.getElementById('modal-cancel-btn');
    const form = document.getElementById('meal-form');

    const openModal = () => modal.classList.add('active');
    const closeModal = () => {
        modal.classList.remove('active');
        form.reset();
        document.getElementById('meal-id-field').value = '';
        document.getElementById('waste-alert-group').style.display = 'none';
        document.getElementById('meal-date').value = new Date().toISOString().split('T')[0];
    };

    if (openBtn) openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    // Watch values to display wastage warnings
    document.getElementById('cooked-qty').addEventListener('input', checkWastageRatio);
    document.getElementById('distributed-qty').addEventListener('input', checkWastageRatio);

    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();

            const mealId = document.getElementById('meal-id-field').value;
            const dateStr = document.getElementById('meal-date').value;
            const primaryServed = parseInt(document.getElementById('primary-served').value) || 0;
            const upperServed = parseInt(document.getElementById('upper-served').value) || 0;
            const cookedQty = parseFloat(document.getElementById('cooked-qty').value);
            const distributedQty = parseFloat(document.getElementById('distributed-qty').value);

            if (distributedQty > cookedQty) {
                UI.showToast('Distributed eaten quantity cannot exceed cooked quantity!', 'error');
                return;
            }

            const currentUser = Auth.getCurrentUser();
            const userId = currentUser ? currentUser.user_id : 1;

            let meals = getMeals();
            let wastageLogs = StorageDB.get(STORAGE_KEYS.WASTAGE) || [];

            // 1. Process Meal Record
            if (mealId) {
                // Edit mode
                const index = meals.findIndex(m => m.distribution_id == mealId);
                if (index !== -1) {
                    meals[index] = {
                        ...meals[index],
                        distribution_date: dateStr,
                        primary_students_served: primaryServed,
                        upper_primary_students_served: upperServed,
                        total_cooked_meal_qty: cookedQty,
                        total_distributed_qty: distributedQty
                    };
                    UI.showToast('Meal distribution updated successfully.', 'success');
                }
            } else {
                // Add mode
                const duplicate = meals.find(m => m.distribution_date === dateStr);
                if (duplicate) {
                    UI.showToast(`Meals already logged for date ${dateStr}. Please edit the existing entry instead.`, 'error');
                    return;
                }

                meals.push({
                    distribution_id: meals.length > 0 ? Math.max(...meals.map(m => m.distribution_id)) + 1 : 1,
                    distribution_date: dateStr,
                    primary_students_served: primaryServed,
                    upper_primary_students_served: upperServed,
                    total_cooked_meal_qty: cookedQty,
                    total_distributed_qty: distributedQty,
                    logged_by: userId
                });
                UI.showToast('Meal distribution recorded successfully.', 'success');
            }
            saveMeals(meals);

            // 2. Process Wastage Logs Cascading
            const wasteQty = parseFloat((cookedQty - distributedQty).toFixed(2));
            // Always clean up wastage logs for this date first
            wastageLogs = wastageLogs.filter(w => w.waste_date !== dateStr);

            if (wasteQty > 0) {
                const reason = document.getElementById('waste-reason').value;
                wastageLogs.push({
                    waste_id: wastageLogs.length > 0 ? Math.max(...wastageLogs.map(w => w.waste_id)) + 1 : 1,
                    waste_date: dateStr,
                    waste_quantity: wasteQty,
                    reason: reason,
                    action_taken: 'Composted in School Kitchen Garden',
                    logged_by: userId
                });
            }
            StorageDB.set(STORAGE_KEYS.WASTAGE, wastageLogs);

            closeModal();
            renderMealsTable();
        });
    }
}

// Open modal for editing
window.openEditMealModal = function(id) {
    const meals = getMeals();
    const meal = meals.find(m => m.distribution_id == id);
    if (!meal) return;

    document.getElementById('modal-title').textContent = 'Modify Meal Distribution';
    document.getElementById('meal-id-field').value = meal.distribution_id;
    document.getElementById('meal-date').value = meal.distribution_date;
    document.getElementById('primary-served').value = meal.primary_students_served;
    document.getElementById('upper-served').value = meal.upper_primary_students_served;
    document.getElementById('cooked-qty').value = meal.total_cooked_meal_qty;
    document.getElementById('distributed-qty').value = meal.total_distributed_qty;

    checkWastageRatio();
    
    // If there was wastage, pre-select reason if it was logged
    const wastageLogs = StorageDB.get(STORAGE_KEYS.WASTAGE) || [];
    const wasteLog = wastageLogs.find(w => w.waste_date === meal.distribution_date);
    if (wasteLog) {
        document.getElementById('waste-reason').value = wasteLog.reason;
    }

    document.getElementById('meal-modal').classList.add('active');
};

// Delete log
window.deleteMeal = function(id) {
    if (confirm('Are you sure you want to remove this distribution log? Corresponding wastage logs will be deleted too.')) {
        let meals = getMeals();
        const meal = meals.find(m => m.distribution_id == id);
        
        if (meal) {
            // Delete wastage log cascadingly
            let wastageLogs = StorageDB.get(STORAGE_KEYS.WASTAGE) || [];
            wastageLogs = wastageLogs.filter(w => w.waste_date !== meal.distribution_date);
            StorageDB.set(STORAGE_KEYS.WASTAGE, wastageLogs);

            meals = meals.filter(m => m.distribution_id != id);
            saveMeals(meals);

            UI.showToast('Meal distribution deleted.', 'success');
            renderMealsTable();
        }
    }
};
