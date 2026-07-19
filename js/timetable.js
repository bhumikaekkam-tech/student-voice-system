function generateTimetable() {

    fetch("http://127.0.0.1:5000/generate_timetable")
    .then(res => res.json())
    .then(data => {

        let list = document.getElementById("timetableList");
        list.innerHTML = "";

        data.forEach(t => {
            let li = document.createElement("li");

            li.textContent =
                t.subject +
                " → " +
                t.plan +
                " (Days left: " + t.days_left + ")";

            list.appendChild(li);
        });
    })
    .catch(err => console.log(err));
}
