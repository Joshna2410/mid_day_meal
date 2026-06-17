// Core Database Engine using localStorage for the Mid-Day Meal Management System (MDMMS)

const STORAGE_KEYS = {
    USERS: 'mdmms_users',
    CURRENT_USER: 'mdmms_current_user',
    STUDENTS: 'mdmms_students',
    ATTENDANCE: 'mdmms_attendance',
    INVENTORY: 'mdmms_inventory',
    TRANSACTIONS: 'mdmms_transactions',
    MEAL_DISTRIBUTION: 'mdmms_meal_distribution',
    WASTAGE: 'mdmms_wastage'
};

const StorageDB = {
    // Basic localstorage helpers
    get: (key) => {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            console.error("Error reading from localStorage", e);
            return null;
        }
    },
    
    set: (key, value) => {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (e) {
            console.error("Error writing to localStorage", e);
        }
    },

    // Initialize database with sample data if empty
    initialize: function() {
        
// 1. Initialize Users
if (!this.get(STORAGE_KEYS.USERS)) {
    const defaultUsers = [
        { user_id: 1, username: 'admin', password: 'password1', role: 'Admin', full_name: 'Headmaster', email: 'admin@school.edu' },
        { user_id: 2, username: 'teacher', password: 'password2', role: 'Teacher', full_name: 'Class Teacher', email: 'sunita@school.edu' },
        { user_id: 3, username: 'staff', password: 'password3', role: 'KitchenStaff', full_name:'Kitchen Head',email: 'kitchen@school.edu' }
    ];
    this.set(STORAGE_KEYS.USERS, defaultUsers);
}
        // 2. Initialize Students (20 Sample Students)
        if (!this.get(STORAGE_KEYS.STUDENTS)) {
            const defaultStudents = [
                { student_id: 1, admission_number: 'ADM-2024-001', full_name: 'Aarav Mehta', class_section: '5-A', category: 'Primary', status: 'Active' },
                { student_id: 2, admission_number: 'ADM-2024-002', full_name: 'Ananya Roy', class_section: '5-A', category: 'Primary', status: 'Active' },
                { student_id: 3, admission_number: 'ADM-2024-003', full_name: 'Aditya Patel', class_section: '5-A', category: 'Primary', status: 'Active' },
                { student_id: 4, admission_number: 'ADM-2024-004', full_name: 'Diya Sharma', class_section: '5-B', category: 'Primary', status: 'Active' },
                { student_id: 5, admission_number: 'ADM-2024-005', full_name: 'Ishaan Verma', class_section: '5-B', category: 'Primary', status: 'Active' },
                { student_id: 6, admission_number: 'ADM-2024-006', full_name: 'Kabir Singh', class_section: '6-A', category: 'UpperPrimary', status: 'Active' },
                { student_id: 7, admission_number: 'ADM-2024-007', full_name: 'Meera Nair', class_section: '6-A', category: 'UpperPrimary', status: 'Active' },
                { student_id: 8, admission_number: 'ADM-2024-008', full_name: 'Rohan Gupta', class_section: '6-B', category: 'UpperPrimary', status: 'Active' },
                { student_id: 9, admission_number: 'ADM-2024-009', full_name: 'Sanya Sen', class_section: '7-A', category: 'UpperPrimary', status: 'Active' },
                { student_id: 10, admission_number: 'ADM-2024-010', full_name: 'Vihaan Joshi', class_section: '7-A', category: 'UpperPrimary', status: 'Active' },
                { student_id: 11, admission_number: 'ADM-2024-011', full_name: 'Zara Khan', class_section: '7-B', category: 'UpperPrimary', status: 'Active' },
                { student_id: 12, admission_number: 'ADM-2024-012', full_name: 'Arjun Das', class_section: '8-A', category: 'UpperPrimary', status: 'Active' },
                { student_id: 13, admission_number: 'ADM-2024-013', full_name: 'Kavya Rao', class_section: '8-A', category: 'UpperPrimary', status: 'Active' },
                { student_id: 14, admission_number: 'ADM-2024-014', full_name: 'Pranav Reddy', class_section: '8-B', category: 'UpperPrimary', status: 'Active' },
                { student_id: 15, admission_number: 'ADM-2024-015', full_name: 'Riya Bose', class_section: '8-B', category: 'UpperPrimary', status: 'Active' },
                { student_id: 16, admission_number: 'ADM-2024-016', full_name: 'Sai Krishna', class_section: '4-A', category: 'Primary', status: 'Active' },
                { student_id: 17, admission_number: 'ADM-2024-017', full_name: 'Tanvi Mishra', class_section: '4-A', category: 'Primary', status: 'Active' },
                { student_id: 18, admission_number: 'ADM-2024-018', full_name: 'Vivaan Kapoor', class_section: '4-B', category: 'Primary', status: 'Active' },
                { student_id: 19, admission_number: 'ADM-2024-019', full_name: 'Sneha Jadhav', class_section: '4-B', category: 'Primary', status: 'Active' },
                { student_id: 20, admission_number: 'ADM-2024-020', full_name: 'Yash Wardhan', class_section: '8-C', category: 'UpperPrimary', status: 'Active' }
            ];
            this.set(STORAGE_KEYS.STUDENTS, defaultStudents);
        }

        // 3. Initialize Inventory
        if (!this.get(STORAGE_KEYS.INVENTORY)) {
            const defaultInventory = [
                { item_id: 1, item_name: 'Rice', unit: 'kg', current_quantity: 45.50, min_threshold: 50.00, calories_per_unit: 3450, protein_per_unit: 68 },
                { item_id: 2, item_name: 'Pulses (Dal)', unit: 'kg', current_quantity: 32.00, min_threshold: 20.00, calories_per_unit: 3430, protein_per_unit: 220 },
                { item_id: 3, item_name: 'Vegetables', unit: 'kg', current_quantity: 12.00, min_threshold: 15.00, calories_per_unit: 360, protein_per_unit: 18 },
                { item_id: 4, item_name: 'Cooking Oil', unit: 'liters', current_quantity: 8.50, min_threshold: 10.00, calories_per_unit: 8840, protein_per_unit: 0 },
                { item_id: 5, item_name: 'Milk', unit: 'liters', current_quantity: 28.00, min_threshold: 15.00, calories_per_unit: 610, protein_per_unit: 33 },
                { item_id: 6, item_name: 'Wheat Flour', unit: 'kg', current_quantity: 85.00, min_threshold: 30.00, calories_per_unit: 3390, protein_per_unit: 120 }
            ];
            this.set(STORAGE_KEYS.INVENTORY, defaultInventory);
        }

        // 4. Helper to get date strings
        const getDateOffset = (offset) => {
            const date = new Date();
            date.setDate(date.getDate() - offset);
            return date.toISOString().split('T')[0];
        };

        // 5. Initialize Attendance Logs (Past 7 Days)
        if (!this.get(STORAGE_KEYS.ATTENDANCE)) {
            const defaultAttendance = [];
            const students = this.get(STORAGE_KEYS.STUDENTS);
            
            // Loop through past 7 days (offset 1 to 7)
            for (let i = 1; i <= 7; i++) {
                const dateStr = getDateOffset(i);
                students.forEach(student => {
                    // Random attendance: 85% chance of being present
                    const isPresent = Math.random() > 0.15;
                    defaultAttendance.push({
                        attendance_id: defaultAttendance.length + 1,
                        student_id: student.student_id,
                        attendance_date: dateStr,
                        is_present: isPresent,
                        recorded_by: 1
                    });
                });
            }
            this.set(STORAGE_KEYS.ATTENDANCE, defaultAttendance);
        }

        // 6. Initialize Stock Transactions (Past 7 Days records of refills and consumption)
        if (!this.get(STORAGE_KEYS.TRANSACTIONS)) {
            const defaultTransactions = [
                { transaction_id: 1, item_id: 1, transaction_type: 'Credit', quantity: 150.00, transaction_date: getDateOffset(6), notes: 'Govt Supply Refill', logged_by: 1 },
                { transaction_id: 2, item_id: 2, transaction_type: 'Credit', quantity: 50.00, transaction_date: getDateOffset(6), notes: 'Govt Supply Refill', logged_by: 1 },
                { transaction_id: 3, item_id: 3, transaction_type: 'Credit', quantity: 30.00, transaction_date: getDateOffset(6), notes: 'Local Purchase', logged_by: 3 },
                { transaction_id: 4, item_id: 4, transaction_type: 'Credit', quantity: 20.00, transaction_date: getDateOffset(6), notes: 'Govt Supply Refill', logged_by: 1 },
                { transaction_id: 5, item_id: 5, transaction_type: 'Credit', quantity: 30.00, transaction_date: getDateOffset(6), notes: 'Cooperative Milk Supply', logged_by: 3 }
            ];
            
            // Generate consumption transactions corresponding to past 7 days meals
            let transId = 6;
            for (let i = 1; i <= 7; i++) {
                const dateStr = getDateOffset(i);
                // Standard deduction per day
                defaultTransactions.push({ transaction_id: transId++, item_id: 1, transaction_type: 'Debit', quantity: 12.5, transaction_date: dateStr, notes: 'Daily Meal Cooked', logged_by: 3 });
                defaultTransactions.push({ transaction_id: transId++, item_id: 2, transaction_type: 'Debit', quantity: 4.2, transaction_date: dateStr, notes: 'Daily Meal Cooked', logged_by: 3 });
                defaultTransactions.push({ transaction_id: transId++, item_id: 3, transaction_type: 'Debit', quantity: 6.0, transaction_date: dateStr, notes: 'Daily Meal Cooked', logged_by: 3 });
                defaultTransactions.push({ transaction_id: transId++, item_id: 4, transaction_type: 'Debit', quantity: 1.2, transaction_date: dateStr, notes: 'Daily Meal Cooked', logged_by: 3 });
                defaultTransactions.push({ transaction_id: transId++, item_id: 5, transaction_type: 'Debit', quantity: 8.0, transaction_date: dateStr, notes: 'Daily Meal Cooked', logged_by: 3 });
            }
            this.set(STORAGE_KEYS.TRANSACTIONS, defaultTransactions);
        }

        // 7. Initialize Meal Distribution (Past 7 Days)
        if (!this.get(STORAGE_KEYS.MEAL_DISTRIBUTION)) {
            const defaultDist = [];
            const attendance = this.get(STORAGE_KEYS.ATTENDANCE);
            const students = this.get(STORAGE_KEYS.STUDENTS);
            
            for (let i = 1; i <= 7; i++) {
                const dateStr = getDateOffset(i);
                
                // Count how many primary / upper primary students were present on dateStr
                let primaryCount = 0;
                let upperPrimaryCount = 0;
                
                attendance.forEach(att => {
                    if (att.attendance_date === dateStr && att.is_present) {
                        const student = students.find(s => s.student_id === att.student_id);
                        if (student) {
                            if (student.category === 'Primary') primaryCount++;
                            else upperPrimaryCount++;
                        }
                    }
                });
                
                // Fallbacks if attendance generation was weird
                if (primaryCount === 0 && upperPrimaryCount === 0) {
                    primaryCount = 7;
                    upperPrimaryCount = 10;
                }
                
                // Formulas: Cooked meal quantity in kg (assume cooked food total is 0.35kg per student)
                const totalStudents = primaryCount + upperPrimaryCount;
                const totalCooked = parseFloat((totalStudents * 0.35).toFixed(2));
                // distributed quantity is slightly lower or equal (remaining goes to waste)
                const wasteFactor = parseFloat((Math.random() * 1.5).toFixed(2));
                const totalDistributed = parseFloat(Math.max(totalCooked - wasteFactor, 2.0).toFixed(2));
                
                defaultDist.push({
                    distribution_id: i,
                    distribution_date: dateStr,
                    primary_students_served: primaryCount,
                    upper_primary_students_served: upperPrimaryCount,
                    total_cooked_meal_qty: totalCooked,
                    total_distributed_qty: totalDistributed,
                    logged_by: 3
                });
            }
            this.set(STORAGE_KEYS.MEAL_DISTRIBUTION, defaultDist);
        }

        // 8. Initialize Wastage Logs (Past 7 Days)
        if (!this.get(STORAGE_KEYS.WASTAGE)) {
            const defaultWastage = [];
            const mealDist = this.get(STORAGE_KEYS.MEAL_DISTRIBUTION);
            const reasons = ['Low Attendance', 'Excess Cooking', 'Spillage', 'Student leftovers'];
            const actions = ['Composted', 'Disposed safely', 'Fed to local farm animals'];
            
            mealDist.forEach((dist, index) => {
                const wasteQty = parseFloat((dist.total_cooked_meal_qty - dist.total_distributed_qty).toFixed(2));
                if (wasteQty > 0) {
                    defaultWastage.push({
                        waste_id: index + 1,
                        waste_date: dist.distribution_date,
                        waste_quantity: wasteQty,
                        reason: reasons[Math.floor(Math.random() * reasons.length)],
                        action_taken: actions[Math.floor(Math.random() * actions.length)],
                        logged_by: 3
                    });
                }
            });
            this.set(STORAGE_KEYS.WASTAGE, defaultWastage);
        }
    }
};

// Auto run initialization on load
StorageDB.initialize();
window.StorageDB = StorageDB;
