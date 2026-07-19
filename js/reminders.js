// ✅ Add Reminder
function addReminder() {
    let reminder = document.getElementById("reminderInput").value;

    if (reminder === "") {
        alert("Please enter reminder");
        return;
    }

    fetch("http://127.0.0.1:5000/add_reminder", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ text: reminder })
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        loadReminders();
    })
    .catch(error => console.log("Error:", error));
}


// ✅ Load Reminders
function loadReminders() {
    fetch("http://127.0.0.1:5000/get_reminders")
    .then(response => response.json())
    .then(data => {
        let list = document.getElementById("reminderList");
        list.innerHTML = "";

        data.forEach(r => {
            let li = document.createElement("li");
            li.textContent = r.text;
            list.appendChild(li);
        });
    })
    .catch(error => console.log("Error:", error));
}


// ✅ Auto load on page open
window.onload = loadReminders;
