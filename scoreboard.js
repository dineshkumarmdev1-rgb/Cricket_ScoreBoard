let gameState = {
    runs: 0,
    wickets: 0,
    balls: 0,
    extras: 0,
    currentOver: [],
    batsman: { name: 'V Kohli', runs: 0, balls: 0, fours: 0, sixes: 0 },
    bowler: { name: 'P Cummins', overs: 0, maidens: 0, runs: 0, wickets: 0, ballsInOver: 0 },
    partnership: { runs: 0, balls: 0 }
};

const players = {
    batsmen: ['V Kohli', 'R Sharma', 'KL Rahul', 'H Pandya', 'R Pant'],
    bowlers: ['P Cummins', 'M Starc', 'J Hazlewood', 'A Zampa', 'G Maxwell']
};

function updateDisplay() {
    document.getElementById('team-score').textContent = `${gameState.runs}/${gameState.wickets}`;
    document.getElementById('team-overs').textContent = `(${Math.floor(gameState.balls / 6)}.${gameState.balls % 6} overs)`;
    
    document.getElementById('batsman-name').textContent = gameState.batsman.name;
    document.getElementById('batsman-stats').textContent = 
        `${gameState.batsman.runs}* (${gameState.batsman.balls}b, ${gameState.batsman.fours}x4, ${gameState.batsman.sixes}x6)`;
    
    document.getElementById('bowler-name').textContent = gameState.bowler.name;
    document.getElementById('bowler-overs').textContent = `${gameState.bowler.overs}.${gameState.bowler.ballsInOver}`;
    document.getElementById('bowler-maidens').textContent = gameState.bowler.maidens;
    document.getElementById('bowler-runs').textContent = gameState.bowler.runs;
    document.getElementById('bowler-wickets').textContent = gameState.bowler.wickets;
    
    document.getElementById('partnership-runs').textContent = gameState.partnership.runs;
    document.getElementById('partnership-balls').textContent = `(${gameState.partnership.balls} balls)`;
    
    const overRuns = gameState.currentOver.reduce((sum, ball) => sum + (ball.runs || 0), 0);
    document.getElementById('over-runs').textContent = `${overRuns} runs`;
    
    document.getElementById('extras').textContent = gameState.extras;
    document.getElementById('run-rate').textContent = gameState.balls > 0 ? ((gameState.runs / gameState.balls) * 6).toFixed(2) : '0.00';
    document.getElementById('projected').textContent = gameState.balls > 0 ? Math.round((gameState.runs / gameState.balls) * 120) : 0;
    
    updateBallsDisplay();
}

function updateBallsDisplay() {
    const container = document.getElementById('balls-container');
    container.innerHTML = '';
    
    gameState.currentOver.forEach(ball => {
        const ballElement = document.createElement('div');
        ballElement.className = `ball ball-${ball.display.toLowerCase()}`;
        ballElement.textContent = ball.display;
        container.appendChild(ballElement);
        
        animateBall(ballElement);
    });
}

function animateBall(element) {
    let scale = 0;
    let growing = true;
    let frames = 0;
    const maxFrames = 20;
    
    function animate() {
        if (growing) {
            scale += 0.05;
            if (scale >= 1.1) growing = false;
        } else {
            scale -= 0.05;
        }
        
        element.style.transform = `scale(${scale})`;
        frames++;
        
        if (frames < maxFrames) {
            requestAnimationFrame(animate);
        } else {
            element.style.transform = 'scale(1)';
        }
    }
    requestAnimationFrame(animate);
}

function addRuns(runs) {
    gameState.runs += runs;
    gameState.balls++;
    gameState.batsman.runs += runs;
    gameState.batsman.balls++;
    gameState.bowler.runs += runs;
    gameState.bowler.ballsInOver++;
    gameState.partnership.runs += runs;
    gameState.partnership.balls++;
    
    if (runs === 4) gameState.batsman.fours++;
    if (runs === 6) gameState.batsman.sixes++;
    
    gameState.currentOver.push({
        runs: runs,
        display: runs === 0 ? '•' : runs.toString()
    });
    
    if (gameState.balls % 6 === 0) {
        gameState.currentOver = [];
        gameState.bowler.overs++;
        gameState.bowler.ballsInOver = 0;
        gameState.bowler.name = players.bowlers[Math.floor(Math.random() * players.bowlers.length)];
    }
    
    updateDisplay();
    
    if (runs === 6) {
        showAnimation('SIX!', '#9b59b6');
    } else if (runs === 4) {
        showAnimation('FOUR!', '#e74c3c');
    }
}

