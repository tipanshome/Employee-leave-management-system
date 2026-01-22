// Check authentication
if (!localStorage.getItem('token')) {
    window.location.href = '/';
}

let currentDate = new Date();
let leaveData = [];
let leaveTypes = [];

// Initialize calendar
async function init() {
    try {
        await loadLeaveTypes();
        await loadCalendarData();
        renderCalendar();
    } catch (error) {
        console.error('Calendar initialization error:', error);
    }
}

// Load leave types for legend
async function loadLeaveTypes() {
    try {
        const response = await API.getLeaveTypes();
        leaveTypes = response.data;
        renderLegend();
    } catch (error) {
        console.error('Error loading leave types:', error);
    }
}

// Load calendar data
async function loadCalendarData() {
    try {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();

        const startDate = new Date(year, month, 1);
        const endDate = new Date(year, month + 1, 0);

        const response = await API.getCalendar({
            start_date: startDate.toISOString().split('T')[0],
            end_date: endDate.toISOString().split('T')[0]
        });

        leaveData = response.data;
    } catch (error) {
        console.error('Error loading calendar data:', error);
    }
}

// Render calendar
function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    // Update title
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
        'July', 'August', 'September', 'October', 'November', 'December'];
    document.getElementById('calendarTitle').textContent = `${monthNames[month]} ${year}`;

    // Get calendar data
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    const grid = document.getElementById('calendarGrid');

    // Keep headers, clear days
    while (grid.children.length > 7) {
        grid.removeChild(grid.lastChild);
    }

    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
        const day = daysInPrevMonth - i;
        const dayDiv = createDayElement(day, true);
        grid.appendChild(dayDiv);
    }

    // Current month days
    const today = new Date();
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const isToday = date.toDateString() === today.toDateString();
        const dayDiv = createDayElement(day, false, isToday, date);
        grid.appendChild(dayDiv);
    }

    // Next month days
    const remainingDays = 42 - (firstDay + daysInMonth); // 6 weeks * 7 days
    for (let day = 1; day <= remainingDays; day++) {
        const dayDiv = createDayElement(day, true);
        grid.appendChild(dayDiv);
    }
}

// Create day element
function createDayElement(day, otherMonth, isToday = false, date = null) {
    const dayDiv = document.createElement('div');
    dayDiv.className = 'calendar-day';
    if (otherMonth) dayDiv.classList.add('other-month');
    if (isToday) dayDiv.classList.add('today');

    const numberDiv = document.createElement('div');
    numberDiv.className = 'calendar-day-number';
    numberDiv.textContent = day;
    dayDiv.appendChild(numberDiv);

    if (date && !otherMonth) {
        const eventsDiv = document.createElement('div');
        eventsDiv.className = 'calendar-events';

        // Find leaves for this date
        const dateStr = date.toISOString().split('T')[0];
        const leavesForDay = leaveData.filter(leave => {
            const start = new Date(leave.startDate);
            const end = new Date(leave.endDate);
            return date >= start && date <= end;
        });

        // Add events (limit to 3)
        leavesForDay.slice(0, 3).forEach(leave => {
            const eventDiv = document.createElement('div');
            eventDiv.className = 'calendar-event';
            eventDiv.textContent = leave.employee.name;
            eventDiv.onclick = (e) => {
                e.stopPropagation();
                showEventDetails(leave);
            };
            eventsDiv.appendChild(eventDiv);
        });

        // Show "+X more" if there are more events
        if (leavesForDay.length > 3) {
            const moreDiv = document.createElement('div');
            moreDiv.className = 'calendar-event more-events';
            moreDiv.textContent = `+${leavesForDay.length - 3} more`;
            moreDiv.onclick = (e) => {
                e.stopPropagation();
                showDayEvents(date, leavesForDay);
            };
            eventsDiv.appendChild(moreDiv);
        }

        dayDiv.appendChild(eventsDiv);
    }

    return dayDiv;
}

// Render legend
function renderLegend() {
    const legend = document.getElementById('calendarLegend');
    legend.innerHTML = leaveTypes.map(lt => `
        <div class="legend-item">
            <div class="legend-color"></div>
            <div class="legend-label">${lt.name}</div>
        </div>
    `).join('');
}

// Navigation
async function previousMonth() {
    currentDate.setMonth(currentDate.getMonth() - 1);
    await loadCalendarData();
    renderCalendar();
}

async function nextMonth() {
    currentDate.setMonth(currentDate.getMonth() + 1);
    await loadCalendarData();
    renderCalendar();
}

async function today() {
    currentDate = new Date();
    await loadCalendarData();
    renderCalendar();
}

// Show event details
function showEventDetails(leave) {
    const modal = document.getElementById('eventModal');
    const details = document.getElementById('eventDetails');

    details.innerHTML = `
        <div class="details-box">
            <h4>${leave.employee.name}</h4>
            <p class="text-muted">${leave.employee.department}</p>
            <hr style="border: none; border-top: 1px solid var(--border); margin: var(--space-md) 0;">
            <p><strong>Leave Type:</strong> <span class="badge badge-type">${leave.leaveType.name}</span></p>
            <p><strong>Duration:</strong> ${formatDate(leave.startDate)} to ${formatDate(leave.endDate)}</p>
            <p><strong>Total Days:</strong> ${leave.totalDays} days</p>
            <p><strong>Reason:</strong> ${leave.reason}</p>
        </div>
    `;

    modal.classList.add('active');
}

// Show all events for a day
function showDayEvents(date, leaves) {
    const modal = document.getElementById('eventModal');
    const details = document.getElementById('eventDetails');

    const dateStr = formatDate(date.toISOString());

    details.innerHTML = `
        <h4 style="margin-bottom: var(--space-lg);">Leaves on ${dateStr}</h4>
        ${leaves.map(leave => `
            <div class="details-box-minimal">
                <strong>${leave.employee.name}</strong><br>
                <span class="badge badge-type">
                    ${leave.leaveType.name}
                </span>
                <p class="text-muted" style="margin-top: var(--space-sm); margin-bottom: 0;">
                    ${formatDate(leave.startDate)} to ${formatDate(leave.endDate)} (${leave.totalDays} days)
                </p>
            </div>
        `).join('')}
    `;

    modal.classList.add('active');
}

function closeEventModal() {
    document.getElementById('eventModal').classList.remove('active');
}

// Logout
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/';
}

// Initialize
init();
