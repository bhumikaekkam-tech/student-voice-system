function startVoice() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    const rec = new SpeechRecognition();
    rec.lang = "en-US";

    rec.start();

    rec.onresult = function(event) {
        let command = event.results[0][0].transcript;
        console.log("Voice:", command);

        // 🔥 SEND TO AI BACKEND
        fetch("http://127.0.0.1:5000/ai_command", {
            method: "POST",
            headers: {"Content-Type": "application/json"},
            body: JSON.stringify({command: command})
        })
        .then(res => res.json())
        .then(data => {

            // 🔹 ACTION (NAVIGATION)
            if (data.action) {
                window.location.href = data.action + ".html";
            }

            // 🔹 RESPONSE
            if (data.reply) {
                speak(data.reply);
                alert(data.reply);
            }

        })
        .catch(err => console.log(err));
    };
}

// 🔊 SPEECH RESPONSE
function speak(text) {
    let speech = new SpeechSynthesisUtterance(text);
    speech.lang = "en-US";
    window.speechSynthesis.speak(speech);
}
