// Check if already logged in
if (localStorage.getItem('token')) {
    window.location.href = '/dashboard.html';
}

// Tab switching
const authTabs = document.querySelectorAll('.auth-tab');
const authForms = document.querySelectorAll('.auth-form');

authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
        const targetTab = tab.dataset.tab;

        authTabs.forEach(t => t.classList.remove('active'));
        authForms.forEach(f => f.classList.remove('active'));

        tab.classList.add('active');
        document.getElementById(`${targetTab}Form`).classList.add('active');
    });
});

// Login Form
const loginForm = document.getElementById('loginForm');
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    const alertContainer = document.getElementById('alertContainer');

    const submitBtn = loginForm.querySelector('button[type="submit"]');
    const btnText = document.getElementById('loginBtnText');
    const spinner = document.getElementById('loginSpinner');

    try {
        submitBtn.disabled = true;
        btnText.textContent = 'Signing in...';
        spinner.classList.remove('hidden');

        const response = await API.login({ email, password });

        // Store token and user data
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));

        showAlert(alertContainer, 'Login successful! Redirecting...', 'success');

        setTimeout(() => {
            window.location.href = '/dashboard.html';
        }, 1000);

    } catch (error) {
        showAlert(alertContainer, error.message || 'Login failed', 'error');
        submitBtn.disabled = false;
        btnText.textContent = 'Sign In';
        spinner.classList.add('hidden');
    }
});

// Register Form
const registerForm = document.getElementById('registerForm');
registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
        first_name: document.getElementById('registerFirstName').value,
        last_name: document.getElementById('registerLastName').value,
        email: document.getElementById('registerEmail').value,
        password: document.getElementById('registerPassword').value,
        role: document.getElementById('registerRole').value,
        department: document.getElementById('registerDepartment').value
    };

    const alertContainer = document.getElementById('alertContainer');
    const submitBtn = registerForm.querySelector('button[type="submit"]');
    const btnText = document.getElementById('registerBtnText');
    const spinner = document.getElementById('registerSpinner');

    try {
        submitBtn.disabled = true;
        btnText.textContent = 'Creating...';
        spinner.classList.remove('hidden');

        const response = await API.register(formData);

        // Store token and user data
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));

        showAlert(alertContainer, 'Registration successful! Redirecting...', 'success');

        setTimeout(() => {
            window.location.href = '/dashboard.html';
        }, 1000);

    } catch (error) {
        showAlert(alertContainer, error.message || 'Registration failed', 'error');
        submitBtn.disabled = false;
        btnText.textContent = 'Create Account';
        spinner.classList.add('hidden');
    }
});

// Initialize departments dropdown
async function initDepartments() {
    const departmentSelect = document.getElementById('registerDepartment');
    if (!departmentSelect) return;

    try {
        const response = await API.getDepartments();
        if (response.success && response.data.length > 0) {
            // Keep the first "Select Department" option
            const firstOption = departmentSelect.options[0];
            departmentSelect.innerHTML = '';
            departmentSelect.appendChild(firstOption);

            response.data.forEach(dept => {
                const option = document.createElement('option');
                option.value = dept.name; // Using name as value because the server expects VARCHAR
                option.textContent = dept.name;
                departmentSelect.appendChild(option);
            });
        }
    } catch (error) {
        console.error('Failed to load departments:', error);
        // Fallback or keep static options if API fails
    }
}

// Run on load
document.addEventListener('DOMContentLoaded', initDepartments);
