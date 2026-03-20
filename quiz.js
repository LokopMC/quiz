const vocabulary = [
    { word: "Neblig", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRaeNgXmFFQZgPigrTbAMYKN_1EejC6cqfeyQ&s" },
    { word: "Windig", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ7sh04z7LO0XZRGjZQGFZM3iQ2HkVr_qYxww&s" },
    { word: "Regnet", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSChYIEipSiP9U75zB1yxS_0DbiKMPFY-c0nw&s" },
    { word: "Schneit", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTv7pDsX-pCV9fi3c7OroO1--T6MFpqBJ48xw&s" },
    { word: "Unbeständig", image: "https://t3.ftcdn.net/jpg/06/11/25/10/360_F_611251010_hbsuw95LTIYwH7ADehsNcATzgvSvwatD.jpg" },
    { word: "Sonnig", image: "https://media.istockphoto.com/id/491701259/de/foto/blauer-himmel-mit-sonne.jpg?s=612x612&w=0&k=20&c=kjdO6TZl6_v1D68hXLBKlCjnFT5Z8_tV3qQP33MIfiU=" },
    { word: "Wolkenlos", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSppzevj4STlzZzAowhImMtH53CAlWtpyhhdA&s" },
    { word: "Bedeckt", image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcS7-KtTaeW-TcCwAYSKit2YsqUyiYG7tE_oGg&s" }
];

let playerName = "";
let questions = [];
let currentIndex = 0;
let userAnswers = new Array(8).fill(null); 
let timeElapsed = 0;
let timerInterval;

const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, type, dur) {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
}

function playNavSound() { playTone(440, 'sine', 0.05); } 
function playCorrectSound() { playTone(660, 'sine', 0.1); setTimeout(() => playTone(880, 'sine', 0.1), 100); }
function playWrongSound() { playTone(220, 'sawtooth', 0.2); }
function playWinSound() { 
    [523, 659, 783, 1046].forEach((f, i) => setTimeout(() => playTone(f, 'sine', 0.2), i * 150));
}

function speak(word) {
    const ut = new SpeechSynthesisUtterance(word);
    ut.lang = 'de-DE';
    window.speechSynthesis.speak(ut);
}

function startGame() {
    const name = document.getElementById('player-name').value.trim();
    if (!name) return alert("Inserisci il tuo nome!");
    
    playerName = name;
    // Mescola le domande in ordine casuale
    questions = [...vocabulary].sort(() => Math.random() - 0.5); 
    currentIndex = 0;
    userAnswers.fill(null);
    timeElapsed = 0;
    
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('quiz-screen').classList.add('active');
    
    startTimer();
    loadQuestion();
}

function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timeElapsed++;
        document.getElementById('timer-display').innerText = `Zeit: ${timeElapsed}s`;
    }, 1000);
}

function loadQuestion() {
    const q = questions[currentIndex];
    document.getElementById('progress-display').innerText = `Frage: ${currentIndex + 1} / 8`;
    document.getElementById('question-image').src = q.image;
    
    // Se l'utente non ha ancora risposto, genera opzioni casuali
    const others = vocabulary.map(v => v.word).filter(w => w !== q.word);
    const shuffledOthers = others.sort(() => Math.random() - 0.5).slice(0, 2);
    // Mescola la risposta corretta con le due sbagliate
    let options = [q.word, ...shuffledOthers].sort(() => Math.random() - 0.5);
    
    const container = document.getElementById('options-container');
    container.innerHTML = '';
    
    options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        
        if (userAnswers[currentIndex] !== null) {
            btn.disabled = true;
            if (opt === q.word) btn.classList.add('correct');
        }
        
        btn.onclick = () => checkAnswer(opt, q.word, btn);
        container.appendChild(btn);
    });

    document.getElementById('prev-btn').disabled = currentIndex === 0;
    document.getElementById('next-btn').innerText = (currentIndex === 7) ? "Fertig (Fine)" : "Weiter (Avanti)";
}

function checkAnswer(selected, correct, btn) {
    if (userAnswers[currentIndex] !== null) return;

    if (selected === correct) {
        userAnswers[currentIndex] = true;
        btn.classList.add('correct');
        playCorrectSound();
    } else {
        userAnswers[currentIndex] = false;
        btn.classList.add('wrong');
        playWrongSound();
        Array.from(document.querySelectorAll('.option-btn')).forEach(b => {
            if (b.innerText === correct) b.classList.add('correct');
        });
    }
    
    speak(correct);
    updateScore();
    
    setTimeout(() => {
        if (currentIndex < 7) nextQuestion();
        else endGame();
    }, 1500);
}

function updateScore() {
    const score = userAnswers.filter(a => a === true).length;
    document.getElementById('score-display').innerText = `Punkte: ${score}`;
}

function nextQuestion() {
    if (currentIndex < 7) {
        currentIndex++;
        playNavSound();
        loadQuestion();
    } else {
        endGame();
    }
}

function prevQuestion() {
    if (currentIndex > 0) {
        currentIndex--;
        playNavSound();
        loadQuestion();
    }
}

function endGame() {
    clearInterval(timerInterval);
    const score = userAnswers.filter(a => a === true).length;
    const grade = ((score / 8) * 10).toFixed(1);
    
    document.getElementById('final-name').innerText = playerName;
    document.getElementById('final-score').innerText = score;
    document.getElementById('final-grade').innerText = grade;
    document.getElementById('final-time').innerText = timeElapsed;
    
    const vic = document.getElementById('victory-msg');
    if (score === 8) {
        vic.style.display = "block";
        playWinSound();
    } else {
        vic.style.display = "none";
    }
    
    saveToLeaderboard(playerName, score, timeElapsed);
    
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('end-screen').classList.add('active');
}

function saveToLeaderboard(name, points, time) {
    let lb = JSON.parse(localStorage.getItem('wetterLB')) || [];
    lb.push({ name, points, time });
    lb.sort((a, b) => b.points - a.points || a.time - b.time);
    localStorage.setItem('wetterLB', JSON.stringify(lb.slice(0, 10)));
}

function showLeaderboard() {
    const body = document.getElementById('leaderboard-body');
    body.innerHTML = '';
    let lb = JSON.parse(localStorage.getItem('wetterLB')) || [];
    lb.forEach((e, i) => {
        body.innerHTML += `<tr><td>${i+1}</td><td>${e.name}</td><td>${e.points}/8</td><td>${e.time}s</td></tr>`;
    });
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.getElementById('leaderboard-screen').classList.add('active');
}

function resetGame() {
    window.location.reload(); 
}