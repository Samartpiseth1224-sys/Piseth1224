const STORAGE_KEY = "employees_data_v1";

// 1. ផ្ទុកទិន្នន័យពី localStorage ជាមុន ឬប្រើ array ដំបូងប្រសិនបើមិនទាន់មាន
const defaultEmployees = [
  { id: "01", name: "Tree solavy", gender: "Female", age: 24, position: "Kitchen", salary: 215 },
  { id: "02", name: "samart piseth", gender: "Male", age: 28, position: "Leader", salary: 250 }
];

let employees = loadEmployees();
let editIndex = -1;

const employeeForm = document.getElementById("employeeForm");
const empIdInput = document.getElementById("empId");
const empNameInput = document.getElementById("empName");
const empGenderInput = document.getElementById("empGender");
const empAgeInput = document.getElementById("empAge");
const empDeptInput = document.getElementById("empDept");
const empSalaryInput = document.getElementById("empSalary");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const tableBody = document.getElementById("employeeTableBody");

function loadEmployees() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch (err) {
    console.error("Failed to read from localStorage:", err);
  }
  return [...defaultEmployees];
}

function saveEmployees() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(employees));
  } catch (err) {
    console.error("Failed to save to localStorage:", err);
  }
}

function renderTable() {
  tableBody.innerHTML = "";

  if (employees.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="7" style="text-align:center;">រកមិនឃើញទិន្នន័យបុគ្គលិកទេ។</td></tr>`;
    return;
  }

  employees.forEach((emp, index) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${escapeHtml(emp.id)}</td>
      <td>${escapeHtml(emp.name)}</td>
      <td>${escapeHtml(emp.gender)}</td>
      <td>${escapeHtml(emp.age)}</td>
      <td>${escapeHtml(emp.position)}</td>
      <td>$${Number(emp.salary).toLocaleString()}</td>
      <td>
        <button type="button" class="btn btn-edit" onclick="editEmployee(${index})">Edit</button>
        <button type="button" class="btn btn-delete" onclick="deleteEmployee(${index})">Delete</button>
      </td>
    `;
    tableBody.appendChild(row);
  });
}

// 2. បន្ថែមចូលតារាង
function addEmployee(record) {
  employees.push(record);
  saveEmployees();
  renderTable();
  employeeForm.reset();
}

// 3. កែសម្រួល (ផ្ទុកទិន្នន័យជួរចូលក្នុង form)
function editEmployee(index) {
  const emp = employees[index];
  if (!emp) return;

  editIndex = index;
  empIdInput.value = emp.id;
  empNameInput.value = emp.name;
  empGenderInput.value = emp.gender;
  empAgeInput.value = emp.age;
  empDeptInput.value = emp.position;
  empSalaryInput.value = emp.salary;

  submitBtn.textContent = "Update";
  cancelBtn.classList.remove("hidden");
  empNameInput.focus();
}

// 4. ធ្វើបច្ចុប្បន្នភាព (រក្សាទិន្នន័យដែលបានកែចូល array, localStorage និងតារាង)
function updateEmployee(index, record) {
  if (index < 0 || index >= employees.length) return;
  employees[index] = record;
  saveEmployees();
  resetFormMode();
  renderTable();
  employeeForm.reset();
}

// 6. លុប
function deleteEmployee(index) {
  const emp = employees[index];
  if (!emp) return;

  if (!confirm(`តើអ្នកចង់លុបបុគ្គលិក "${emp.name}" (${emp.id}) មែនទេ?`)) return;

  employees.splice(index, 1);
  saveEmployees();

  if (editIndex === index) {
    resetFormMode();
    employeeForm.reset();
  } else if (editIndex > index) {
    editIndex--;
  }

  renderTable();
}

employeeForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const id = empIdInput.value.trim();
  const name = empNameInput.value.trim();
  const gender = empGenderInput.value;
  const age = Number(empAgeInput.value.trim());
  const position = empDeptInput.value;
  const salary = Number(empSalaryInput.value.trim());

  if (!id || !name || !gender || !age || !position || !salary) return;

  const duplicateId = employees.some(
    (emp, idx) => emp.id.toLowerCase() === id.toLowerCase() && idx !== editIndex
  );
  if (duplicateId) {
    alert("មានបុគ្គលិកដែលប្រើ ID នេះរួចហើយ។");
    return;
  }

  const record = { id, name, gender, age, position, salary };

  if (editIndex === -1) {
    addEmployee(record);
  } else {
    updateEmployee(editIndex, record);
  }
});

cancelBtn.addEventListener("click", function () {
  resetFormMode();
  employeeForm.reset();
});

function resetFormMode() {
  editIndex = -1;
  submitBtn.textContent = "Add Employee";
  cancelBtn.classList.add("hidden");
}

function escapeHtml(str) {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

renderTable();