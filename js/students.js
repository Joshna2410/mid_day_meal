// Student Management Controller - Handles Student CRUD, Searching, and Class Filtering

document.addEventListener('DOMContentLoaded', function() {
    loadClassesDropdown();
    renderStudentsTable();
    setupEventListeners();
});

function getStudents() {
    return StorageDB.get(STORAGE_KEYS.STUDENTS) || [];
}

function saveStudents(list) {
    StorageDB.set(STORAGE_KEYS.STUDENTS, list);
}

// Extract unique classes to populate filters
function loadClassesDropdown() {
    const students = getStudents();
    const classes = [...new Set(students.map(s => s.class_section))].sort();
    
    const dropdown = document.getElementById('filter-class');
    if (dropdown) {
        dropdown.innerHTML = '<option value="">All Classes</option>' + 
            classes.map(c => `<option value="${c}">${c}</option>`).join('');
    }
}

// Render student list onto table body
function renderStudentsTable() {
    const tableBody = document.getElementById('student-table-body');
    if (!tableBody) return;

    const students = getStudents();
    const searchQuery = document.getElementById('search-input').value.toLowerCase();
    const classFilter = document.getElementById('filter-class').value;
    const categoryFilter = document.getElementById('filter-category').value;

    // Apply searching & filtering
    const filteredList = students.filter(student => {
        const matchesSearch = student.full_name.toLowerCase().includes(searchQuery) || 
                              student.admission_number.toLowerCase().includes(searchQuery);
        const matchesClass = !classFilter || student.class_section === classFilter;
        const matchesCategory = !categoryFilter || student.category === categoryFilter;
        
        return matchesSearch && matchesClass && matchesCategory;
    });

    if (filteredList.length === 0) {
        tableBody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">No matching students found.</td></tr>`;
        return;
    }

    tableBody.innerHTML = filteredList.map(student => {
        const badgeClass = student.status === 'Active' ? 'badge-success' : 'badge-danger';
        return `
            <tr id="row-student-${student.student_id}">
                <td><strong>${student.admission_number}</strong></td>
                <td>${student.full_name}</td>
                <td>${student.class_section}</td>
                <td>
                    <span class="badge ${student.category === 'Primary' ? 'badge-info' : 'badge-warning'}">
                        ${student.category === 'Primary' ? 'Primary' : 'Upper Primary'}
                    </span>
                </td>
                <td><span class="badge ${badgeClass}">${student.status}</span></td>
                <td>
                    <button class="btn btn-secondary btn-icon" onclick="openEditModal(${student.student_id})" title="Edit">
                        <i class="fas fa-edit" style="color: var(--secondary-color);"></i>
                    </button>
                    <button class="btn btn-secondary btn-icon" onclick="deleteStudent(${student.student_id})" title="Delete" style="margin-left: 5px;">
                        <i class="fas fa-trash-can" style="color: var(--alert-danger);"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');
}

function setupEventListeners() {
    // Modal controls
    const modal = document.getElementById('student-modal');
    const addBtn = document.getElementById('btn-add-student');
    const closeBtn = document.getElementById('modal-close-btn');
    const cancelBtn = document.getElementById('modal-cancel-btn');
    const form = document.getElementById('student-form');

    const openModal = () => modal.classList.add('active');
    const closeModal = () => {
        modal.classList.remove('active');
        form.reset();
        document.getElementById('student-id-field').value = '';
    };

    if (addBtn) addBtn.addEventListener('click', () => {
        document.getElementById('modal-title').textContent = 'Register New Student';
        // Generate a template admission number
        const nextId = getStudents().length + 1;
        document.getElementById('input-admission').value = `ADM-2026-${String(nextId).padStart(3, '0')}`;
        openModal();
    });
    
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    // Search and filters
    const searchInput = document.getElementById('search-input');
    const classFilter = document.getElementById('filter-class');
    const categoryFilter = document.getElementById('filter-category');

    if (searchInput) searchInput.addEventListener('input', renderStudentsTable);
    if (classFilter) classFilter.addEventListener('change', renderStudentsTable);
    if (categoryFilter) categoryFilter.addEventListener('change', renderStudentsTable);

    // Form submission
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const studentId = document.getElementById('student-id-field').value;
            const admission = document.getElementById('input-admission').value.trim();
            const name = document.getElementById('input-name').value.trim();
            const classSec = document.getElementById('input-class').value.trim();
            const category = document.getElementById('input-category').value;
            const status = document.getElementById('input-status').value;

            const students = getStudents();

            if (studentId) {
                // Edit existing
                const index = students.findIndex(s => s.student_id == studentId);
                if (index !== -1) {
                    students[index] = {
                        ...students[index],
                        admission_number: admission,
                        full_name: name,
                        class_section: classSec,
                        category: category,
                        status: status
                    };
                    saveStudents(students);
                    UI.showToast('Student details updated successfully.', 'success');
                }
            } else {
                // Add new
                const duplicate = students.find(s => s.admission_number === admission);
                if (duplicate) {
                    UI.showToast('Admission number already exists.', 'error');
                    return;
                }

                const newStudent = {
                    student_id: students.length > 0 ? Math.max(...students.map(s => s.student_id)) + 1 : 1,
                    admission_number: admission,
                    full_name: name,
                    class_section: classSec,
                    category: category,
                    status: status
                };
                students.push(newStudent);
                saveStudents(students);
                UI.showToast('New student registered successfully.', 'success');
            }

            closeModal();
            loadClassesDropdown();
            renderStudentsTable();
        });
    }
}

// Open modal for editing
window.openEditModal = function(id) {
    const students = getStudents();
    const student = students.find(s => s.student_id == id);
    if (!student) return;

    document.getElementById('modal-title').textContent = 'Modify Student Details';
    document.getElementById('student-id-field').value = student.student_id;
    document.getElementById('input-admission').value = student.admission_number;
    document.getElementById('input-name').value = student.full_name;
    document.getElementById('input-class').value = student.class_section;
    document.getElementById('input-category').value = student.category;
    document.getElementById('input-status').value = student.status;

    document.getElementById('student-modal').classList.add('active');
};

// Delete student
window.deleteStudent = function(id) {
    if (confirm('Are you sure you want to remove this student? This will delete their attendance records too.')) {
        let students = getStudents();
        students = students.filter(s => s.student_id != id);
        saveStudents(students);

        // Cascade delete attendance
        let attendance = StorageDB.get(STORAGE_KEYS.ATTENDANCE) || [];
        attendance = attendance.filter(a => a.student_id != id);
        StorageDB.set(STORAGE_KEYS.ATTENDANCE, attendance);

        UI.showToast('Student deleted successfully.', 'success');
        loadClassesDropdown();
        renderStudentsTable();
    }
};