function addWicket() {
    gameState.wickets++;
    gameState.balls++;
    gameState.bowler.wickets++;
    gameState.bowler.ballsInOver++;
    
    gameState.currentOver.push({
        runs: 0,
        display: 'W'
    });
    
    gameState.batsman.name = players.batsmen[Math.floor(Math.random() * players.batsmen.length)];
    gameState.batsman.runs = 0;
    gameState.batsman.balls = 0;
    gameState.batsman.fours = 0;
    gameState.batsman.sixes = 0;
    gameState.partnership.runs = 0;
    gameState.partnership.balls = 0;
    
    if (gameState.balls % 6 === 0) {
        gameState.currentOver = [];
        gameState.bowler.overs++;
        gameState.bowler.ballsInOver = 0;
        gameState.bowler.name = players.bowlers[Math.floor(Math.random() * players.bowlers.length)];
    }
    
    updateDisplay();
    showAnimation('WICKET!', '#e74c3c');
}

function addWide() {
    gameState.runs += 1;
    gameState.extras += 1;
    gameState.bowler.runs += 1;
    
    gameState.currentOver.push({
        runs: 1,
        display: 'WD'
    });
    
    updateDisplay();
}

function showAnimation(text, color) {
    const animation = document.createElement('div');
    animation.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 4em;
        font-weight: bold;
        color: ${color};
        z-index: 1000;
        pointer-events: none;
        opacity: 0;
        transform: translate(-50%, -50%) scale(0);
    `;
    animation.textContent = text;
    document.body.appendChild(animation);
    
    let progress = 0;
    const duration = 120;
    
    function animate() {
        progress++;
        const t = progress / duration;
        
        let scale, opacity;
        if (t < 0.5) {
            scale = t * 2.4;
            opacity = t * 2;
        } else {
            scale = 1.2 - (t - 0.5) * 0.4;
            opacity = 2 - t * 2;
        }
        
        animation.style.transform = `translate(-50%, -50%) scale(${scale})`;
        animation.style.opacity = opacity;
        
        if (progress < duration) {
            requestAnimationFrame(animate);
        } else {
            document.body.removeChild(animation);
        }
    }
    requestAnimationFrame(animate);
}

function createBallAnimation() {
    const field = document.querySelector('.scoreboard-container');
    const ball = document.createElement('div');
    ball.style.cssText = `
        position: absolute;
        width: 20px;
        height: 20px;
        background: radial-gradient(circle, #8B4513, #A0522D);
        border-radius: 50%;
        z-index: 100;
    `;
    
    const startX = window.innerWidth * 0.5;
    const startY = window.innerHeight * 0.8;
    const endX = window.innerWidth * (0.2 + Math.random() * 0.6);
    const endY = window.innerHeight * 0.1;
    
    ball.style.left = startX + 'px';
    ball.style.top = startY + 'px';
    
    field.appendChild(ball);
    
    let progress = 0;
    const duration = 120;
    
    function animate() {
        progress++;
        const t = progress / duration;
        const easeT = t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
        
        const currentX = startX + (endX - startX) * easeT;
        const currentY = startY + (endY - startY) * easeT;
        const scale = 1 + 0.5 * Math.sin(t * Math.PI);
        const opacity = 1 - t;
        
        ball.style.left = currentX + 'px';
        ball.style.top = currentY + 'px';
        ball.style.transform = `scale(${scale})`;
        ball.style.opacity = opacity;
        
        if (progress < duration) {
            requestAnimationFrame(animate);
        } else {
            field.removeChild(ball);
        }
    }
    requestAnimationFrame(animate);
}

// Initialize display when page loads
document.addEventListener('DOMContentLoaded', function() {
    updateDisplay();
});