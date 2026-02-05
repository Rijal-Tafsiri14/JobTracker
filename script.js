// --- INITIAL DATA & STATE ---
let jobs = JSON.parse(localStorage.getItem('jobApplications')) || [];
let editId = null;

// --- DOM ELEMENTS ---
const jobForm = document.getElementById('jobForm');
const jobTableBody = document.getElementById('jobTableBody');
const searchInput = document.getElementById('search');
const filterStatus = document.getElementById('filterStatus');

// --- APP LOGIC ---

// 1. Initial Render
document.addEventListener('DOMContentLoaded', () => {
    renderJobs();
    updateStats();
    // Set default date ke hari ini
    document.getElementById('date').valueAsDate = new Date();
});

// 2. Simpan & Update Data
jobForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const jobData = {
        id: editId ? editId : Date.now(),
        company: document.getElementById('company').value,
        position: document.getElementById('position').value,
        location: document.getElementById('location').value,
        date: document.getElementById('date').value,
        platform: document.getElementById('platform').value,
        status: document.getElementById('status').value
    };

    if (editId) {
        jobs = jobs.map(j => j.id === editId ? jobData : j);
        editId = null;
        document.getElementById('submitBtn').innerText = 'Simpan';
    } else {
        jobs.unshift(jobData); // Tambah ke baris paling atas
    }

    saveAndRefresh();
    jobForm.reset();
    document.getElementById('date').valueAsDate = new Date();
});

// 3. Render Tabel
function renderJobs(filteredData = jobs) {
    jobTableBody.innerHTML = '';

    filteredData.forEach((job) => {
        const row = `
            <tr class="border-b last:border-0">
                <td class="py-4">
                    <p class="font-bold text-gray-800">${job.company}</p>
                    <span class="text-xs text-gray-400"><i class="fas fa-map-marker-alt"></i> ${job.location}</span>
                </td>
                <td class="py-4 text-sm">${job.position}</td>
                <td class="py-4 text-sm font-medium text-gray-500">${job.platform}</td>
                <td class="py-4 text-center">
                    <span class="status-badge bg-${getStatusClass(job.status)}">${job.status}</span>
                </td>
                <td class="py-4 text-right">
                    <button onclick="editJob(${job.id})" class="text-blue-500 hover:text-blue-700 mr-3"><i class="fas fa-edit"></i></button>
                    <button onclick="deleteJob(${job.id})" class="text-red-400 hover:text-red-600"><i class="fas fa-trash"></i></button>
                </td>
            </tr>
        `;
        jobTableBody.innerHTML += row;
    });
}

// 4. Helper UI: Warna Status
function getStatusClass(status) {
    if (status.includes('Interview')) return 'interview';
    return status.toLowerCase();
}

// 5. Delete & Edit
function deleteJob(id) {
    if (confirm('Hapus lamaran ini?')) {
        jobs = jobs.filter(j => j.id !== id);
        saveAndRefresh();
    }
}

function editJob(id) {
    const job = jobs.find(j => j.id === id);
    if (job) {
        document.getElementById('company').value = job.company;
        document.getElementById('position').value = job.position;
        document.getElementById('location').value = job.location;
        document.getElementById('date').value = job.date;
        document.getElementById('platform').value = job.platform;
        document.getElementById('status').value = job.status;
        
        editId = id;
        document.getElementById('submitBtn').innerText = 'Update Data';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }
}

// 6. Update Stats & Storage
function saveAndRefresh() {
    localStorage.setItem('jobApplications', JSON.stringify(jobs));
    renderJobs();
    updateStats();
}

function updateStats() {
    document.getElementById('statTotal').innerText = jobs.length;
    document.getElementById('statInterview').innerText = jobs.filter(j => j.status.includes('Interview')).length;
    document.getElementById('statAccepted').innerText = jobs.filter(j => j.status === 'Diterima').length;
    document.getElementById('statRejected').innerText = jobs.filter(j => j.status === 'Ditolak').length;
    document.getElementById('statTerkirim').innerText = jobs.filter(j => j.status === 'Terkirim').length;
}

// 7. Search & Filter
const handleFilter = () => {
    const searchTerm = searchInput.value.toLowerCase();
    const statusVal = filterStatus.value;

    const filtered = jobs.filter(job => {
        const matchesSearch = job.company.toLowerCase().includes(searchTerm) || job.position.toLowerCase().includes(searchTerm);
        const matchesStatus = statusVal === 'All' || job.status === statusVal;
        return matchesSearch && matchesStatus;
    });

    renderJobs(filtered);
};

searchInput.addEventListener('input', handleFilter);
filterStatus.addEventListener('change', handleFilter);

// 8. Export to CSV (Bonus)
function exportToCSV() {
    let csvContent = "data:text/csv;charset=utf-8,Perusahaan,Posisi,Lokasi,Tanggal,Platform,Status\n";
    jobs.forEach(j => {
        csvContent += `${j.company},${j.position},${j.location},${j.date},${j.platform},${j.status}\n`;
    });
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "my_job_applications.csv");
    document.body.appendChild(link);
    link.click();
}