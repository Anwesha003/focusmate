let timer;
let timeLeft = 25 * 60;
let isRunning = false;
let mode = "focus"; // "focus" or "break"

const timeDisplay = document.getElementById("time");
const startBtn = document.getElementById("start");
const breakBtn = document.getElementById("break");
const resetBtn = document.getElementById("reset");
const feedBtn = document.getElementById("feed");
const pointsDisplay = document.getElementById("points");
const moodDisplay = document.getElementById("mood");
const petImg = document.getElementById("pet-img");
const streakDisplay = document.getElementById("streak");

function updateDisplay() {
    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;
    timeDisplay.textContent = `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function startTimer() {
    if (isRunning) return;
    isRunning = true;
    timer = setInterval(() => {
        timeLeft--;
        updateDisplay();
        if (timeLeft <= 0) {
            clearInterval(timer);
            isRunning = false;
            if (mode === "focus") {
                fetch('/update', {
                    method: 'POST',
                    headers: {'Content-Type': 'application/json'},
                    body: JSON.stringify({ action: 'focus_done' })
                })
                .then(res => res.json())
                .then(data => {
                    pointsDisplay.textContent = data.points;
                    moodDisplay.textContent = data.mood;
                    petImg.src = `/static/assets/${data.mood}.png`;
                    streakDisplay.textContent = data.streak;
                });
                alert("🎯 Focus session complete! Time for a 5-min break.");
                timeLeft = 5 * 60;
                mode = "break";
                updateDisplay();
            } else if (mode === "break") {
                alert("☕ Break over! Ready to focus again?");
                timeLeft = 25 * 60;
                mode = "focus";
                updateDisplay();
            }
        }
    }, 1000);
}

startBtn.addEventListener("click", () => { mode="focus"; startTimer(); });
breakBtn.addEventListener("click", () => { mode="break"; timeLeft=5*60; startTimer(); });
resetBtn.addEventListener("click", () => {
    clearInterval(timer); timeLeft=25*60; mode="focus"; updateDisplay();
    fetch('/update', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action:'reset'})})
    .then(res=>res.json()).then(data=>{
        pointsDisplay.textContent=data.points;
        moodDisplay.textContent=data.mood;
        streakDisplay.textContent=data.streak;
        petImg.src=`/static/assets/${data.mood}.png`;
    });
});
feedBtn.addEventListener("click", () => {
    fetch('/update', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({action:'feed'})})
    .then(res=>res.json()).then(data=>{
        pointsDisplay.textContent=data.points;
        moodDisplay.textContent=data.mood;
        streakDisplay.textContent=data.streak;
        petImg.src=`/static/assets/${data.mood}.png`;
    });
});

updateDisplay();
