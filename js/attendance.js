// Attendance Controller - Handles daily register logs and auto stock deduction formulas

document.addEventListener('DOMContentLoaded', function() {
    // Set default date to today
    const dateInput = document.getElementById('attendance-date');
    if (dateInput) {
        dateInput.value = new Date().toISOString().split('T')[0];
        // Restrict future date selections
        dateInput.max = new Date().toISOString().split('T')[0];
    }

    loadAttendanceClasses();
    loadStudentRegister();
    setupEventListeners();
});

function loadAttendanceClasses() {
    const students = StorageDB.get(STORAGE_KEYS.STUDENTS) || [];
    const classes = [...new Set(students.map(s => s.class_section))].sort();
    
    const dropdown = document.getElementById('attendance-class');
    if (dropdown && classes.length > 0) {
        dropdown.innerHTML = classes.map(c => `<option value="${c}">${c}</option>`).join('');
    }
}

function loadStudentRegister() {
    const listContainer = document.getElementById('students-attendance-list');
    if (!listContainer) return;

    const classSection = document.getElementById('attendance-class').value;
    const dateStr = document.getElementById('attendance-date').value;
    
    if (!classSection || !dateStr) {
        listContainer.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-muted);">Please select a class and date.</div>';
        return;
    }

    const students = StorageDB.get(STORAGE_KEYS.STUDENTS) || [];
    const classStudents = students.filter(s => s.class_section === classSection && s.status === 'Active');

    if (classStudents.length === 0) {
        listContainer.innerHTML = '<div style="padding: 20px; text-align: center; color: var(--text-muted);">No active students registered in this class.</div>';
        return;
    }

    // Check if attendance already exists for this date and class
    const attendanceLogs = StorageDB.get(STORAGE_KEYS.ATTENDANCE) || [];
    
    listContainer.innerHTML = classStudents.map(student => {
        // Find existing record
        const log = attendanceLogs.find(a => a.student_id === student.student_id && a.attendance_date === dateStr);
        // Default to checked (present) if no previous log exists
        const isChecked = log ? log.is_present : true;

        return `
            <div class="student-item-row" data-id="${student.student_id}" data-category="${student.category}">
                <div class="student-item-left">
                    <input type="checkbox" id="chk-student-${student.student_id}" ${isChecked ? 'checked' : ''} onchange="calculateLiveMeals()">
                    <div class="student-item-info">
                        <h4>${student.full_name}</h4>
                        <span>Adm No: ${student.admission_number} | Class: ${student.class_section}</span>
                    </div>
                </div>
                <div>
                    <span class="badge ${student.category === 'Primary' ? 'badge-info' : 'badge-warning'}">
                        ${student.category === 'Primary' ? 'Primary' : 'Upper Primary'}
                    </span>
                </div>
            </div>
        `;
    }).join('');

    // Toggle the Master "Select All" state
    updateMasterCheckboxState();
    calculateLiveMeals();
}

function updateMasterCheckboxState() {
    const listContainer = document.getElementById('students-attendance-list');
    const masterChk = document.getElementById('check-all-students');
    if (!listContainer || !masterChk) return;

    const checkboxes = listContainer.querySelectorAll('input[type="checkbox"]');
    const checkedCount = listContainer.querySelectorAll('input[type="checkbox"]:checked').length;
    
    masterChk.checked = checkboxes.length > 0 && checkedCount === checkboxes.length;
}

