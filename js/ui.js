// Shared UI Layout Injection and Component Helpers (Sidebar, Topheader, Mobile Drawer, Toast alerts)

const UI = {
    // Inject common layouts (Sidebar & Header)
    init: function() {
        this.injectSidebar();
        this.injectHeader();
        this.setupMobileMenu();
        this.setCurrentDate();
    },

    injectSidebar: function() {
        const sidebarContainer = document.getElementById('sidebar-container');
        if (!sidebarContainer) return;

        const currentUser = Auth.getCurrentUser();
        const userInitials = currentUser ? currentUser.full_name.split(' ').map(n => n[0]).join('').substring(0, 2) : 'A';
        const userFullName = currentUser ? currentUser.full_name : 'Guest User';
        const userRole = currentUser ? currentUser.role : 'Guest';

        const sidebarHTML = `
            <div class="sidebar">
                <div class="sidebar-brand">
                    <div class="sidebar-logo">MD</div>
                    <h2>Meal Manager</h2>
                </div>
                <ul class="sidebar-menu">
                    <li data-page="dashboard"><a href="dashboard.html"><i class="fas fa-chart-line"></i> Dashboard</a></li>
                    <li data-page="students"><a href="students.html"><i class="fas fa-user-graduate"></i> Students</a></li>
                    <li data-page="attendance"><a href="attendance.html"><i class="fas fa-clipboard-user"></i> Attendance</a></li>
                    <li data-page="stock"><a href="stock.html"><i class="fas fa-cubes"></i> Food Stock</a></li>
                    <li data-page="meals"><a href="meals.html"><i class="fas fa-utensils"></i> Meal Distribution</a></li>
                    <li data-page="wastage"><a href="wastage.html"><i class="fas fa-trash-can"></i> Wastage Tracking</a></li>
                    <li data-page="nutrition"><a href="nutrition.html"><i class="fas fa-heart-pulse"></i> Nutrition Monitoring</a></li>
                    <li data-page="reports"><a href="reports.html"><i class="fas fa-file-invoice-amount"></i> Reports & Audit</a></li>
                </ul>
                <div class="sidebar-footer">
                    <div class="user-profile">
                        <div class="user-avatar">${userInitials}</div>
                        <div class="user-info">
                            <h4>${userFullName}</h4>
                            <span>${userRole}</span>
                        </div>
                    </div>
                    <button class="btn-logout" onclick="Auth.logout()"><i class="fas fa-sign-out-alt"></i> Logout</button>
                </div>
            </div>
        `;
        sidebarContainer.innerHTML = sidebarHTML;

        // Highlight active page
        const currentPath = window.location.pathname;
        const pageName = currentPath.substring(currentPath.lastIndexOf('/') + 1).replace('.html', '');
        
        const menuItems = sidebarContainer.querySelectorAll('.sidebar-menu li');
        menuItems.forEach(item => {
            if (item.getAttribute('data-page') === pageName) {
                item.classList.add('active');
            }
        });
    },

    injectHeader: function() {
        const headerContainer = document.getElementById('header-container');
        if (!headerContainer) return;

        const currentPath = window.location.pathname;
        let pageName = currentPath.substring(currentPath.lastIndexOf('/') + 1).replace('.html', '');
        pageName = pageName.charAt(0).toUpperCase() + pageName.slice(1);
        if (pageName === '' || pageName === 'Index') pageName = 'Home';

        const headerHTML = `
            <div class="top-header">
                <div class="mobile-toggle" id="mobile-sidebar-toggle">
                    <i class="fas fa-bars"></i>
                </div>
                <div class="header-title">
                    <h1>${pageName === 'Dashboard' ? 'Administrative Dashboard' : pageName}</h1>
                </div>
                <div class="header-actions">
                    <div class="header-date" id="current-date-display">June 15, 2026</div>
                </div>
            </div>
        `;
        headerContainer.innerHTML = headerHTML;
    },

    setupMobileMenu: function() {
        const toggleBtn = document.getElementById('mobile-sidebar-toggle');
        const sidebar = document.querySelector('.sidebar');
        
        if (toggleBtn && sidebar) {
            toggleBtn.addEventListener('click', () => {
                sidebar.classList.toggle('active');
            });

            // Close sidebar when clicking outside on mobile
            document.addEventListener('click', (e) => {
                if (window.innerWidth <= 992 && 
                    !sidebar.contains(e.target) && 
                    !toggleBtn.contains(e.target) && 
                    sidebar.classList.contains('active')) {
                    sidebar.classList.remove('active');
                }
            });
        }
    },

    setCurrentDate: function() {
        const dateDisplay = document.getElementById('current-date-display');
        if (dateDisplay) {
            const options = { weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' };
            dateDisplay.textContent = new Date().toLocaleDateString('en-US', options);
        }
    },

    // Toast alert system
    showToast: function(message, type = 'success') {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container';
            document.body.appendChild(container);
        }

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        let iconClass = 'fa-circle-check';
        if (type === 'error') iconClass = 'fa-circle-xmark';
        if (type === 'warning') iconClass = 'fa-triangle-exclamation';

        toast.innerHTML = `
            <i class="fa-solid ${iconClass}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);

        // Remove toast after 3.5 seconds
        setTimeout(() => {
            toast.style.animation = 'slideUp 0.3s forwards reverse';
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3500);
    }
};

// Auto-run UI Injection when DOM Content is loaded
document.addEventListener('DOMContentLoaded', () => {
    UI.init();
});

window.UI = UI;
