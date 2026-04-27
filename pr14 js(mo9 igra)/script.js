"use strict"

const cvs = document.querySelector('#canvas');
const ctx = cvs.getContext('2d');

let score = 0;
let highScore = localStorage.getItem('highScore') || 0; 
let objects = [];
let gameLevel = 1;

class Balloon {
    constructor() {
        this.type = 'balloon';
        this.radius = 60;
        this.x = Math.random() * (cvs.width - this.radius * 2) + this.radius;
        this.y = -this.radius; 
        this.speed = gameLevel === 1 ? 4 : (gameLevel === 2 ? 7 : 9); 
        this.isPopped = false;
        this.color = "red"; 
    }
    update() { this.y += this.speed; }
    draw() {
        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.closePath();
    }
}

class Mine {
    constructor() {
        this.type = 'mine';
        this.radius = 40;
        this.x = Math.random() * (cvs.width - this.radius * 2) + this.radius;
        this.y = -this.radius;
        this.speed = gameLevel === 1 ? 4 : (gameLevel === 2 ? 7 : 9);
        this.isPopped = false;
        this.color = "black";
    }
    update() { this.y += this.speed; }
    draw() {
        ctx.beginPath();
        ctx.fillStyle = this.color;
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.closePath();
    }
}

function resize() {
    cvs.width = window.innerWidth;
    cvs.height = window.innerHeight;
}

function gameOver(message) {
    if (score > highScore) {
        localStorage.setItem('highScore', score);
        alert(`${message}\nРекорд: ${score}`);
    } else {
        alert(`${message}\nВаш счет: ${score}\nРекорд: ${highScore}`);
    }
    location.reload();
}

window.addEventListener('resize', resize);
resize();

cvs.addEventListener('mousedown', (e) => {
    let hitSomething = false;
    
    objects.forEach(obj => {
        const dist = Math.hypot(e.clientX - obj.x, e.clientY - obj.y);
        if (dist <= obj.radius) {
            hitSomething = true;
            if (obj.type === 'mine') {
                gameOver("Вы нажали на мину");
            } else {
                obj.isPopped = true;
                score++;
            }
        }
    });

    if (!hitSomething) {
        gameOver("Вы промахнулись");
    }
});

function game() {
    ctx.clearRect(0, 0, cvs.width, cvs.height);

    if (score >= 25 && gameLevel === 1) {
        gameLevel = 2;
        objects.forEach(obj => obj.speed = 7);
    }
    if (score >= 40 && gameLevel === 2) {
        gameLevel = 3;
        objects.forEach(obj => obj.speed = 9);
    }

    if (gameLevel === 3) {
        ctx.beginPath();
        ctx.strokeStyle = "red"; 
        ctx.lineWidth = 4;
        ctx.setLineDash([]);
        ctx.moveTo(0, cvs.height / 2);
        ctx.lineTo(cvs.width, cvs.height / 2);
        ctx.stroke();
        ctx.closePath();
    }

    for (let i = 0; i < objects.length; i++) {
        let obj = objects[i];
        obj.update();
        obj.draw();

        if (gameLevel === 3 && obj.type === 'balloon' && obj.y > cvs.height / 2) {
            gameOver("Шар улетел");
            return;
        }

        if (obj.y - obj.radius > cvs.height) {
            if (obj.type === 'balloon') {
                gameOver("Шар улетел");
                return;
            } else {
                objects.splice(i, 1);
                i--;
                continue;
            }
        }

        if (obj.isPopped) {
            objects.splice(i, 1);
            i--;
        }
    }

    ctx.fillStyle = "#000000";
    ctx.font = "30px Verdana";
    ctx.fillText("Счет: " + score, 30, 50);
    ctx.font = "20px Verdana";
    ctx.fillText("Рекорд: " + highScore, 30, 85);
    
    ctx.fillStyle = gameLevel === 3 ? "red" : (gameLevel === 2 ? "blue" : "black");
    ctx.fillText("Уровень: " + gameLevel, 30, 120);

    requestAnimationFrame(game);
}

setInterval(() => {
    if (objects.length < 6) {
        let chance = gameLevel === 3 ? 0.4 : 0.3;
        if (Math.random() < chance) {
            objects.push(new Mine());
        } else {
            objects.push(new Balloon());
        }
    }
}, 1200);

game();
