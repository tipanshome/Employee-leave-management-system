// API Configuration
const API_BASE_URL = window.location.origin + '/api';

// Helper function to get auth token
function getAuthToken() {
    return localStorage.getItem('token');
}

// API Client with automatic token injection
async function apiCall(endpoint, options = {}) {
    const token = getAuthToken();

    const headers = {
        'Content-Type': 'application/json',
        ...options.headers
    };

    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    const config = {
        ...options,
        headers
    };

    try {
        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const data = await response.json();

        // Handle token expiration
        if (response.status === 401 || response.status === 403) {
            if (data.message?.includes('token') || data.message?.includes('expired')) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/';
                return;
            }
        }

        if (!response.ok) {
            throw new Error(data.message || 'Request failed');
        }

        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// API Methods
const API = {
    // Auth
    login: (credentials) => apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials)
    }),

    register: (userData) => apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
    }),

    getProfile: () => apiCall('/auth/profile'),

    // Leave Requests
    submitLeaveRequest: (requestData) => apiCall('/leave', {
        method: 'POST',
        body: JSON.stringify(requestData)
    }),

    getMyLeaveRequests: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return apiCall(`/leave/my-requests?${query}`);
    },

    cancelLeaveRequest: (id) => apiCall(`/leave/${id}`, {
        method: 'DELETE'
    }),

    getLeaveTypes: () => apiCall('/leave/types'),

    getPendingRequests: () => apiCall('/leave/pending'),

    // Approvals (Manager)
    processLeaveRequest: (id, decision) => apiCall(`/approval/${id}`, {
        method: 'PUT',
        body: JSON.stringify(decision)
    }),

    getTeamRequests: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return apiCall(`/approval/team-requests?${query}`);
    },

    // Balances
    getMyBalances: (year) => {
        const query = year ? `?year=${year}` : '';
        return apiCall(`/balance/my-balances${query}`);
    },

    getBalanceSummary: () => apiCall('/balance/summary'),

    getTeamBalances: (year) => {
        const query = year ? `?year=${year}` : '';
        return apiCall(`/balance/team-balances${query}`);
    },

    // Calendar
    getCalendar: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return apiCall(`/calendar?${query}`);
    },

    getLeaveStats: (params = {}) => {
        const query = new URLSearchParams(params).toString();
        return apiCall(`/calendar/stats?${query}`);
    },

    // Departments
    getDepartments: () => apiCall('/departments')
};

// Utility functions
function showAlert(container, message, type = 'success') {
    const alertDiv = document.createElement('div');
    alertDiv.className = `alert alert-${type} fade-in`;
    alertDiv.innerHTML = `
        <span>${type === 'success' ? '✓' : '✗'}</span>
        <span>${message}</span>
    `;

    container.innerHTML = '';
    container.appendChild(alertDiv);

    setTimeout(() => {
        alertDiv.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => alertDiv.remove(), 300);
    }, 5000);
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function getStatusBadge(status) {
    const badges = {
        pending: '<span class="badge badge-status-pending">Pending</span>',
        approved: '<span class="badge badge-status-approved">Approved</span>',
        rejected: '<span class="badge badge-status-rejected">Rejected</span>'
    };
    return badges[status] || status;
}
