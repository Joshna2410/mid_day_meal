// Food Stock & Inventory Controller - Handles stock refills, transactions, and threshold notifications

document.addEventListener('DOMContentLoaded', function() {
    // Set date input default to today
    const dateInput = document.getElementById('input-date');
    if (dateInput) {
        dateInput.value = new Date().toISOString().split('T')[0];
        dateInput.max = new Date().toISOString().split('T')[0];
    }

    renderInventoryCards();
    renderStockTable();
    renderTransactionsTable();
    loadItemsDropdown();
    setupEventListeners();
});

// Switch between stock ledgers table and transaction log table tabs
window.switchTab = function(tabName) {
    const tabStock = document.getElementById('tab-stock-levels');
    const tabTrans = document.getElementById('tab-transactions');
    const buttons = document.querySelectorAll('.tab-btn');

    buttons.forEach(btn => btn.classList.remove('active'));

    if (tabName === 'stock-levels') {
        tabStock.style.display = 'block';
        tabTrans.style.display = 'none';
        buttons[0].classList.add('active');
    } else {
        tabStock.style.display = 'none';
        tabTrans.style.display = 'block';
        buttons[1].classList.add('active');
    }
};

function renderInventoryCards() {
    const grid = document.getElementById('inventory-card-grid');
    if (!grid) return;

    const inventory = StorageDB.get(STORAGE_KEYS.INVENTORY) || [];
    
    let lowStockCount = 0;
    let alertsHTML = '';

    grid.innerHTML = inventory.map(item => {
        const isLow = item.current_quantity <= item.min_threshold;
        const progressPercentage = Math.min((item.current_quantity / (item.min_threshold * 2)) * 100, 100);
        
        let barColor = 'var(--primary-color)'; // Green
        let statusText = 'Adequate';
        let statusClass = 'badge-success';

        if (isLow) {
            lowStockCount++;
            barColor = 'var(--alert-danger)'; // Red
            statusText = 'Low Stock';
            statusClass = 'badge-danger';
        } else if (item.current_quantity <= item.min_threshold * 1.5) {
            barColor = 'var(--alert-warning)'; // Yellow
            statusText = 'Reorder Level';
            statusClass = 'badge-warning';
        }

        return `
            <div class="inventory-card" id="inv-card-${item.item_id}">
                ${isLow ? `<i class="fas fa-triangle-exclamation inv-warning-icon" title="Stock running critically low!"></i>` : ''}
                <div class="inv-header">
                    <span class="inv-title">${item.item_name}</span>
                    <span class="badge ${statusClass}">${statusText}</span>
                </div>
                <div>
                    <div class="inv-level">${item.current_quantity} <span style="font-size: 1rem; font-weight: 500;">${item.unit}</span></div>
                </div>
                <div class="inv-progress-bar">
                    <div class="inv-progress-fill" style="width: ${progressPercentage}%; background-color: ${barColor};"></div>
                </div>
                <div class="inv-details">
                    <span>Threshold Limit: ${item.min_threshold} ${item.unit}</span>
                    <span>Density: ${item.calories_per_unit} kcal/${item.unit}</span>
                </div>
            </div>
        `;
    }).join('');

    // Handle warning banner at the top of the page
    const bannerContainer = document.getElementById('stock-warning-banner');
    if (bannerContainer) {
        if (lowStockCount > 0) {
            bannerContainer.innerHTML = `
                <div class="alert-banner danger" style="margin-bottom: 25px;">
                    <i class="fas fa-circle-exclamation"></i>
                    <div class="alert-content">
                        <p><strong>Warning:</strong> You have ${lowStockCount} food item(s) running below emergency levels. Please restock items marked in red to ensure uninterrupted food services.</p>
                    </div>
                </div>
            `;
        } else {
            bannerContainer.innerHTML = '';
        }
    }
}

function renderStockTable() {
    const tbody = document.getElementById('stock-levels-table-body');
    if (!tbody) return;

    const inventory = StorageDB.get(STORAGE_KEYS.INVENTORY) || [];

    tbody.innerHTML = inventory.map(item => {
        const isLow = item.current_quantity <= item.min_threshold;
        let badge = '';

        if (isLow) {
            badge = '<span class="badge badge-danger">Critical Alert</span>';
        } else if (item.current_quantity <= item.min_threshold * 1.5) {
            badge = '<span class="badge badge-warning">Needs Restock</span>';
        } else {
            badge = '<span class="badge badge-success">Safe Level</span>';
        }

        return `
            <tr>
                <td><strong>${item.item_name}</strong></td>
                <td>${item.unit}</td>
                <td><span style="font-weight: 600; color: ${isLow ? 'var(--alert-danger)' : 'var(--text-main)'}">${item.current_quantity} ${item.unit}</span></td>
                <td>${item.min_threshold} ${item.unit}</td>
                <td>${item.calories_per_unit} kcal</td>
                <td>${item.protein_per_unit} g</td>
                <td>${badge}</td>
            </tr>
        `;
    }).join('');
}

