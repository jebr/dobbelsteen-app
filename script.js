// DOM Elementen
const scene = document.querySelector('.scene');
const cube = document.getElementById('cube');
const faces = document.querySelectorAll('.cube__face');
const mainTitle = document.getElementById('main-title');
const settingsModal = document.getElementById('settings-modal');
const speedValDisplay = document.getElementById('speed-val');

const inputs = {
    title: document.getElementById('input-title'),
    bg: document.getElementById('input-bg'),
    color: document.getElementById('input-color'),
    rainbow: document.getElementById('input-rainbow'),
    speed: document.getElementById('input-speed'),
    faces: document.querySelectorAll('.face-input')
};

const hardcodedDefaults = {
    title: "Magische Dobbelsteen",
    faces: ["1", "2", "3", "4", "5", "6"],
    color: "#223522",
    rainbow: true,
    speed: 3,
    background: ""
};

let settings = { ...hardcodedDefaults };
let currentRotation = { x: -35, y: 45 };

const faceRotations = {
    1: { x: 0, y: 0 },      
    2: { x: 0, y: 180 },    
    3: { x: 0, y: -90 },    
    4: { x: 0, y: 90 },     
    5: { x: -90, y: 0 },    
    6: { x: 90, y: 0 }      
};

// --- DE UITGEBREIDE ANIMATIE LIJST (NU 7 STUKS) ---
const animationProfiles = [
    {
        name: "De Klassieker",
        timing: "cubic-bezier(0.2, 0.8, 0.2, 1)",
        type: "normal", 
        speedMod: 1.0
    },
    {
        name: "De Stuiterbal",
        timing: "cubic-bezier(0.175, 0.885, 0.32, 1.275)",
        type: "normal",
        speedMod: 0.9
    },
    {
        name: "De Opwindauto",
        timing: "cubic-bezier(0.6, -0.28, 0.735, 0.045)",
        type: "normal",
        speedMod: 0.8
    },
    {
        name: "De Close-up",
        timing: "cubic-bezier(0.45, 0, 0.55, 1)",
        type: "zoom", // Triggert zoom-in
        speedMod: 1.2
    },
    // --- NIEUWE ANIMATIES ---
    {
        name: "De Remspoor",
        timing: "cubic-bezier(0.05, 1, 0.1, 1)", // Knalt weg, remt heel langzaam
        type: "normal",
        speedMod: 1.5 // Mag iets trager duren voor dramatisch effect
    },
    {
        name: "De Hapering",
        timing: "cubic-bezier(0.87, 0, 0.13, 1)", // Snel-Stop-Snel (S-curve)
        type: "normal",
        speedMod: 1.1
    },
    {
        name: "De Draaikolk",
        timing: "cubic-bezier(0.6, 0.04, 0.98, 0.335)", // Draait in begin langzaam, eindigt snel
        type: "shrink", // Triggert zoom-out
        speedMod: 1.0
    }
];

// 1. Initialisatie
async function init() {
    let configFromFile = {};
    try {
        const response = await fetch('config.json');
        if (response.ok) configFromFile = await response.json();
    } catch (e) {}

    let configFromStorage = {};
    const stored = localStorage.getItem('diceAppConfig');
    if (stored) {
        try { configFromStorage = JSON.parse(stored); } catch (e) {}
    }

    settings = { ...hardcodedDefaults, ...configFromFile, ...configFromStorage };
    applySettings();
}

// 2. Settings Toepassen
function applySettings() {
    mainTitle.textContent = settings.title;
    
    if (settings.background && settings.background.trim() !== "") {
        document.body.style.backgroundImage = `url('${settings.background}')`;
    } else {
        document.body.style.backgroundImage = 'none';
        document.body.style.backgroundColor = '#1a1a1a';
    }

    if (settings.rainbow) {
        cube.classList.add('rainbow');
        faces.forEach(f => f.style.backgroundColor = '');
    } else {
        cube.classList.remove('rainbow');
        document.documentElement.style.setProperty('--cube-color', settings.color);
        faces.forEach(f => f.style.backgroundColor = settings.color);
    }

    const speed = settings.speed || 3;
    document.documentElement.style.setProperty('--transition-speed', `${speed}s`);

    faces.forEach((face, index) => {
        if (settings.faces[index]) {
            face.textContent = settings.faces[index];
        }
    });
}

// 3. Settings Menu
function openSettings() {
    inputs.title.value = settings.title;
    inputs.bg.value = settings.background;
    inputs.color.value = settings.color;
    inputs.rainbow.checked = settings.rainbow;
    inputs.speed.value = settings.speed || 3;
    speedValDisplay.textContent = inputs.speed.value;
    inputs.faces.forEach((inp, i) => {
        inp.value = settings.faces[i] || (i + 1).toString();
    });
    settingsModal.classList.remove('hidden');
}

inputs.speed.addEventListener('input', (e) => speedValDisplay.textContent = e.target.value);

function saveSettings() {
    settings.title = inputs.title.value;
    settings.background = inputs.bg.value;
    settings.color = inputs.color.value;
    settings.rainbow = inputs.rainbow.checked;
    settings.speed = parseFloat(inputs.speed.value);
    
    const newFaces = [];
    inputs.faces.forEach(inp => newFaces.push(inp.value));
    settings.faces = newFaces;

    localStorage.setItem('diceAppConfig', JSON.stringify(settings));
    applySettings();
    settingsModal.classList.add('hidden');
}

