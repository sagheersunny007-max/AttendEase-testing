// State Management
let members = JSON.parse(localStorage.getItem('attendEaseMembers')) || [];

// DOM Elements
const membersList = document.getElementById('members-list');
const addMemberForm = document.getElementById('add-member-form');
const memberNameInput = document.getElementById('member-name');
const searchInput = document.getElementById('search-input');
const resetBtn = document.getElementById('reset-attendance');
const clearAllBtn = document.getElementById('clear-all');
const statTotal = document.getElementById('stat-total');
const statPresent = document.getElementById('stat-present');
const statAbsent = document.getElementById('stat-absent');
const memberCountBadge = document.getElementById('member-count');
const currentDateEl = document.getElementById('current-date');

// Initialize
function init() {
    updateDate();
    renderMembers();
    updateStats();
}

// Update Current Date
function updateDate() {
    const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    currentDateEl.innerText = new Date().toLocaleDateString(undefined, options);
}

// Save to LocalStorage
function saveToStorage() {
    localStorage.setItem('attendEaseMembers', JSON.stringify(members));
    updateStats();
}

// Render Members
function renderMembers(filter = '') {
    const filteredMembers = members.filter(m =>
        m.name.toLowerCase().includes(filter.toLowerCase())
    );

    if (filteredMembers.length === 0) {
        membersList.innerHTML = `
            <div id="empty-state" class="flex flex-col items-center justify-center h-full text-slate-400 py-12 animate-in">
                <div class="bg-slate-50 w-20 h-20 rounded-full flex items-center justify-center mb-4">
                    <i class="fa-solid fa-user-slash text-3xl"></i>
                </div>
                <p>${members.length === 0 ? 'No members added yet.' : 'No members match your search.'}</p>
            </div>
        `;
        return;
    }

    membersList.innerHTML = filteredMembers.map(member => `
        <div class="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-2xl shadow-sm hover:shadow-md transition-all animate-in group">
            <div class="flex items-center space-x-4">
                <div class="w-10 h-10 rounded-full ${member.present ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'} flex items-center justify-center font-bold text-sm">
                    ${member.name.charAt(0).toUpperCase()}
                </div>
                <div>
                    <h4 class="font-semibold text-slate-800">${member.name}</h4>
                    <span class="text-[10px] uppercase font-bold ${member.present ? 'text-emerald-500' : 'text-slate-400'} tracking-wider">
                        ${member.present ? 'Present' : 'Absent'}
                    </span>
                </div>
            </div>
            
            <div class="flex items-center space-x-3">
                <!-- Status Switcher -->
                <div class="flex bg-slate-100 p-1 rounded-xl">
                    <button onclick="setAttendance('${member.id}', true)" 
                        class="px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${member.present ? 'bg-emerald-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}">
                        PRESENT
                    </button>
                    <button onclick="setAttendance('${member.id}', false)" 
                        class="px-3 py-1.5 rounded-lg text-[10px] font-bold transition-all ${!member.present ? 'bg-rose-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-600'}">
                        ABSENT
                    </button>
                </div>
                
                <!-- Delete Button -->
                <button onclick="deleteMember('${member.id}')" 
                    class="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-all md:opacity-0 group-hover:opacity-100 focus:opacity-100">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// Update Dashboard Statistics
function updateStats() {
    const total = members.length;
    const present = members.filter(m => m.present).length;
    const absent = total - present;

    statTotal.innerText = total;
    statPresent.innerText = present;
    statAbsent.innerText = absent;
    memberCountBadge.innerText = `${total} ${total === 1 ? 'Member' : 'Members'}`;
}

// Add New Member
addMemberForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = memberNameInput.value.trim();
    if (!name) return;

    const newMember = {
        id: Date.now().toString(),
        name: name,
        present: false
    };

    members.unshift(newMember);
    saveToStorage();
    renderMembers(searchInput.value);
    memberNameInput.value = '';

    // Smooth scroll to top of list
    membersList.scrollTo({ top: 0, behavior: 'smooth' });
});

// Set Attendance Status
window.setAttendance = (id, status) => {
    members = members.map(m =>
        m.id === id ? { ...m, present: status } : m
    );
    saveToStorage();
    renderMembers(searchInput.value);
};

// Delete Member
window.deleteMember = (id) => {
    if (confirm('Are you sure you want to remove this member?')) {
        members = members.filter(m => m.id !== id);
        saveToStorage();
        renderMembers(searchInput.value);
    }
};

// Reset All Attendance
resetBtn.addEventListener('click', () => {
    if (members.length === 0) return;
    if (confirm('Reset all attendance statuses to "Absent" for a new day?')) {
        members = members.map(m => ({ ...m, present: false }));
        saveToStorage();
        renderMembers(searchInput.value);
    }
});

// Clear All Members
clearAllBtn.addEventListener('click', () => {
    if (members.length === 0) return;
    if (confirm('Are you sure you want to delete ALL members? This cannot be undone.')) {
        members = [];
        saveToStorage();
        renderMembers();
    }
});

// Search Filtering
searchInput.addEventListener('input', (e) => {
    renderMembers(e.target.value);
});

// Start the app
init();
