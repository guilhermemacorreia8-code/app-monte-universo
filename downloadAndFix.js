const https = require('https');
const fs = require('fs');

const url = "https://app-monte-universo.web.app/script.js";

const hudLogic = "\n// =============================================================\n" +
"// PROTOCOLO 6: LIVE SENSOR HUD LOGIC\n" +
"// =============================================================\n" +
"\n" +
"let hudInterval = null;\n" +
"let batteryManager = null;\n" +
"let lastAcc = 0;\n" +
"\n" +
"async function startLiveSensorHUD() {\n" +
"    const hud = document.getElementById('missions-live-hud');\n" +
"    const dot = document.getElementById('hud-live-dot');\n" +
"    if (!hud) return;\n" +
"    \n" +
"    hud.classList.remove('hud-offline');\n" +
"    if(dot) dot.classList.remove('offline');\n" +
"    \n" +
"    if (navigator.getBattery) {\n" +
"        try {\n" +
"            batteryManager = await navigator.getBattery();\n" +
"            updateBattery(batteryManager);\n" +
"            batteryManager.addEventListener('levelchange', () => updateBattery(batteryManager));\n" +
"        } catch(e) { }\n" +
"    } else {\n" +
"        const valObj = document.getElementById('hud-bat-val');\n" +
"        if (valObj) valObj.textContent = 'N/A';\n" +
"    }\n" +
"    \n" +
"    if ('AmbientLightSensor' in window) {\n" +
"        try {\n" +
"            const sensor = new AmbientLightSensor();\n" +
"            sensor.onreading = () => {\n" +
"                const lux = document.getElementById('hud-lux-val');\n" +
"                if(lux) lux.textContent = Math.round(sensor.illuminance) + ' lx';\n" +
"            };\n" +
"            sensor.onerror = () => {\n" +
"                const lux = document.getElementById('hud-lux-val');\n" +
"                if(lux) lux.textContent = 'N/A';\n" +
"            };\n" +
"            sensor.start();\n" +
"        } catch (err) { }\n" +
"    } else {\n" +
"        const lux = document.getElementById('hud-lux-val');\n" +
"        if(lux) lux.textContent = 'N/A';\n" +
"    }\n" +
"\n" +
"    window.addEventListener('devicemotion', handleLiveMotion, true);\n" +
"\n" +
"    hudInterval = setInterval(() => {\n" +
"        if(dot) dot.style.opacity = dot.style.opacity == '0.5' ? '1' : '0.5';\n" +
"    }, 1000);\n" +
"}\n" +
"\n" +
"function stopLiveSensorHUD() {\n" +
"    const hud = document.getElementById('missions-live-hud');\n" +
"    const dot = document.getElementById('hud-live-dot');\n" +
"    if (hud) hud.classList.add('hud-offline');\n" +
"    if (dot) dot.classList.add('offline');\n" +
"    \n" +
"    window.removeEventListener('devicemotion', handleLiveMotion, true);\n" +
"    if(hudInterval) clearInterval(hudInterval);\n" +
"}\n" +
"\n" +
"function handleLiveMotion(e) {\n" +
"    if (!e.accelerationIncludingGravity) return;\n" +
"    const ax = e.accelerationIncludingGravity.x || 0;\n" +
"    const ay = e.accelerationIncludingGravity.y || 0;\n" +
"    const az = e.accelerationIncludingGravity.z || 9.81;\n" +
"    \n" +
"    const g = Math.sqrt(ax*ax + ay*ay + az*az) / 9.81;\n" +
"    const variance = Math.abs(g - 1.0);\n" +
"    \n" +
"    const valObj = document.getElementById('hud-acc-val');\n" +
"    const barObj = document.getElementById('hud-acc-bar');\n" +
"    if (valObj && barObj) {\n" +
"        const displayG = variance.toFixed(3);\n" +
"        valObj.textContent = displayG + ' G';\n" +
"        \n" +
"        let color = '#4ade80';\n" +
"        let w = 100 - (variance * 50); \n" +
"        if (w < 0) w = 0;\n" +
"        if (w > 100) w = 100;\n" +
"        \n" +
"        if (variance > 0.05) color = '#fbbf24';\n" +
"        if (variance > 0.2) color = '#f87171';\n" +
"        \n" +
"        valObj.style.color = color;\n" +
"        barObj.style.width = w + '%';\n" +
"        barObj.style.backgroundColor = color;\n" +
"    }\n" +
"}\n" +
"\n" +
"function updateBattery(bat) {\n" +
"    const valObj = document.getElementById('hud-bat-val');\n" +
"    if (!valObj) return;\n" +
"    const level = Math.round(bat.level * 100);\n" +
"    valObj.textContent = level + '%';\n" +
"    \n" +
"    valObj.classList.remove('text-green-500', 'text-amber-500', 'text-red-500', 'font-bold');\n" +
"    if (level <= 20) {\n" +
"        valObj.classList.add('text-red-500', 'font-bold');\n" +
"    } else if (level <= 50) {\n" +
"        valObj.classList.add('text-amber-500', 'font-bold');\n" +
"    } else {\n" +
"        valObj.classList.add('text-green-500', 'font-bold');\n" +
"    }\n" +
"}\n";

https.get(url, (res) => {
    let data = '';
    res.setEncoding('utf8');
    
    res.on('data', (chunk) => {
        data += chunk;
    });
    
    res.on('end', () => {
        const targetStr = "if (abaDestino === 'desafios' && typeof renderizarDesafios === 'function') renderizarDesafios();";
        const replaceStr = "if (abaDestino === 'desafios') {\n" +
"        if(typeof renderizarDesafios === 'function') renderizarDesafios();\n" +
"        if(typeof startLiveSensorHUD === 'function') startLiveSensorHUD();\n" +
"    } else {\n" +
"        if(typeof stopLiveSensorHUD === 'function') stopLiveSensorHUD();\n" +
"    }";

        if (data.includes(targetStr)) {
            data = data.replace(targetStr, replaceStr);
            data += "\n" + hudLogic;
            fs.writeFileSync('script.js', data, 'utf8');
            console.log("Success! script.js has been restored and patched.");
        } else {
            console.log("Error: Target string not found in the downloaded script.js");
        }
    });

}).on("error", (err) => {
    console.log("Error: " + err.message);
});
