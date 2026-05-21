import fs from 'fs';

const cssToAdd = `
/* PROTOCOLO 6: SENSOR HUD */
#missions-live-hud { display: flex; align-items: center; justify-content: space-between; background: rgba(9, 9, 11, 0.8); border: 1px solid rgba(99, 102, 241, 0.2); border-radius: 12px; padding: 12px; margin-bottom: 20px; backdrop-filter: blur(8px); transition: all 0.5s ease; position: relative; overflow: hidden; }
#missions-live-hud.hud-offline { opacity: 0.5; filter: grayscale(100%); }
.hud-cell { display: flex; flex-direction: column; gap: 4px; }
.hud-cell-label { font-size: 8px; text-transform: uppercase; font-weight: 900; letter-spacing: 0.1em; color: #a1a1aa; }
.hud-cell-value { font-family: 'Space Mono', monospace; font-size: 14px; font-weight: 900; color: #fff; transition: color 0.3s ease; }
.hud-stability-bar { width: 100%; height: 4px; background: rgba(255, 255, 255, 0.1); border-radius: 2px; overflow: hidden; margin-top: 2px; }
.hud-stability-fill { height: 100%; background: #4ade80; border-radius: 2px; transition: width 0.1s linear, background-color 0.1s linear; }
.hud-live-dot { width: 6px; height: 6px; background-color: #ef4444; border-radius: 50%; box-shadow: 0 0 8px #ef4444; }
.hud-live-dot.offline { background-color: #52525b; box-shadow: none; }
`;

fs.appendFileSync('style.css', cssToAdd);
console.log("CSS Added.");