// Dynamic Formula Meal Calculator
function calculateLiveMeals() {
    const listContainer = document.getElementById('students-attendance-list');
    if (!listContainer) return;

    const rows = listContainer.querySelectorAll('.student-item-row');
    
    let primaryPresent = 0;
    let upperPresent = 0;

    rows.forEach(row => {
        const checkbox = row.querySelector('input[type="checkbox"]');
        const category = row.getAttribute('data-category');
        
        if (checkbox && checkbox.checked) {
            if (category === 'Primary') {
                primaryPresent++;
            } else {
                upperPresent++;
            }
        }
    });

    const totalPresent = primaryPresent + upperPresent;

    // Update students count dashboard
    document.getElementById('calc-primary-count').textContent = primaryPresent + ' Students';
    document.getElementById('calc-upper-count').textContent = upperPresent + ' Students';
    document.getElementById('calc-total-present').textContent = totalPresent + ' Students';

    // Cooking Ratios: Primary (100g Rice, 25g Dal, 50g Veg, 5g Oil) | Upper Primary (150g Rice, 30g Dal, 75g Veg, 7.5g Oil)
    const riceQty = (primaryPresent * 0.10) + (upperPresent * 0.15); // in kg
    const dalQty = (primaryPresent * 0.025) + (upperPresent * 0.030); // in kg
    const vegQty = (primaryPresent * 0.050) + (upperPresent * 0.075); // in kg
    const oilQty = (primaryPresent * 0.005) + (upperPresent * 0.0075); // in kg/liters

    document.getElementById('req-rice').textContent = riceQty.toFixed(2) + ' kg';
    document.getElementById('req-dal').textContent = dalQty.toFixed(2) + ' kg';
    document.getElementById('req-veg').textContent = vegQty.toFixed(2) + ' kg';
    document.getElementById('req-oil').textContent = oilQty.toFixed(2) + ' liters';

    // Store calculated values in temporary window variables for extraction on submit
    window.lastCalculations = {
        primaryPresent,
        upperPresent,
        totalPresent,
        riceQty,
        dalQty,
        vegQty,
        oilQty
    };
}

function setupEventListeners() {
    const dateInput = document.getElementById('attendance-date');
    const classSelect = document.getElementById('attendance-class');
    const masterChk = document.getElementById('check-all-students');
    const submitBtn = document.getElementById('btn-submit-attendance');

    if (dateInput) dateInput.addEventListener('change', loadStudentRegister);
    if (classSelect) classSelect.addEventListener('change', loadStudentRegister);
    
    if (masterChk) {
        masterChk.addEventListener('change', function() {
            const listContainer = document.getElementById('students-attendance-list');
            if (!listContainer) return;
            const checkboxes = listContainer.querySelectorAll('input[type="checkbox"]');
            checkboxes.forEach(chk => chk.checked = masterChk.checked);
            calculateLiveMeals();
        });
    }

    if (submitBtn) {
        submitBtn.addEventListener('click', saveAttendanceLogs);
    }
}

