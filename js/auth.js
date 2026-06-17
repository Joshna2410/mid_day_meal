// Authentication Guard and Session Manager for MDMMS

const Auth = {
    // Get currently logged-in user
    getCurrentUser: () => {
        return StorageDB.get(STORAGE_KEYS.CURRENT_USER);
    },

    // Perform login
    login: (username, password) => {
        const users = StorageDB.get(STORAGE_KEYS.USERS) || [];
        const user = users.find(u => u.username.toLowerCase() === username.toLowerCase() && u.password === password);
        
        if (user) {
            // Store session
            StorageDB.set(STORAGE_KEYS.CURRENT_USER, {
                user_id: user.user_id,
                username: user.username,
                role: user.role,
                full_name: user.full_name,
                email: user.email
            });
            return { success: true, user: user };
        }
        return { success: false, message: 'Invalid username or password.' };
    },

    // Perform logout
    logout: () => {
        localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
        window.location.href = 'login.html';
    },

    // Check auth status and redirect if necessary
    checkAuth: () => {
        const currentUser = Auth.getCurrentUser();
        const currentPath = window.location.pathname;
        const pageName = currentPath.substring(currentPath.lastIndexOf('/') + 1);

        // Define public pages
        const publicPages = ['index.html', 'login.html', ''];
        
        if (!currentUser && !publicPages.includes(pageName)) {
            // Redirect to login if trying to access restricted page
            window.location.href = 'login.html';
        } else if (currentUser && pageName === 'login.html') {
            // Redirect to dashboard if already logged in and visiting login.html
            window.location.href = 'dashboard.html';
        }
    }
};

// Check authorization on script execution
Auth.checkAuth();
window.Auth = Auth;
