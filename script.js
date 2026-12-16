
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