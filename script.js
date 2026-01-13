// Blood type compatibility data
const bloodCompatibility = {
    'O-': { canDonateTo: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'], canReceiveFrom: ['O-'] },
    'O+': { canDonateTo: ['A+', 'B+', 'AB+', 'O+'], canReceiveFrom: ['O+', 'O-'] },
    'A-': { canDonateTo: ['A+', 'A-', 'AB+', 'AB-'], canReceiveFrom: ['A-', 'O-'] },
    'A+': { canDonateTo: ['A+', 'AB+'], canReceiveFrom: ['A+', 'A-', 'O+', 'O-'] },
    'B-': { canDonateTo: ['B+', 'B-', 'AB+', 'AB-'], canReceiveFrom: ['B-', 'O-'] },
    'B+': { canDonateTo: ['B+', 'AB+'], canReceiveFrom: ['B+', 'B-', 'O+', 'O-'] },
    'AB-': { canDonateTo: ['AB+', 'AB-'], canReceiveFrom: ['A-', 'B-', 'AB-', 'O-'] },
    'AB+': { canDonateTo: ['AB+'], canReceiveFrom: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] }
};

// Donations storage
let donations = JSON.parse(localStorage.getItem('bloodDonations')) || [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEligibilityForm();
    setupBloodTypeButtons();
    setupDonationForm();
    renderDonations();
    updateStats();
});

// Eligibility Form
function setupEligibilityForm() {
    document.getElementById('eligibilityForm').addEventListener('submit', (e) => {
        e.preventDefault();
        checkEligibility();
    });
}

function checkEligibility() {
    const age = parseInt(document.getElementById('age').value);
    const weight = parseInt(document.getElementById('weight').value);
    const check1 = document.getElementById('check1').checked;
    const check2 = document.getElementById('check2').checked;
    const check3 = document.getElementById('check3').checked;
    const check4 = document.getElementById('check4').checked;

    const resultBox = document.getElementById('eligibilityResult');
    let eligible = true;
    let reasons = [];

    if (age < 17) {
        eligible = false;
        reasons.push('You must be at least 17 years old');
    }
    if (age > 65) {
        eligible = false;
        reasons.push('Please consult with a doctor if over 65');
    }
    if (weight < 50) {
        eligible = false;
        reasons.push('You must weigh at least 50 kg');
    }
    if (!check1) {
        eligible = false;
        reasons.push('You should be feeling healthy to donate');
    }
    if (!check2) {
        eligible = false;
        reasons.push('You must wait 56 days between donations');
    }
    if (!check3) {
        eligible = false;
        reasons.push('Recent tattoos/piercings require a 6-month wait');
    }
    if (!check4) {
        eligible = false;
        reasons.push('Recent travel to malaria-risk areas may be a concern');
    }

    if (eligible) {
        resultBox.className = 'result-box show eligible';
        resultBox.innerHTML = `
            <h3>✅ You Appear Eligible!</h3>
            <p>Based on your answers, you may be eligible to donate blood. Please visit a donation center for final screening.</p>
        `;
    } else {
        resultBox.className = 'result-box show not-eligible';
        resultBox.innerHTML = `
            <h3>❌ Not Eligible at This Time</h3>
            <p><strong>Reasons:</strong></p>
            <ul style="text-align: left; margin-top: 12px; color: var(--text-secondary);">
                ${reasons.map(r => `<li>${r}</li>`).join('')}
            </ul>
        `;
    }
}

// Blood Type Buttons
function setupBloodTypeButtons() {
    document.querySelectorAll('.blood-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.blood-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            showCompatibility(btn.dataset.type);
        });
    });
}

function showCompatibility(type) {
    const compat = bloodCompatibility[type];
    const container = document.getElementById('compatibilityResult');

    container.innerHTML = `
        <h3 style="margin-bottom: 24px;">Blood Type: <span style="color: var(--primary)">${type}</span></h3>
        <div class="compat-grid">
            <div class="compat-card">
                <h4>Can Donate To</h4>
                <div class="compat-types">
                    ${compat.canDonateTo.map(t => `<span class="compat-type">${t}</span>`).join('')}
                </div>
            </div>
            <div class="compat-card">
                <h4>Can Receive From</h4>
                <div class="compat-types">
                    ${compat.canReceiveFrom.map(t => `<span class="compat-type">${t}</span>`).join('')}
                </div>
            </div>
        </div>
    `;
}

// Donation Form
function setupDonationForm() {
    document.getElementById('donationDate').valueAsDate = new Date();

    document.getElementById('donationForm').addEventListener('submit', (e) => {
        e.preventDefault();
        addDonation();
    });
}

function addDonation() {
    const date = document.getElementById('donationDate').value;
    const location = document.getElementById('donationLocation').value;
    const notes = document.getElementById('donationNotes').value;

    if (!date) return;

    const donation = {
        id: Date.now(),
        date: date,
        location: location || 'Not specified',
        notes: notes
    };

    donations.unshift(donation);
    localStorage.setItem('bloodDonations', JSON.stringify(donations));

    document.getElementById('donationForm').reset();
    document.getElementById('donationDate').valueAsDate = new Date();

    renderDonations();
    updateStats();
}

function deleteDonation(id) {
    donations = donations.filter(d => d.id !== id);
    localStorage.setItem('bloodDonations', JSON.stringify(donations));
    renderDonations();
    updateStats();
}

function renderDonations() {
    const container = document.getElementById('donationHistory');

    if (donations.length === 0) {
        container.innerHTML = '<p class="empty-state">No donations logged yet. Start tracking your donations!</p>';
        return;
    }

    container.innerHTML = donations.map(d => `
        <div class="donation-item">
            <div class="donation-info">
                <h4>${formatDate(d.date)}</h4>
                <p>📍 ${d.location}${d.notes ? ` • ${d.notes}` : ''}</p>
            </div>
            <button class="delete-btn" onclick="deleteDonation(${d.id})">Delete</button>
        </div>
    `).join('');
}

function updateStats() {
    document.getElementById('totalDonations').textContent = donations.length;
    document.getElementById('livesSaved').textContent = donations.length * 3;

    if (donations.length > 0) {
        const lastDonation = new Date(donations[0].date);
        const nextDate = new Date(lastDonation);
        nextDate.setDate(nextDate.getDate() + 56);

        const today = new Date();
        if (nextDate > today) {
            document.getElementById('nextDonation').textContent = formatDate(nextDate.toISOString().split('T')[0]);
        } else {
            document.getElementById('nextDonation').textContent = 'You can donate now! 🎉';
        }
    } else {
        document.getElementById('nextDonation').textContent = 'No donations logged yet';
    }
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
}