function saveAttendanceLogs() {
    const dateStr = document.getElementById('attendance-date').value;
    const classSection = document.getElementById('attendance-class').value;
    const listContainer = document.getElementById('students-attendance-list');
    
    if (!listContainer || !dateStr || !classSection) return;

    const rows = listContainer.querySelectorAll('.student-item-row');
    if (rows.length === 0) {
        UI.showToast('No students available to submit.', 'error');
        return;
    }

    const currentUser = Auth.getCurrentUser();
    const userId = currentUser ? currentUser.user_id : 1;

    let attendanceLogs = StorageDB.get(STORAGE_KEYS.ATTENDANCE) || [];
    let inventory = StorageDB.get(STORAGE_KEYS.INVENTORY) || [];
    let transactions = StorageDB.get(STORAGE_KEYS.TRANSACTIONS) || [];
    let mealDist = StorageDB.get(STORAGE_KEYS.MEAL_DISTRIBUTION) || [];

    // Check if attendance already marked for this class section and date to prevent double stock deductions
    const alreadyLoggedForClass = attendanceLogs.some(a => {
        const student = (StorageDB.get(STORAGE_KEYS.STUDENTS) || []).find(s => s.student_id === a.student_id);
        return student && student.class_section === classSection && a.attendance_date === dateStr;
    });

    if (alreadyLoggedForClass) {
        const confirmUpdate = confirm("Attendance was already submitted for this class today. Updating will log new presence but WILL NOT auto-deduct stock again to prevent duplication. Do you wish to proceed?");
        if (!confirmUpdate) return;
    }

    // 1. Process Attendance checklist
    rows.forEach(row => {
        const studentId = parseInt(row.getAttribute('data-id'));
        const checkbox = row.querySelector('input[type="checkbox"]');
        const isPresent = checkbox ? checkbox.checked : false;

        // Remove existing record for this student/date combination if any
        attendanceLogs = attendanceLogs.filter(a => !(a.student_id === studentId && a.attendance_date === dateStr));

        // Push new record
        attendanceLogs.push({
            attendance_id: attendanceLogs.length > 0 ? Math.max(...attendanceLogs.map(a => a.attendance_id)) + 1 : 1,
            student_id: studentId,
            attendance_date: dateStr,
            is_present: isPresent,
            recorded_by: userId
        });
    });

    // Save Attendance logs
    StorageDB.set(STORAGE_KEYS.ATTENDANCE, attendanceLogs);

    // 2. Process Grains Stock Deductions & Log Transactions (only if this is a fresh attendance entry for this class section today)
    if (!alreadyLoggedForClass) {
        const calcs = window.lastCalculations;
        
        if (calcs && calcs.totalPresent > 0) {
            // Map requirements to item IDs in inventory: 1=Rice, 2=Pulses, 3=Vegetables, 4=Cooking Oil
            const deductions = [
                { id: 1, qty: calcs.riceQty, name: 'Rice' },
                { id: 2, qty: calcs.dalQty, name: 'Pulses' },
                { id: 3, qty: calcs.vegQty, name: 'Vegetables' },
                { id: 4, qty: calcs.oilQty, name: 'Cooking Oil' }
            ];

            deductions.forEach(ded => {
                const item = inventory.find(i => i.item_id === ded.id);
                if (item) {
                    // Reduce stock level
                    item.current_quantity = parseFloat(Math.max(item.current_quantity - ded.qty, 0).toFixed(2));
                    
                    // Push debit transaction
                    transactions.push({
                        transaction_id: transactions.length > 0 ? Math.max(...transactions.map(t => t.transaction_id)) + 1 : 1,
                        item_id: ded.id,
                        transaction_type: 'Debit',
                        quantity: parseFloat(ded.qty.toFixed(2)),
                        transaction_date: dateStr,
                        notes: `Meal Cooking: Cl. ${classSection}`,
                        logged_by: userId
                    });
                }
            });

            // Save Stock updates
            StorageDB.set(STORAGE_KEYS.INVENTORY, inventory);
            StorageDB.set(STORAGE_KEYS.TRANSACTIONS, transactions);
        }
    }

    // 3. Update/Insert Meal Distribution Log for this date
    // Calculate total primary & upper primary served across ALL classes for this dateStr
    const allStudents = StorageDB.get(STORAGE_KEYS.STUDENTS) || [];
    const allAttendance = StorageDB.get(STORAGE_KEYS.ATTENDANCE) || [];

    let totPrimaryServed = 0;
    let totUpperServed = 0;

    allAttendance.forEach(a => {
        if (a.attendance_date === dateStr && a.is_present) {
            const student = allStudents.find(s => s.student_id === a.student_id);
            if (student) {
                if (student.category === 'Primary') totPrimaryServed++;
                else totUpperServed++;
            }
        }
    });

    const totPresentAll = totPrimaryServed + totUpperServed;
    // Estimated cooked food weight in kg (Assume cooked mass: 0.35kg per primary, 0.5kg per upper primary)
    const cookedMealMass = parseFloat(((totPrimaryServed * 0.35) + (totUpperServed * 0.50)).toFixed(2));

    // Remove existing distribution log if it exists
    mealDist = mealDist.filter(m => m.distribution_date !== dateStr);
    
    // Insert new combined distribution log
    mealDist.push({
        distribution_id: mealDist.length > 0 ? Math.max(...mealDist.map(m => m.distribution_id)) + 1 : 1,
        distribution_date: dateStr,
        primary_students_served: totPrimaryServed,
        upper_primary_students_served: totUpperServed,
        total_cooked_meal_qty: cookedMealMass,
        total_distributed_qty: cookedMealMass, // default eaten = cooked, adjusted in wastage page later
        logged_by: userId
    });

    StorageDB.set(STORAGE_KEYS.MEAL_DISTRIBUTION, mealDist);

    UI.showToast(`Attendance recorded! Grains deducted from inventory.`, 'success');
    loadStudentRegister();
}
