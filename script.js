"use strict";

// WEBSITE URL

const WEBSITE_URL =
    "https://kalapatirahul.github.io/compiler/";

// ELEMENTS

const launchBtn = document.getElementById("launchBtn");
const websiteLink = document.getElementById("websiteLink");
const canvas = document.getElementById("particleCanvas");
const ctx = canvas.getContext("2d");

// CONFIGURATION

const PARTICLE_COUNT = 350;
const ANIMATION_DURATION = 2500;
const REVEAL_DELAY = 400;

const colours = [
    "#ff1744",
    "#2979ff",
    "#ff9100",
    "#00c853",
    "#d500f9",
    "#ffd600",
    "#ff4081",
    "#00b8d4"
];

let particles = [];
let launched = false;

let width = window.innerWidth;
let height = window.innerHeight;

let animationStart = null;
let lastFrame = null;

const reducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
);

// WEBSITE CONFIGURATION

const destination = new URL(WEBSITE_URL);

if (!["https:", "http:"].includes(destination.protocol)) {
    throw new Error("Invalid website URL.");
}

websiteLink.href = destination.href;
websiteLink.textContent = WEBSITE_URL;

// RESIZE CANVAS

function resizeCanvas() {

    width = window.innerWidth;
    height = window.innerHeight;

    const ratio = Math.min(
        window.devicePixelRatio || 1,
        2
    );

    canvas.width = width * ratio;
    canvas.height = height * ratio;

    if (ctx) {
        ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }

}

resizeCanvas();

window.addEventListener("resize", resizeCanvas);

// CONFETTI PARTICLE

class Particle {

    constructor(x, y, direction) {

        this.x = x;
        this.y = y;

        const angle =
            direction + (Math.random() - 0.5) * 1.7;

        const speed = Math.random() * 40 + 15;

        this.velocityX = Math.cos(angle) * speed;
        this.velocityY = Math.sin(angle) * speed;

        this.width = Math.random() * 9 + 4;
        this.height = Math.random() * 15 + 5;

        this.colour =
            colours[Math.floor(Math.random() * colours.length)];

        this.rotation = Math.random() * Math.PI * 2;

        this.rotationSpeed =
            (Math.random() - 0.5) * 0.4;

        this.gravity = 0.45;
        this.friction = 0.975;

        this.alpha = 1;

        this.decay = Math.random() * 0.005 + 0.004;

        this.shape = Math.random() > 0.25
            ? "rectangle"
            : "circle";

    }

    update(delta) {

        this.velocityX *= Math.pow(this.friction, delta);

        this.velocityY *= Math.pow(this.friction, delta);

        this.velocityY += this.gravity * delta;

        this.x += this.velocityX * delta;

        this.y += this.velocityY * delta;

        this.rotation += this.rotationSpeed * delta;

        this.alpha -= this.decay * delta;

    }

    draw() {

        if (this.alpha <= 0) return;

        ctx.save();

        ctx.translate(this.x, this.y);

        ctx.rotate(this.rotation);

        ctx.globalAlpha = Math.max(0, this.alpha);

        ctx.fillStyle = this.colour;

        if (this.shape === "rectangle") {

            ctx.fillRect(
                -this.width / 2,
                -this.height / 2,
                this.width,
                this.height
            );

        } else {

            ctx.beginPath();

            ctx.arc(
                0,
                0,
                this.width / 2,
                0,
                Math.PI * 2
            );

            ctx.fill();

        }

        ctx.restore();

    }

}

// CREATE PARTY BLAST

function createBlast(x, y, direction, count) {

    for (let i = 0; i < count; i++) {

        particles.push(
            new Particle(x, y, direction)
        );

    }

}

// ANIMATE CONFETTI

function animate(timestamp) {

    if (animationStart === null) {

        animationStart = timestamp;

        lastFrame = timestamp;

    }

    const delta = Math.min(
        (timestamp - lastFrame) / 16.67,
        2
    );

    lastFrame = timestamp;

    const elapsed = timestamp - animationStart;

    ctx.clearRect(0, 0, width, height);

    particles = particles.filter(
        particle => particle.alpha > 0
    );

    particles.forEach(particle => {

        particle.update(delta);

        particle.draw();

    });

    if (
        elapsed < ANIMATION_DURATION &&
        particles.length > 0
    ) {

        requestAnimationFrame(animate);

    } else {

        particles = [];

        ctx.clearRect(0, 0, width, height);

    }

}

// REVEAL WEBSITE

function revealWebsite() {

    websiteLink.hidden = false;

    websiteLink.classList.add("visible");

    websiteLink.focus({
        preventScroll: true
    });

}

// LAUNCH WEBSITE

function launchWebsite() {

    if (launched) return;

    launched = true;

    launchBtn.disabled = true;

    launchBtn.hidden = true;

    if (reducedMotion.matches || !ctx) {

        revealWebsite();

        return;

    }

    // LEFT PARTY POPPER

    createBlast(
        width * 0.15,
        height * 0.85,
        -Math.PI / 3,
        PARTICLE_COUNT / 2
    );

    // RIGHT PARTY POPPER

    createBlast(
        width * 0.85,
        height * 0.85,
        -Math.PI * 2 / 3,
        PARTICLE_COUNT / 2
    );

    // CENTRE BLAST

    createBlast(
        width / 2,
        height / 2,
        -Math.PI / 2,
        100
    );

    requestAnimationFrame(animate);

    setTimeout(
        revealWebsite,
        REVEAL_DELAY
    );

}

launchBtn.addEventListener("click", launchWebsite);