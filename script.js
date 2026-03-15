const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const levelElement = document.getElementById('level');
const gameOverElement = document.getElementById('gameOver');

const roadWidth = 400;
const roadX = (canvas.width - roadWidth) / 2;
const playerWidth = 50;
const playerHeight = 80;
const obstacleWidth = 40;
const obstacleHeight = 60;

let player = {
    x: canvas.width / 2 - playerWidth / 2,
    y: canvas.height - playerHeight - 10,
    width: playerWidth,
    height: playerHeight,
    speed: 5
};

let obstacles = [];
let score = 0;
let level = 1;
let gameRunning = true;
let keys = {};

let obstacleSpeed = 3;
let spawnRate = 0.02;
let maxObstacles = 5;

function drawRoad() {
    ctx.fillStyle = '#666';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#333';
    ctx.fillRect(roadX, 0, roadWidth, canvas.height);
    // Road lines
    ctx.fillStyle = '#fff';
    for (let i = 0; i < canvas.height; i += 40) {
        ctx.fillRect(roadX + roadWidth / 2 - 2, i, 4, 20);
    }
}

function drawPlayer() {
    ctx.fillStyle = '#FFD700'; // Gold for cheese
    ctx.fillRect(player.x, player.y, player.width, player.height);
    // Add some details to make it look like cheese
    ctx.fillStyle = '#FFA500';
    ctx.fillRect(player.x + 5, player.y + 5, player.width - 10, 10);
    ctx.fillRect(player.x + 5, player.y + 20, player.width - 10, 10);
}

function drawObstacle(obstacle) {
    ctx.fillStyle = '#8B4513'; // Brown for people
    ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
    // Simple face
    ctx.fillStyle = '#000';
    ctx.fillRect(obstacle.x + 10, obstacle.y + 10, 5, 5);
    ctx.fillRect(obstacle.x + 25, obstacle.y + 10, 5, 5);
    ctx.fillRect(obstacle.x + 15, obstacle.y + 25, 10, 5);
}

function update() {
    if (!gameRunning) return;

    // Move player
    if (keys['ArrowLeft'] || keys['a'] || keys['A']) {
        player.x -= player.speed;
    }
    if (keys['ArrowRight'] || keys['d'] || keys['D']) {
        player.x += player.speed;
    }
    // Keep player on road
    player.x = Math.max(roadX, Math.min(roadX + roadWidth - playerWidth, player.x));

    // Move obstacles
    obstacles.forEach(obstacle => {
        obstacle.y += obstacleSpeed;
    });

    // Remove off-screen obstacles and increase score
    obstacles = obstacles.filter(obstacle => {
        if (obstacle.y > canvas.height) {
            score++;
            return false;
        }
        return true;
    });

    // Spawn new obstacles
    if (Math.random() < spawnRate && obstacles.length < maxObstacles) {
        let x = roadX + Math.random() * (roadWidth - obstacleWidth);
        obstacles.push({
            x: x,
            y: -obstacleHeight,
            width: obstacleWidth,
            height: obstacleHeight
        });
    }

    // Check collisions
    for (let obstacle of obstacles) {
        if (player.x < obstacle.x + obstacle.width &&
            player.x + player.width > obstacle.x &&
            player.y < obstacle.y + obstacle.height &&
            player.y + player.height > obstacle.y) {
            gameRunning = false;
            gameOverElement.style.display = 'block';
            break;
        }
    }

    // Level up
    if (score > 0 && score % 10 === 0 && level < Math.floor(score / 10) + 1) {
        level = Math.floor(score / 10) + 1;
        obstacleSpeed += 0.5;
        spawnRate += 0.005;
        maxObstacles = Math.min(10, maxObstacles + 1);
    }

    scoreElement.textContent = `Score: ${score}`;
    levelElement.textContent = `Level: ${level}`;
}

function draw() {
    drawRoad();
    drawPlayer();
    obstacles.forEach(drawObstacle);
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function restartGame() {
    player.x = canvas.width / 2 - playerWidth / 2;
    obstacles = [];
    score = 0;
    level = 1;
    obstacleSpeed = 3;
    spawnRate = 0.02;
    maxObstacles = 5;
    gameRunning = true;
    gameOverElement.style.display = 'none';
}

// Event listeners
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === 'r' || e.key === 'R') {
        restartGame();
    }
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

gameLoop();