function resetSettings() {
    if(confirm("Weet je zeker dat je alle instellingen wilt wissen?")) {
        localStorage.removeItem('diceAppConfig');
        location.reload();
    }
}

// 4. Dobbelsteen Rollen
function rollDice() {
    // Reset eventuele effecten van vorige worp
    scene.classList.remove('zoom-effect', 'shrink-effect');

    // A. Kies willekeurige animatie
    const randomProfile = animationProfiles[Math.floor(Math.random() * animationProfiles.length)];
    console.log(`Gekozen animatie: ${randomProfile.name}`);

    // B. Pas timing en duur aan
    cube.style.transitionTimingFunction = randomProfile.timing;
    
    const baseSpeed = settings.speed || 3;
    const finalSpeed = baseSpeed * randomProfile.speedMod;
    cube.style.transitionDuration = `${finalSpeed}s`;

    // C. Visuele effecten (Zoom in / Zoom uit)
    if (randomProfile.type === 'zoom') {
        scene.classList.add('zoom-effect');
        setTimeout(() => scene.classList.remove('zoom-effect'), finalSpeed * 700);
    } 
    else if (randomProfile.type === 'shrink') {
        scene.classList.add('shrink-effect'); // Dobbelsteen wordt klein
        setTimeout(() => scene.classList.remove('shrink-effect'), finalSpeed * 800);
    }

    // D. Rotatie berekening
    const resultFace = Math.floor(Math.random() * 6) + 1;
    const target = faceRotations[resultFace];

    const spinsX = (Math.floor(Math.random() * 3) + 2) * 360;
    const spinsY = (Math.floor(Math.random() * 3) + 2) * 360;

    const currentModX = currentRotation.x % 360;
    const currentModY = currentRotation.y % 360;

    let diffX = target.x - currentModX;
    let diffY = target.y - currentModY;

    if (diffX < 0) diffX += 360;
    if (diffY < 0) diffY += 360;

    currentRotation.x += spinsX + diffX;
    currentRotation.y += spinsY + diffY;

    cube.style.transform = `translateZ(-100px) rotateX(${currentRotation.x}deg) rotateY(${currentRotation.y}deg)`;
}

// Event Listeners
document.getElementById('settings-btn').addEventListener('click', openSettings);
document.getElementById('close-btn').addEventListener('click', () => settingsModal.classList.add('hidden'));
document.getElementById('save-btn').addEventListener('click', saveSettings);
document.getElementById('reset-btn').addEventListener('click', resetSettings);

document.body.onkeyup = function(e) {
    if ((e.key === " " || e.code === "Space") && document.activeElement === document.body) {
        rollDice(); 
    }
}
// cube.addEventListener('click', rollDice);

// // --- NIEUW: Klikken/Tikken op het hele scherm ---
// document.addEventListener('click', (e) => {
//     // 1. Klikken we op (of in) de instellingen knop? -> NIET rollen
//     if (e.target.closest('#settings-btn')) return;

//     // 2. Klikken we in het instellingen menu? -> NIET rollen
//     if (e.target.closest('#settings-modal')) return;

//     // 3. Klikken we op een help-vraagteken? -> NIET rollen
//     if (e.target.closest('.help-btn') || e.target.closest('.help-tooltip')) return;

//     // Als we hier zijn, hebben we op de achtergrond, de titel of de kubus geklikt.
//     // Tijd om te rollen!
//     rollDice();
// });

// Klikken/Tikken op het hele scherm
document.addEventListener('click', (e) => {
    // Negeer klikken op instellingen/help knopjes
    if (e.target.closest('#settings-btn') || 
        e.target.closest('#settings-modal') || 
        e.target.closest('.help-btn') || 
        e.target.closest('.help-tooltip')) {
        return;
    }

    rollDice();
});

// Toetsenbord ondersteuning (Spatie) blijft hetzelfde
document.body.onkeyup = function(e) {
    if ((e.key === " " || e.code === "Space") && document.activeElement === document.body) {
        rollDice(); 
    }
}

// --- NIEUWE FUNCTIE: Tooltips beheren ---
function setupTooltips() {
    const helpBtns = document.querySelectorAll('.help-btn');
    const tooltips = document.querySelectorAll('.help-tooltip');

    // 1. Klik op vraagteken
    helpBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation(); // Zorg dat de klik niet doorgaat naar 'document'
            
            // Zoek de tooltip die bij DIT knopje hoort (het broertje in de HTML)
            const myTooltip = btn.nextElementSibling;
            
            // Sluit eerst alle ANDERE tooltips
            tooltips.forEach(t => {
                if (t !== myTooltip) t.classList.remove('show');
            });

            // Toggle deze
            myTooltip.classList.toggle('show');
        });
    });

    // 2. Klik op het kruisje IN de tooltip
    document.querySelectorAll('.close-tooltip').forEach(cross => {
        cross.addEventListener('click', (e) => {
            e.stopPropagation();
            // Sluit de parent (de tooltip div)
            cross.parentElement.classList.remove('show');
        });
    });

    // 3. Klik ergens anders op de pagina (buiten een tooltip)
    document.addEventListener('click', () => {
        tooltips.forEach(t => t.classList.remove('show'));
    });
    
    // Voorkom dat klikken IN de tooltip hem sluit (behalve op kruisje)
    tooltips.forEach(t => {
        t.addEventListener('click', (e) => e.stopPropagation());
    });
}

// Roep deze functie aan na het initialiseren
setupTooltips();

init();