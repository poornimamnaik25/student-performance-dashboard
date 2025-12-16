let students = [];
let deptCount = {};
let arrearYes = 0;
let arrearNo = 0;
let marksChart;

fetch("university_dataset.csv")
  .then(res => res.text())
  .then(data => loadData(data));

function loadData(data) {
  const lines = data.trim().split("\n");
  const studentSelect = document.getElementById("studentSelect");
  const deptFilter = document.getElementById("deptFilter");

  let deptSet = new Set();
  let totalCgpa = 0;

  for (let i = 1; i < lines.length; i++) {
    const c = lines[i].split(",");
    if (c.length < 18) continue;

    const student = {
      srn: c[0].trim().toUpperCase(),
      name: c[1].trim(),
      dept: c[3].trim().toUpperCase(),
      attendance: c[4].trim(),
      cgpa: parseFloat(c[6]),
      marks: c.slice(7, 15).map(Number),
      grade: c[15].trim().toUpperCase(),
      arrear: parseInt(c[17])
    };

    students.push(student);
    totalCgpa += student.cgpa;

    deptCount[student.dept] = (deptCount[student.dept] || 0) + 1;
    student.arrear > 0 ? arrearYes++ : arrearNo++;

    deptSet.add(student.dept);

    const opt = document.createElement("option");
    opt.value = student.srn;
    opt.textContent = student.srn;
    studentSelect.appendChild(opt);
  }

  deptSet.forEach(d => {
    const opt = document.createElement("option");
    opt.value = d;
    opt.textContent = d;
    deptFilter.appendChild(opt);
  });

  document.getElementById("totalStudents").innerText = students.length;
  document.getElementById("avgCgpa").innerText =
    (totalCgpa / students.length).toFixed(2);
  document.getElementById("arrearCount").innerText = arrearYes;

  createDeptChart();
  createArrearChart();
  updateTable();

  studentSelect.addEventListener("change", showStudent);
  deptFilter.addEventListener("change", updateTable);
  document.getElementById("searchBox").addEventListener("keyup", updateTable);
}

function showStudent() {
  const srn = this.value.toUpperCase();
  const s = students.find(st => st.srn === srn);
  if (!s) return;

  document.getElementById("cgpa").innerText = s.cgpa;
  document.getElementById("attendance").innerText = s.attendance + "%";
  document.getElementById("arrear").innerText = s.arrear;

  drawMarksChart(s.marks);
}

function createDeptChart() {
  new Chart(document.getElementById("deptChart"), {
    type: "bar",
    data: {
      labels: Object.keys(deptCount),
      datasets: [{
        label: "Students per Department",
        data: Object.values(deptCount)
      }]
    }
  });
}

function createArrearChart() {
  new Chart(document.getElementById("arrearChart"), {
    type: "pie",
    data: {
      labels: ["NO ARREARS", "WITH ARREARS"],
      datasets: [{
        data: [arrearNo, arrearYes]
      }]
    }
  });
}

function drawMarksChart(marks) {
  const ctx = document.getElementById("marksChart");
  if (marksChart) marksChart.destroy();

  marksChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["SUB1","SUB2","SUB3","SUB4","SUB5","SUB6","SUB7","SUB8"],
      datasets: [{
        label: "SUBJECT MARKS",
        data: marks
      }]
    },
    options: {
      scales: {
        y: { beginAtZero: true, max: 100 }
      }
    }
  });
}

function updateTable() {
  const dept = document.getElementById("deptFilter").value;
  const search = document.getElementById("searchBox").value.toLowerCase();
  const tbody = document.querySelector("#studentTable tbody");

  tbody.innerHTML = "";

  students.forEach(s => {
    if (dept !== "ALL" && s.dept !== dept) return;
    if (!s.srn.includes(search.toUpperCase()) &&
        !s.name.toLowerCase().includes(search)) return;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${s.srn}</td>
      <td>${s.name}</td>
      <td>${s.dept}</td>
      <td>${s.cgpa}</td>
      <td class="grade-${s.grade}">${s.grade}</td>
      <td>${s.arrear}</td>
    `;
    tbody.appendChild(row);
  });
}
