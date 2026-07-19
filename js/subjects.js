// ✅ Add Subject
function addSubject() {
    let subject = document.getElementById("subjectInput").value;

    if (subject === "") {
        alert("Please enter subject name");
        return;
    }

    fetch("http://127.0.0.1:5000/add_subject", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ name: subject })
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        loadSubjects();   // 🔥 reload list without refresh
    })
    .catch(error => {
        console.log("Error:", error);
    });
}


// ✅ Load Subjects from DB
function loadSubjects() {
    fetch("http://127.0.0.1:5000/get_subjects")
    .then(response => response.json())
    .then(data => {
        let list = document.getElementById("subjectList");
        list.innerHTML = "";

        data.forEach(subject => {
            let li = document.createElement("li");
            li.textContent = subject.name;
            list.appendChild(li);
        });
    })
    .catch(error => {
        console.log("Error:", error);
    });
}


// ✅ Run when page loads
window.onload = loadSubjects;
