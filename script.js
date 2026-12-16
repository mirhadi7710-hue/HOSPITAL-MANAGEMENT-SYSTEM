const departments = [
    "Cardiology",
    "Neurology",
    "Orthopedics",
    "General Medicine",
    "Pediatrics"
];
let patients = JSON.parse(localStorage.getItem("patients")) || [];

const form = document.getElementById("patientForm");
const patientList = document.getElementById("patientList");
const totalPatients = document.getElementById("totalPatients");
const search = document.getElementById("search");
const departmentFilter = document.getElementById("departmentFilter");

const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const formTitle = document.getElementById("formTitle");

let editingPatientId = null;

patients.forEach(function(patient) {

    if (!patient.patientId) {
        patient.patientId = "PT-" + patient.id;
    }

    if (!patient.registrationDate) {
        patient.registrationDate = new Date(patient.id).toISOString();
    }

});

function savePatients() {
    localStorage.setItem("patients", JSON.stringify(patients));
}

function displayPatients(data = patients) {

    patientList.innerHTML = "";

    if (data.length === 0) {
        patientList.innerHTML = `
            <tr>
                <td colspan="8" style="text-align:center; padding:25px;">
                    No patient records found.
                </td>
            </tr>
        `;
    }

    data.forEach(function(patient) {

        let row = document.createElement("tr");

        let registrationDate = new Date(
            patient.registrationDate
        ).toLocaleDateString();

        [
            patient.patientId,
            patient.name,
            patient.age,
            patient.gender,
            patient.phone,
            patient.department,
            registrationDate
        ].forEach(function(value) {

            let cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);

        });

        let actionCell = document.createElement("td");

        let actionButtons = document.createElement("div");
        actionButtons.className = "action-buttons";


        let editButton = document.createElement("button");

        editButton.textContent = "Edit";
        editButton.className = "edit-btn";

        editButton.onclick = function() {
            editPatient(patient.id);
        };


        let deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.onclick = function() {
            deletePatient(patient.id);
        };

        actionButtons.appendChild(editButton);
        actionButtons.appendChild(deleteButton);

        actionCell.appendChild(actionButtons);
        row.appendChild(actionCell);

        patientList.appendChild(row);

    });

    totalPatients.textContent = patients.length;
    updateDashboard();
}

form.addEventListener("submit", function(event) {

    event.preventDefault();

    let patient = {

        name: document.getElementById("name").value.trim(),

        age: document.getElementById("age").value,

        gender: document.getElementById("gender").value,

        phone: document.getElementById("phone").value.trim(),

        department: document.getElementById("department").value

    };

    if (editingPatientId === null) {


        patient.id = Date.now();

        patient.patientId = "PT-" + patient.id;

        patient.registrationDate = new Date().toISOString();

        patients.push(patient);

        alert("Patient registered successfully!");

    } else {


        let index = patients.findIndex(function(p) {
            return p.id === editingPatientId;
        });

        if (index !== -1) {

            patients[index].name = patient.name;
            patients[index].age = patient.age;
            patients[index].gender = patient.gender;
            patients[index].phone = patient.phone;
            patients[index].department = patient.department;

        }

        alert("Patient updated successfully!");

    }

    savePatients();

    form.reset();

    cancelEdit();

    applyFilters();

    location.hash = "#patients";

});

function editPatient(id) {

    let patient = patients.find(function(p) {
        return p.id === id;
    });

    if (!patient) {
        return;
    }

    editingPatientId = id;

    document.getElementById("name").value = patient.name;
    document.getElementById("age").value = patient.age;
    document.getElementById("gender").value = patient.gender;
    document.getElementById("phone").value = patient.phone;
    document.getElementById("department").value = patient.department;

    formTitle.textContent = "Edit Patient Details";

    submitBtn.textContent = "Update Patient";

    cancelBtn.style.display = "inline-block";

    location.hash = "#register";

}
// Cancel Editing
function cancelEdit() {

    editingPatientId = null;

    form.reset();

    formTitle.textContent = "Register New Patient";

    submitBtn.textContent = "+ Register Patient";

    cancelBtn.style.display = "none";

}

function deletePatient(id) {

    if (confirm("Are you sure you want to delete this patient?")) {

        patients = patients.filter(function(patient) {
            return patient.id !== id;
        });

        savePatients();

        if (editingPatientId === id) {
            cancelEdit();
        }

        applyFilters();

        alert("Patient deleted successfully!");

    }

}

function applyFilters() {

    let keyword = search.value.toLowerCase();

    let selectedDepartment = departmentFilter.value;

    let filteredPatients = patients.filter(function(patient) {

        let matchesName = patient.name.toLowerCase().includes(keyword);

        let matchesDepartment =
            selectedDepartment === "" ||
            patient.department === selectedDepartment;

        return matchesName && matchesDepartment;

    });

    displayPatients(filteredPatients);

}

search.addEventListener("input", function() {
    applyFilters();
});

departmentFilter.addEventListener("change", function() {
    applyFilters();
});
function showPage(page) {
    const allowedPages = ["dashboard", "patients", "register"];

    if (!allowedPages.includes(page)) {
        page = "dashboard";
    }

    document.querySelectorAll("[data-view]").forEach(function(view) {
        view.hidden = view.dataset.view !== page;
    });

    document.querySelectorAll(".nav-link").forEach(function(link) {
        link.classList.toggle("active", link.dataset.page === page);
    });
}

window.addEventListener("hashchange", function() {
    showPage(location.hash.slice(1));
});
savePatients();
displayPatients();
showPage(location.hash.slice(1) || "dashboard");
function updateDashboard() {
    const now = new Date();

    document.getElementById("todayLabel").textContent =
        now.toLocaleDateString();

    const addedThisMonth = patients.filter(function(patient) {
        const date = new Date(patient.registrationDate);

        return date.getMonth() === now.getMonth() &&
               date.getFullYear() === now.getFullYear();
    }).length;

    document.getElementById("monthPatients").textContent = addedThisMonth;

    const departmentsWithPatients = departments.filter(function(department) {
        return patients.some(function(patient) {
            return patient.department === department;
        });
    });

    document.getElementById("departmentCount").textContent =
        departmentsWithPatients.length;

    const summary = document.getElementById("departmentSummary");
    summary.innerHTML = "";

    departments.forEach(function(department) {
        const count = patients.filter(function(patient) {
            return patient.department === department;
        }).length;

        const row = document.createElement("p");
        row.textContent = department + ": " + count + " patient(s)";
        summary.appendChild(row);
    });

    const recentBody = document.getElementById("recentPatients");
    recentBody.innerHTML = "";

    const recentPatients = [...patients]
        .sort(function(a, b) {
            return new Date(b.registrationDate) -
                   new Date(a.registrationDate);
        })
        .slice(0, 5);

    document.getElementById("recentEmpty").hidden =
        recentPatients.length > 0;

    recentPatients.forEach(function(patient) {
        const row = document.createElement("tr");

        [patient.name, patient.department,
         new Date(patient.registrationDate).toLocaleDateString()]
            .forEach(function(value) {
                const cell = document.createElement("td");
                cell.textContent = value;
                row.appendChild(cell);
            });

        recentBody.appendChild(row);
    });
}
