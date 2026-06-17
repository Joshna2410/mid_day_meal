// Reports and Audits Controller - Handles CSV generation, Print PDF compilation, and date filters

document.addEventListener('DOMContentLoaded', function() {
    // Default dates: Start date = 7 days ago, End date = today
    const endInput = document.getElementById('report-end-date');
    const startInput = document.getElementById('report-start-date');

    const today = new Date();
    const lastWeek = new Date();
    lastWeek.setDate(today.getDate() - 7);

    if (endInput && startInput) {
        endInput.value = today.toISOString().split('T')[0];
        startInput.value = lastWeek.toISOString().split('T')[0];
        
        endInput.max = today.toISOString().split('T')[0];
        startInput.max = today.toISOString().split('T')[0];
    }

    loadReportData();
});

// Main router for loading data depending on dropdown
window.loadReportData = function() {
    const type = document.getElementById('report-type').value;
    const start = document.getElementById('report-start-date').value;
    const end = document.getElementById('report-end-date').value;

    const thead = document.getElementById('report-table-head');
    const tbody = document.getElementById('report-table-body');

    if (!thead || !tbody) return;

    if (type === 'meals') {
        renderMealsReport(start, end, thead, tbody);
    } else if (type === 'attendance') {
        renderAttendanceReport(start, end, thead, tbody);
    } else if (type === 'inventory') {
        renderInventoryReport(start, end, thead, tbody);
    }
};

function renderMealsReport(start, end, thead, tbody) {
    thead.innerHTML = `
        <tr>
            <th>Date</th>
            <th>Primary Served</th>
            <th>Upper Primary Served</th>
            <th>Cooked Grains (kg)</th>
            <th>Eaten Quantity (kg)</th>
            <th>Wastage Quantity (kg)</th>
            <th>Leftover Reason</th>
        </tr>
    `;

    const meals = StorageDB.get(STORAGE_KEYS.MEAL_DISTRIBUTION) || [];
    const wastage = StorageDB.get(STORAGE_KEYS.WASTAGE) || [];
    
    // Filter by date range
    const filtered = meals.filter(m => m.distribution_date >= start && m.distribution_date <= end);
    // Sort latest first
    filtered.sort((a, b) => new Date(b.distribution_date) - new Date(a.distribution_date));

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No distribution logs found for selected date range.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(m => {
        const wasteLog = wastage.find(w => w.waste_date === m.distribution_date);
        const wasteQty = wasteLog ? wasteLog.waste_quantity : 0;
        const wasteReason = wasteLog ? wasteLog.reason : 'None';
        
        return `
            <tr>
                <td><strong>${m.distribution_date}</strong></td>
                <td>${m.primary_students_served} Students</td>
                <td>${m.upper_primary_students_served} Students</td>
                <td>${m.total_cooked_meal_qty} kg</td>
                <td>${m.total_distributed_qty} kg</td>
                <td><span style="color: ${wasteQty > 0 ? 'var(--alert-danger)' : 'var(--text-main)'}; font-weight: 600;">${wasteQty} kg</span></td>
                <td><span class="badge ${wasteQty > 0 ? 'badge-warning' : 'badge-success'}">${wasteReason}</span></td>
            </tr>
        `;
    }).join('');
}

function renderAttendanceReport(start, end, thead, tbody) {
    thead.innerHTML = `
        <tr>
            <th>Date</th>
            <th>Student Name</th>
            <th>Admission Number</th>
            <th>Class Section</th>
            <th>Category</th>
            <th>Attendance Status</th>
        </tr>
    `;

    const attendance = StorageDB.get(STORAGE_KEYS.ATTENDANCE) || [];
    const students = StorageDB.get(STORAGE_KEYS.STUDENTS) || [];

    // Filter by date range
    const filtered = attendance.filter(a => a.attendance_date >= start && a.attendance_date <= end);
    // Sort latest first
    filtered.sort((a, b) => new Date(b.attendance_date) - new Date(a.attendance_date));

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No attendance records found for selected date range.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(a => {
        const student = students.find(s => s.student_id === a.student_id);
        const sName = student ? student.full_name : 'Unknown';
        const sAdm = student ? student.admission_number : 'N/A';
        const sClass = student ? student.class_section : 'N/A';
        const sCat = student ? student.category : 'N/A';
        
        return `
            <tr>
                <td><strong>${a.attendance_date}</strong></td>
                <td>${sName}</td>
                <td>${sAdm}</td>
                <td>${sClass}</td>
                <td><span class="badge ${sCat === 'Primary' ? 'badge-info' : 'badge-warning'}">${sCat}</span></td>
                <td>
                    <span class="badge ${a.is_present ? 'badge-success' : 'badge-danger'}">
                        ${a.is_present ? 'Present' : 'Absent'}
                    </span>
                </td>
            </tr>
        `;
    }).join('');
}

