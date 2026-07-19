// ---------------- NAVIGATION ----------------

function goTo(page) {
    window.location.href = page;
}


// ---------------- AI TEXT COMMAND ----------------

function sendAI() {
    let command = document.getElementById("aiInput").value;

    if (!command) {
        alert("Enter command");
        return;
    }

    fetch("http://127.0.0.1:5000/ai_command", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({command: command})
    })
    .then(res => res.json())
    .then(data => {

        // 🔹 NAVIGATION
        if (data.action) {
            window.location.href = data.action + ".html";
        }

        // 🔹 RESPONSE
        if (data.reply) {
            speak(data.reply);
            alert(data.reply);
        }
    })
    .catch(err => {
        console.log(err);
        alert("Server error");
    });
}


// ---------------- VOICE ASSISTANT ----------------

function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
        alert("Voice not supported");
        return;
    }

    const rec = new SpeechRecognition();
    rec.lang = "en-US";

    rec.start();

    rec.onresult = function(event) {
        let command = event.results[0][0].transcript;
        console.log("Voice:", command);

        // send to AI backend
        fetch("http://127.0.0.1:5000/ai_command", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({command: command})
        })
        .then(res => res.json())
        .then(data => {

            // 🔹 NAVIGATION
            if (data.action) {
                window.location.href = data.action + ".html";
            }

            // 🔹 RESPONSE
            if (data.reply) {
                speak(data.reply);
                alert(data.reply);
            }
        })
        .catch(err => {
            console.log(err);
            alert("Voice failed");
        });
    };

    rec.onerror = function() {
        alert("Voice error");
    };
}


// ---------------- SPEECH RESPONSE ----------------

function speak(text) {
    let speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    window.speechSynthesis.speak(speech);
}

