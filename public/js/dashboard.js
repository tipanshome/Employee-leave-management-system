// Check authentication
if (!localStorage.getItem('token')) {
    window.location.href = '/';
}

let currentUser = null;
let leaveTypes = [];

// Initialize dashboard
async function init() {
    try {
        currentUser = JSON.parse(localStorage.getItem('user'));
        if (!currentUser) {
            window.location.href = '/';
            return;
        }

        loadUserInfo();
        await loadStats();
        await loadLeaveTypes();
        await loadMyRequests();

        // Show manager-specific elements
        if (currentUser.role === 'manager') {
            document.getElementById('pendingBtn').style.display = 'inline-flex';
            document.getElementById('teamTab').style.display = 'block';
        }
    } catch (error) {
        console.error('Initialization error:', error);
    }
}

// Load user info
function loadUserInfo() {
    document.getElementById('userAvatar').textContent = currentUser.firstName[0] + currentUser.lastName[0];
    document.getElementById('userName').textContent = `${currentUser.firstName} ${currentUser.lastName}`;
    document.getElementById('userRole').textContent = currentUser.role;
}

// Load stats
async function loadStats() {
    try {
        const summary = await API.getBalanceSummary();
        const balances = await API.getMyBalances();

        const statsGrid = document.getElementById('statsGrid');
        statsGrid.innerHTML = `
            <div class="stats-card">
                <div class="stats-data">
                    <div class="stats-value">${summary.data.totalAllocated}</div>
                    <div class="stats-label">Total Allocated Days</div>
                </div>
            </div>
            <div class="stats-card">
                <div class="stats-data">
                    <div class="stats-value">${summary.data.totalAvailable}</div>
                    <div class="stats-label">Available Days</div>
                </div>
            </div>
            <div class="stats-card">
                <div class="stats-data">
                    <div class="stats-value">${summary.data.pendingRequests}</div>
                    <div class="stats-label">Pending Requests</div>
                </div>
            </div>
            <div class="stats-card">
                <div class="stats-data">
                    <div class="stats-value">${summary.data.totalUsed}</div>
                    <div class="stats-label">Used Days</div>
                </div>
            </div>
        `;
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load leave types
async function loadLeaveTypes() {
    try {
        const response = await API.getLeaveTypes();
        leaveTypes = response.data;

        const select = document.getElementById('leaveType');
        select.innerHTML = '<option value="">Select leave type</option>' +
            leaveTypes.map(lt => `<option value="${lt.id}">${lt.name} (${lt.default_days_per_year} days/year)</option>`).join('');
    } catch (error) {
        console.error('Error loading leave types:', error);
    }
}

// Load my requests
async function loadMyRequests() {
    try {
        const response = await API.getMyLeaveRequests();
        const table = document.getElementById('myRequestsTable');

        if (response.data.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6">
                        <div class="empty-state">
                            <div class="empty-state-title">No leave requests yet</div>
                            <p>Submit your first leave request using the button above.</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        table.innerHTML = response.data.map(req => `
            <tr>
                <td>
                    <span class="badge badge-type">
                        ${req.leaveType.name}
                    </span>
                </td>
                <td>${formatDate(req.startDate)}</td>
                <td>${formatDate(req.endDate)}</td>
                <td>${req.totalDays} days</td>
                <td>${getStatusBadge(req.status)}</td>
                <td>
                    <div class="action-buttons">
                        ${req.status === 'pending' ?
                `<button class="btn btn-secondary" onclick="cancelRequest(${req.id})">Cancel</button>` :
                `<button class="btn btn-secondary" onclick="viewDetails(${JSON.stringify(req).replace(/"/g, '&quot;')})">View</button>`
            }
                    </div>
                </td>
            </tr>
        `).join('');
    } catch (error) {
        console.error('Error loading requests:', error);
        showAlert(document.getElementById('alertContainer'), 'Failed to load requests', 'error');
    }
}

// Load pending requests (manager)
async function loadPendingRequests() {
    try {
        const response = await API.getPendingRequests();
        const table = document.getElementById('teamRequestsTable');

        if (response.data.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="6">
                        <div class="empty-state">
                            <div class="empty-state-title">No pending requests</div>
                            <p>All team leave requests have been processed.</p>
                        </div>
                    </td>
                </tr>
            `;
        } else {
            table.innerHTML = response.data.map(req => `
                <tr>
                    <td>
                        <strong>${req.employee.name}</strong><br>
                        <small class="text-muted">${req.employee.email}</small>
                    </td>
                    <td>
                        <span class="badge badge-type">
                            ${req.leaveType.name}
                        </span>
                    </td>
                    <td>
                        ${formatDate(req.startDate)}<br>
                        <small class="text-muted">to ${formatDate(req.endDate)}</small>
                    </td>
                    <td>${req.totalDays} days</td>
                    <td>${getStatusBadge(req.status)}</td>
                    <td>
                        <button class="btn btn-primary" onclick="openApprovalModal(${JSON.stringify(req).replace(/"/g, '&quot;')})">Review</button>
                    </td>
                </tr>
            `).join('');
        }

        // Switch to team tab
        switchTab('teamRequests');
    } catch (error) {
        console.error('Error loading pending requests:', error);
        showAlert(document.getElementById('alertContainer'), 'Failed to load pending requests', 'error');
    }
}

