function loadDashboard() {
    fetch("http://127.0.0.1:5000/dashboard")
    .then(res => res.json())
    .then(data => {
        document.getElementById("subCount").textContent = data.subjects;
        document.getElementById("remCount").textContent = data.reminders;
        document.getElementById("planCount").textContent = data.plans;
    })
    .catch(err => console.log("Error:", err));
}

window.onload = loadDashboard;