function renderInventoryReport(start, end, thead, tbody) {
    thead.innerHTML = `
        <tr>
            <th>TXN ID</th>
            <th>Item Name</th>
            <th>Transaction Type</th>
            <th>Quantity Transacted</th>
            <th>Date</th>
            <th>Notes / Details</th>
            <th>Authorized User</th>
        </tr>
    `;

    const txns = StorageDB.get(STORAGE_KEYS.TRANSACTIONS) || [];
    const inventory = StorageDB.get(STORAGE_KEYS.INVENTORY) || [];
    const users = StorageDB.get(STORAGE_KEYS.USERS) || [];

    // Filter by date range
    const filtered = txns.filter(t => t.transaction_date >= start && t.transaction_date <= end);
    // Sort latest first
    filtered.sort((a, b) => new Date(b.transaction_date) - new Date(a.transaction_date));

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No inventory logs found for selected date range.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(t => {
        const item = inventory.find(i => i.item_id === t.item_id);
        const user = users.find(u => u.user_id === t.logged_by);
        
        const itemName = item ? item.item_name : 'Grains';
        const unit = item ? item.unit : '';
        const userName = user ? user.full_name : 'Admin';
        
        return `
            <tr>
                <td>#TXN-${String(t.transaction_id).padStart(4, '0')}</td>
                <td><strong>${itemName}</strong></td>
                <td>
                    <span class="badge ${t.transaction_type === 'Credit' ? 'badge-success' : 'badge-warning'}">
                        ${t.transaction_type}
                    </span>
                </td>
                <td><span style="font-weight:600; color:${t.transaction_type === 'Credit' ? 'green' : 'red'}">${t.quantity} ${unit}</span></td>
                <td>${t.transaction_date}</td>
                <td>${t.notes}</td>
                <td>${userName}</td>
            </tr>
        `;
    }).join('');
}

// Print Handler
window.printReport = function() {
    const typeSelect = document.getElementById('report-type');
    const start = document.getElementById('report-start-date').value;
    const end = document.getElementById('report-end-date').value;

    const label = typeSelect.options[typeSelect.selectedIndex].text;
    
    // Set metadata string for paper display
    document.getElementById('print-metadata-label').innerHTML = `Report Title: <strong>${label}</strong> | Audit Period: <strong>${start} to ${end}</strong>`;
    
    window.print();
};

// CSV Export Handler
window.exportToCSV = function() {
    const type = document.getElementById('report-type').value;
    const start = document.getElementById('report-start-date').value;
    const end = document.getElementById('report-end-date').value;

    let csvContent = "data:text/csv;charset=utf-8,";
    let filename = `mdmms_report_${type}_${start}_to_${end}.csv`;

    if (type === 'meals') {
        // Headers
        csvContent += "Date,Primary Students Served,Upper Primary Students Served,Cooked Grains (kg),Eaten Quantity (kg),Wasted Quantity (kg),Wastage Reason\r\n";
        
        const meals = StorageDB.get(STORAGE_KEYS.MEAL_DISTRIBUTION) || [];
        const wastage = StorageDB.get(STORAGE_KEYS.WASTAGE) || [];
        const filtered = meals.filter(m => m.distribution_date >= start && m.distribution_date <= end);
        
        filtered.forEach(m => {
            const wasteLog = wastage.find(w => w.waste_date === m.distribution_date);
            const wasteQty = wasteLog ? wasteLog.waste_quantity : 0;
            const wasteReason = wasteLog ? wasteLog.reason : 'None';
            csvContent += `"${m.distribution_date}","${m.primary_students_served}","${m.upper_primary_students_served}","${m.total_cooked_meal_qty}","${m.total_distributed_qty}","${wasteQty}","${wasteReason}"\r\n`;
        });
    } else if (type === 'attendance') {
        // Headers
        csvContent += "Date,Student Name,Admission Number,Class Section,Category,Status\r\n";
        
        const attendance = StorageDB.get(STORAGE_KEYS.ATTENDANCE) || [];
        const students = StorageDB.get(STORAGE_KEYS.STUDENTS) || [];
        const filtered = attendance.filter(a => a.attendance_date >= start && a.attendance_date <= end);
        
        filtered.forEach(a => {
            const student = students.find(s => s.student_id === a.student_id);
            const sName = student ? student.full_name : 'Unknown';
            const sAdm = student ? student.admission_number : 'N/A';
            const sClass = student ? student.class_section : 'N/A';
            const sCat = student ? student.category : 'N/A';
            const status = a.is_present ? "Present" : "Absent";
            csvContent += `"${a.attendance_date}","${sName}","${sAdm}","${sClass}","${sCat}","${status}"\r\n`;
        });
    } else if (type === 'inventory') {
        // Headers
        csvContent += "Transaction ID,Item Name,Transaction Type,Quantity,Date,Notes,Logged By\r\n";
        
        const txns = StorageDB.get(STORAGE_KEYS.TRANSACTIONS) || [];
        const inventory = StorageDB.get(STORAGE_KEYS.INVENTORY) || [];
        const users = StorageDB.get(STORAGE_KEYS.USERS) || [];
        const filtered = txns.filter(t => t.transaction_date >= start && t.transaction_date <= end);

        filtered.forEach(t => {
            const item = inventory.find(i => i.item_id === t.item_id);
            const user = users.find(u => u.user_id === t.logged_by);
            const itemName = item ? item.item_name : 'Grains';
            const unit = item ? item.unit : '';
            const userName = user ? user.full_name : 'Admin';
            csvContent += `"#TXN-${t.transaction_id}","${itemName}","${t.transaction_type}","${t.quantity} ${unit}","${t.transaction_date}","${t.notes}","${userName}"\r\n`;
        });
    }

    // Trigger download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", filename);
    document.body.appendChild(link); // Required for FF
    link.click();
    document.body.removeChild(link);

    UI.showToast("CSV report compiled and downloaded.", "success");
};
