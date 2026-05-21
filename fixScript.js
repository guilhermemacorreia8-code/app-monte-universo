const fs = require('fs');

const hudLogic = `
// =============================================================
// PROTOCOLO 6: LIVE SENSOR HUD LOGIC
// =============================================================

let hudInterval = null;
let batteryManager = null;
let lastAcc = 0;

async function startLiveSensorHUD() {
    const hud = document.getElementById('missions-live-hud');
    const dot = document.getElementById('hud-live-dot');
    if (!hud) return;
    
    hud.classList.remove('hud-offline');
    if(dot) dot.classList.remove('offline');
    
    // Battery
    if (navigator.getBattery) {
        try {
            batteryManager = await navigator.getBattery();
            updateBattery(batteryManager);
            batteryManager.addEventListener('levelchange', () => updateBattery(batteryManager));
        } catch(e) { }
    } else {
        const valObj = document.getElementById('hud-bat-val');
        if (valObj) valObj.textContent = 'N/A';
    }
    
    // Ambient Light
    if ('AmbientLightSensor' in window) {
        try {
            const sensor = new AmbientLightSensor();
            sensor.onreading = () => {
                const lux = document.getElementById('hud-lux-val');
                if(lux) lux.textContent = Math.round(sensor.illuminance) + ' lx';
            };
            sensor.onerror = () => {
                const lux = document.getElementById('hud-lux-val');
                if(lux) lux.textContent = 'N/A';
            };
            sensor.start();
        } catch (err) {
            const lux = document.getElementById('hud-lux-val');
            if(lux) lux.textContent = 'NO SENSOR';
        }
    } else {
        const lux = document.getElementById('hud-lux-val');
        if(lux) lux.textContent = 'N/A';
    }

    // Accelerometer
    window.addEventListener('devicemotion', handleLiveMotion, true);

    // Simulated glow active
    hudInterval = setInterval(() => {
        if(dot) dot.style.opacity = dot.style.opacity == '0.5' ? '1' : '0.5';
    }, 1000);
}

function stopLiveSensorHUD() {
    const hud = document.getElementById('missions-live-hud');
    const dot = document.getElementById('hud-live-dot');
    if (hud) hud.classList.add('hud-offline');
    if (dot) dot.classList.add('offline');
    
    window.removeEventListener('devicemotion', handleLiveMotion, true);
    if(hudInterval) clearInterval(hudInterval);
}

function handleLiveMotion(e) {
    if (!e.accelerationIncludingGravity) return;
    const ax = e.accelerationIncludingGravity.x || 0;
    const ay = e.accelerationIncludingGravity.y || 0;
    const az = e.accelerationIncludingGravity.z || 9.81;
    
    const g = Math.sqrt(ax*ax + ay*ay + az*az) / 9.81;
    const variance = Math.abs(g - 1.0);
    
    const valObj = document.getElementById('hud-acc-val');
    const barObj = document.getElementById('hud-acc-bar');
    if (valObj && barObj) {
        const displayG = variance.toFixed(3);
        valObj.textContent = displayG + ' G';
        
        let color = '#4ade80';
        let w = 100 - (variance * 50); 
        if (w < 0) w = 0;
        if (w > 100) w = 100;
        
        if (variance > 0.05) color = '#fbbf24';
        if (variance > 0.2) color = '#f87171';
        
        valObj.style.color = color;
        barObj.style.width = w + '%';
        barObj.style.backgroundColor = color;
    }
}

function updateBattery(bat) {
    const valObj = document.getElementById('hud-bat-val');
    if (!valObj) return;
    const level = Math.round(bat.level * 100);
    valObj.textContent = level + '%';
    
    valObj.classList.remove('text-green-500', 'text-amber-500', 'text-red-500', 'font-bold');
    if (level <= 20) {
        valObj.classList.add('text-red-500', 'font-bold');
    } else if (level <= 50) {
        valObj.classList.add('text-amber-500', 'font-bold');
    } else {
        valObj.classList.add('text-green-500', 'font-bold');
    }
}
\`;

let content = fs.readFileSync('script.js', 'utf8');

const targetStr = "    if (abaDestino === 'desafios' && typeof renderizarDesafios === 'function') renderizarDesafios();";
const replaceStr = \`    if (abaDestino === 'desafios') {
        if(typeof renderizarDesafios === 'function') renderizarDesafios();
        if(typeof startLiveSensorHUD === 'function') startLiveSensorHUD();
    } else {
        if(typeof stopLiveSensorHUD === 'function') stopLiveSensorHUD();
    }\`;

if (content.includes(targetStr)) {
    content = content.replace(targetStr, replaceStr);
    content += "\\n" + hudLogic;
    fs.writeFileSync('script.js', content);
    console.log("Success");
} else {
    console.log("Failed to find target string");
}
