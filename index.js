/**
 * PROJECT 1: USER MANAGEMENT SYSTEM
 * Consolidated Script
 */

// --- DOM Elements ---
const userTableBody = document.getElementById('userTableBody');
const loader = document.getElementById('loader');
const userModal = document.getElementById('userModal');
const userForm = document.getElementById('userForm');
const modalTitle = document.getElementById('modalTitle');
const openAddModalBtn = document.getElementById('openAddModal');
const closeModalBtn = document.getElementById('closeModal');
const searchInput = document.getElementById('searchInput');

// --- 1. INITIAL FETCH (READ) ---
async function fetchUsers() {
    toggleLoader(true);
    try {
        const response = await fetch('https://dummyjson.com/users');
        if (!response.ok) throw new Error('Network response was not ok');
        const data = await response.json();
        renderUsers(data.users);
    } catch (error) {
        console.error("Fetch Error:", error);
        userTableBody.innerHTML = `<tr><td colspan="5" class="text-center p-4 text-red-500">Failed to load users. Please try again.</td></tr>`;
    } finally {
        toggleLoader(false);
    }
}

// --- 2. RENDER LOGIC ---
function renderUsers(users) {
    if (users.length === 0) {
        userTableBody.innerHTML = `<tr><td colspan="5" class="text-center p-4 text-gray-500">No users found.</td></tr>`;
        return;
    }
    userTableBody.innerHTML = users.map(user => createRowHtml(user)).join('');
}

function createRowHtml(user) {
    return `
        <tr class="border-b border-gray-200 hover:bg-gray-50 transition" id="user-row-${user.id}">
            <td class="py-3 px-6 text-left">#${user.id}</td>
            <td class="py-3 px-6 text-left font-medium user-name">${user.firstName} ${user.lastName}</td>
            <td class="py-3 px-6 text-left user-email">${user.email}</td>
            <td class="py-3 px-6 text-left user-phone">${user.phone}</td>
            <td class="py-3 px-6 text-center">
                <button onclick="prepareEdit(${user.id})" class="text-blue-500 hover:text-blue-700 mr-3 font-bold">Edit</button>
                <button onclick="deleteUser(${user.id})" class="text-red-500 hover:text-red-700 font-bold">Delete</button>
            </td>
        </tr>`;
}

// --- 3. CREATE & UPDATE LOGIC ---
userForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const id = document.getElementById('userId').value; // Check if we are editing or creating
    const userData = {
        firstName: document.getElementById('firstName').value,
        lastName: document.getElementById('lastName').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
    };

    try {
        if (id) {
            // UPDATE (PUT)
            const response = await fetch(`https://dummyjson.com/users/${id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
            const updatedUser = await response.json();
            
            // Update the UI row manually
            const row = document.getElementById(`user-row-${id}`);
            row.querySelector('.user-name').innerText = `${updatedUser.firstName} ${updatedUser.lastName}`;
            row.querySelector('.user-email').innerText = updatedUser.email;
            row.querySelector('.user-phone').innerText = updatedUser.phone;
            
            alert("User updated successfully (Simulated)!");
        } else {
            // CREATE (POST)
            const response = await fetch('https://dummyjson.com/users/add', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(userData)
            });
            const newUser = await response.json();
            
            // Add new user to the top of the table
            userTableBody.insertAdjacentHTML('afterbegin', createRowHtml(newUser));
            alert("User added successfully (Simulated)!");
        }
        closeModal();
    } catch (error) {
        console.error("Submission Error:", error);
        alert("An error occurred. Check console for details.");
    }
});

// --- 4. DELETE LOGIC ---
async function deleteUser(id) {
    if (!confirm("Are you sure you want to delete this user?")) return;

    try {
        const response = await fetch(`https://dummyjson.com/users/${id}`, { method: 'DELETE' });
        if (response.ok) {
            const row = document.getElementById(`user-row-${id}`);
            if (row) row.remove();
            alert("User deleted (Simulated)!");
        }
    } catch (error) {
        console.error("Delete Error:", error);
    }
}

// --- 5. EDIT PREPARATION ---
async function prepareEdit(id) {
    try {
        const response = await fetch(`https://dummyjson.com/users/${id}`);
        const user = await response.json();

        // Populate Form
        document.getElementById('userId').value = user.id;
        document.getElementById('firstName').value = user.firstName;
        document.getElementById('lastName').value = user.lastName;
        document.getElementById('email').value = user.email;
        document.getElementById('phone').value = user.phone;

        modalTitle.innerText = "Edit User Details";
        openModal();
    } catch (error) {
        console.error("Edit Prep Error:", error);
    }
}

// --- 6. SEARCH LOGIC (BONUS) ---
let searchTimeout;
searchInput.addEventListener('input', (e) => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(async () => {
        const query = e.target.value;
        toggleLoader(true);
        try {
            const response = await fetch(`https://dummyjson.com/users/search?q=${query}`);
            const data = await response.json();
            renderUsers(data.users);
        } catch (error) {
            console.error("Search Error:", error);
        } finally {
            toggleLoader(false);
        }
    }, 400); // Wait 400ms after typing stops
});

// --- UI HELPERS ---
function toggleLoader(show) {
    loader.classList.toggle('hidden', !show);
}

function openModal() {
    userModal.classList.remove('hidden');
}

function closeModal() {
    userModal.classList.add('hidden');
    userForm.reset();
    document.getElementById('userId').value = ''; // Reset hidden ID
    modalTitle.innerText = "Add New User"; // Reset title
}

// --- EVENT LISTENERS ---
openAddModalBtn.addEventListener('click', openModal);
closeModalBtn.addEventListener('click', closeModal);

// Initialize App
fetchUsers();