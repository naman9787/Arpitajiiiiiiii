const canvas = document.getElementById('fireworksCanvas');
const ctx = canvas.getContext('2d');
let fireworks = [];
let animId = null;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

class NeonParticle {
    constructor(x, y, color, angle, speed) {
        this.x = x;
        this.y = y;
        this.color = color;
        this.angle = angle;
        this.speed = speed;
        this.size = Math.random() * 2.5 + 1.6;
        this.alpha = 1;
        this.gravity = 0.04;
        this.decay = Math.random() * 0.02 + 0.014;
        this.trail = [];
    }

    update() {
        // Save trail point
        if (this.alpha > 0.5) {
            this.trail.push({ x: this.x, y: this.y, alpha: this.alpha * 0.4 });
            if (this.trail.length > 4) this.trail.shift();
        }
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed + this.gravity;
        this.speed *= 0.96;
        this.alpha -= this.decay;
    }

    draw() {
        if (this.alpha <= 0) return;

        // Draw trail
        for (let i = 0; i < this.trail.length; i++) {
            const t = this.trail[i];
            const trailAlpha = (t.alpha * (i / this.trail.length)) * 0.5;
            if (trailAlpha <= 0) continue;
            ctx.globalAlpha = trailAlpha;
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(t.x, t.y, this.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
        }

        // Outer neon bloom
        ctx.globalAlpha = Math.max(0, this.alpha) * 0.3;
        ctx.fillStyle = this.color;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size * 2.5, 0, Math.PI * 2);
        ctx.fill();

        // Bright core
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

class Firework {
    constructor(x, y, particleCount = 30) {
        this.x = x;
        this.y = y;
        this.particles = [];
        this.colors = ["#ff007f", "#00f3ff", "#bf00ff", "#ffe600", "#00ff88", "#ff3366", "#ffffff"];

        for (let i = 0; i < particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5.5 + 2;
            const color = this.colors[Math.floor(Math.random() * this.colors.length)];
            this.particles.push(new NeonParticle(this.x, this.y, color, angle, speed));
        }
    }

    update() {
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            p.update();
            if (p.alpha <= 0) {
                this.particles.splice(i, 1);
            }
        }
    }

    draw() {
        this.particles.forEach(p => p.draw());
    }
}

function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalCompositeOperation = 'lighter';

    for (let i = fireworks.length - 1; i >= 0; i--) {
        const firework = fireworks[i];
        firework.update();
        firework.draw();
        if (firework.particles.length === 0) {
            fireworks.splice(i, 1);
        }
    }

    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;

    if (fireworks.length > 0) {
        animId = requestAnimationFrame(animate);
    } else {
        animId = null;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
}

document.addEventListener('click', (e) => {
    if (e.target.tagName === 'BUTTON' || e.target.id === 'replay' || e.target.closest('.wish-card') || e.target.closest('.startSign')) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    fireworks.push(new Firework(x, y, 30));

    if (!animId) {
        animId = requestAnimationFrame(animate);
    }
});