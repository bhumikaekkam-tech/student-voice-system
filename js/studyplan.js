// ✅ Add Study Plan
function addPlan() {
    let subject = document.getElementById("planSubject").value.trim();
    let date = document.getElementById("planDate").value;

    if (subject === "" || date === "") {
        alert("Enter subject and date");
        return;
    }

    fetch("http://127.0.0.1:5000/add_plan", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            subject: subject,
            date: date
        })
    })
    .then(res => {
        if (!res.ok) {
            throw new Error("Server error");
        }
        return res.json();
    })
    .then(data => {
        alert(data.message || "Plan added successfully");

        // Clear inputs after adding
        document.getElementById("planSubject").value = "";
        document.getElementById("planDate").value = "";

        loadPlans(); // refresh list
    })
    .catch(error => {
        console.error("Error:", error);
        alert("Failed to add plan");
    });
}


// ✅ Load Plans
function loadPlans() {
    fetch("http://127.0.0.1:5000/get_plan")
    .then(res => {
        if (!res.ok) {
            throw new Error("Server error");
        }
        return res.json();
    })
    .then(data => {
        let list = document.getElementById("planList");
        list.innerHTML = "";

        if (data.length === 0) {
            list.innerHTML = "<li>No plans added</li>";
            return;
        }

        data.forEach(p => {
            let li = document.createElement("li");
            li.textContent = `${p.subject} - ${p.date}`;
            list.appendChild(li);
        });
    })
    .catch(error => {
        console.error("Error:", error);
    });
}


// ✅ Auto load when page opens
window.onload = () => {
    loadPlans();
};