function renderTransactionsTable() {
    const tbody = document.getElementById('transactions-table-body');
    if (!tbody) return;

    const transactions = StorageDB.get(STORAGE_KEYS.TRANSACTIONS) || [];
    const inventory = StorageDB.get(STORAGE_KEYS.INVENTORY) || [];
    const users = StorageDB.get(STORAGE_KEYS.USERS) || [];
    const filterType = document.getElementById('log-type-filter').value;

    let filtered = [...transactions];
    if (filterType) {
        filtered = filtered.filter(t => t.transaction_type === filterType);
    }

    // Sort latest transactions first
    filtered.sort((a, b) => new Date(b.transaction_date) - new Date(a.transaction_date));

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted);">No transactions logged yet.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.map(t => {
        const item = inventory.find(i => i.item_id === t.item_id);
        const itemName = item ? item.item_name : 'Unknown Item';
        const itemUnit = item ? item.unit : '';
        const user = users.find(u => u.user_id === t.logged_by);
        const userName = user ? user.full_name.split(' ')[0] : 'Admin';
        
        const typeBadge = t.transaction_type === 'Credit' 
            ? '<span class="badge badge-success"><i class="fas fa-plus"></i> Refill</span>'
            : '<span class="badge badge-warning"><i class="fas fa-minus"></i> Debit</span>';

        const qtyColor = t.transaction_type === 'Credit' ? 'green' : 'red';
        const prefix = t.transaction_type === 'Credit' ? '+' : '-';
        const dateFormatted = new Date(t.transaction_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

        return `
            <tr>
                <td>#TXN-${String(t.transaction_id).padStart(4, '0')}</td>
                <td><strong>${itemName}</strong></td>
                <td>${typeBadge}</td>
                <td><span style="color: ${qtyColor}; font-weight: 700;">${prefix}${t.quantity} ${itemUnit}</span></td>
                <td>${dateFormatted}</td>
                <td>${t.notes}</td>
                <td>${userName}</td>
            </tr>
        `;
    }).join('');
}

function loadItemsDropdown() {
    const select = document.getElementById('select-item');
    if (!select) return;

    const inventory = StorageDB.get(STORAGE_KEYS.INVENTORY) || [];
    select.innerHTML = inventory.map(i => `<option value="${i.item_id}">${i.item_name} (${i.unit})</option>`).join('');
}

function setupEventListeners() {
    const modal = document.getElementById('transaction-modal');
    const openBtn = document.getElementById('btn-add-transaction');
    const closeBtn = document.getElementById('modal-close-btn');
    const cancelBtn = document.getElementById('modal-cancel-btn');
    const form = document.getElementById('transaction-form');

    const openModal = () => modal.classList.add('active');
    const closeModal = () => {
        modal.classList.remove('active');
        form.reset();
        document.getElementById('input-date').value = new Date().toISOString().split('T')[0];
    };

    if (openBtn) openBtn.addEventListener('click', openModal);
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();

            const itemId = parseInt(document.getElementById('select-item').value);
            const type = document.getElementById('select-type').value;
            const quantity = parseFloat(document.getElementById('input-qty').value);
            const dateStr = document.getElementById('input-date').value;
            const notes = document.getElementById('input-notes').value.trim();

            const currentUser = Auth.getCurrentUser();
            const userId = currentUser ? currentUser.user_id : 1;

            let inventory = StorageDB.get(STORAGE_KEYS.INVENTORY) || [];
            let transactions = StorageDB.get(STORAGE_KEYS.TRANSACTIONS) || [];

            const item = inventory.find(i => i.item_id === itemId);
            if (!item) return;

            // Debit guard
            if (type === 'Debit' && item.current_quantity < quantity) {
                UI.showToast(`Insufficient Stock! Only ${item.current_quantity} ${item.unit} available.`, 'error');
                return;
            }

            // 1. Log transaction
            const nextTxnId = transactions.length > 0 ? Math.max(...transactions.map(t => t.transaction_id)) + 1 : 1;
            transactions.push({
                transaction_id: nextTxnId,
                item_id: itemId,
                transaction_type: type,
                quantity: quantity,
                transaction_date: dateStr,
                notes: notes,
                logged_by: userId
            });

            // 2. Adjust inventory count
            if (type === 'Credit') {
                item.current_quantity = parseFloat((item.current_quantity + quantity).toFixed(2));
            } else {
                item.current_quantity = parseFloat((item.current_quantity - quantity).toFixed(2));
            }

            // Save to LocalStorage DB
            StorageDB.set(STORAGE_KEYS.INVENTORY, inventory);
            StorageDB.set(STORAGE_KEYS.TRANSACTIONS, transactions);

            UI.showToast('Inventory transaction registered successfully.', 'success');
            
            closeModal();
            renderInventoryCards();
            renderStockTable();
            renderTransactionsTable();
            loadItemsDropdown();
        });
    }
}