// Tab switching
document.querySelectorAll('.tab').forEach(tab => {
    tab.addEventListener('click', () => {
        const tabName = tab.dataset.tab;
        switchTab(tabName);

        if (tabName === 'teamRequests') {
            loadPendingRequests();
        }
    });
});

function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(tc => tc.classList.remove('active'));

    const tab = document.querySelector(`[data-tab="${tabName}"]`);
    const content = document.getElementById(`${tabName}Tab`);

    if (tab && content) {
        tab.classList.add('active');
        content.classList.add('active');
    }
}

// Leave request modal
function openLeaveRequestModal() {
    document.getElementById('leaveRequestModal').classList.add('active');
    document.getElementById('leaveRequestForm').reset();

    // Set min date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('startDate').setAttribute('min', today);
    document.getElementById('endDate').setAttribute('min', today);
}

function closeLeaveRequestModal() {
    document.getElementById('leaveRequestModal').classList.remove('active');
}

// Update end date min when start date changes
document.getElementById('startDate').addEventListener('change', (e) => {
    document.getElementById('endDate').setAttribute('min', e.target.value);
});

// Submit leave request
document.getElementById('leaveRequestForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const formData = {
        leave_type_id: parseInt(document.getElementById('leaveType').value),
        start_date: document.getElementById('startDate').value,
        end_date: document.getElementById('endDate').value,
        reason: document.getElementById('reason').value
    };

    const submitBtn = e.target.querySelector('button[type="submit"]');
    const btnText = document.getElementById('submitBtnText');
    const spinner = document.getElementById('submitSpinner');

    try {
        submitBtn.disabled = true;
        btnText.textContent = 'Submitting...';
        spinner.classList.remove('hidden');

        await API.submitLeaveRequest(formData);

        showAlert(document.getElementById('alertContainer'), 'Leave request submitted successfully!', 'success');
        closeLeaveRequestModal();
        loadMyRequests();
        loadStats();

    } catch (error) {
        showAlert(document.getElementById('alertContainer'), error.message, 'error');
    } finally {
        submitBtn.disabled = false;
        btnText.textContent = 'Submit Request';
        spinner.classList.add('hidden');
    }
});

// Cancel request
async function cancelRequest(id) {
    if (!confirm('Are you sure you want to cancel this leave request?')) return;

    try {
        await API.cancelLeaveRequest(id);
        showAlert(document.getElementById('alertContainer'), 'Leave request cancelled', 'success');
        loadMyRequests();
        loadStats();
    } catch (error) {
        showAlert(document.getElementById('alertContainer'), error.message, 'error');
    }
}

// Approval modal
function openApprovalModal(request) {
    const modal = document.getElementById('approvalModal');
    const details = document.getElementById('approvalDetails');

    details.innerHTML = `
        <div style="background: var(--bg-tertiary); padding: var(--space-lg); border-radius: var(--radius-md); margin-bottom: var(--space-lg);">
            <h4>Employee: ${request.employee.name}</h4>
            <p class="text-muted">${request.employee.email} - ${request.employee.department}</p>
            <hr style="border: none; border-top: 1px solid var(--border); margin: var(--space-md) 0;">
            <p><strong>Leave Type:</strong> <span class="badge badge-type">${request.leaveType.name}</span></p>
            <p><strong>Duration:</strong> ${formatDate(request.startDate)} to ${formatDate(request.endDate)} (${request.totalDays} days)</p>
            <p><strong>Reason:</strong> ${request.reason}</p>
        </div>
    `;

    document.getElementById('approvalRequestId').value = request.id;
    modal.classList.add('active');
}

function closeApprovalModal() {
    document.getElementById('approvalModal').classList.remove('active');
    document.getElementById('approvalForm').reset();
}

// Process leave request
async function processLeaveRequest(status) {
    const id = document.getElementById('approvalRequestId').value;
    const comments = document.getElementById('approvalComments').value;

    try {
        await API.processLeaveRequest(id, { status, comments });

        showAlert(document.getElementById('alertContainer'), `Leave request ${status}!`, 'success');
        closeApprovalModal();
        loadPendingRequests();

    } catch (error) {
        showAlert(document.getElementById('alertContainer'), error.message, 'error');
    }
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}

// Initialize on page load
init();
