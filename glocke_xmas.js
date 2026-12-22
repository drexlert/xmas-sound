// Wartet auf die JBL, haelt sie wach und laeutet die Glocke (Handy oder Enter).
const { spawn, execFile } = require('child_process');
const path = require('path');
const http = require('http');

const BOX = 'B8:F6:53:F0:E9:B9'; // JBL Flip Essential
const SOUND_FILE = path.join(__dirname, 'glocke.wav');
const PORT = 8080;
const RATE = 44100;
const FREQ = 20;      // Hz, sehr tief
const VOLUME = 0.01;  // 1 %, bei Bedarf erhoehen
const CHECK_MS = 5000;

// eine Sekunde leiser Sinuston, wird staendig wiederholt
const second = Buffer.alloc(RATE * 2);
for (let i = 0; i < RATE; i++) {
    second.writeInt16LE(Math.round(32767 * VOLUME * Math.sin(2 * Math.PI * FREQ * i / RATE)), i * 2);
}

let tone = null;     // laufender Wachhalte-Ton
let ready = false;   // Box verbunden und Ton laeuft
let ringing = false;
let status = '';

// jedes Ereignis mit Uhrzeit
function event(text) {
    console.log(new Date().toLocaleTimeString('de-DE') + '  ' + text);
}

// Status nur ausgeben, wenn er sich aendert
function log(text) {
    if (text === status) return;
    status = text;
    event(text);
}

const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

function bluetooth(...args) {
    return new Promise((done) => {
        execFile('bluetoothctl', args, { timeout: 20000 }, (err, stdout) => done(stdout || ''));
    });
}

const isConnected = async () => (await bluetooth('info', BOX)).includes('Connected: yes');

function startTone() {
    const player = spawn('aplay', ['-t', 'raw', '-f', 'S16_LE', '-r', String(RATE), '-c', '1', '--buffer-time=1000000'],
        { stdio: ['pipe', 'ignore', 'pipe'] });
    player.stderr.on('data', (data) => event('aplay: ' + String(data).trim()));
    event('Wachhalte-Ton gestartet');
    const feed = () => {
        while (player.stdin.writable && player.stdin.write(second));
    };
    player.stdin.on('drain', feed);
    player.stdin.on('error', () => {});
    player.on('close', (code, signal) => {
        event('Wachhalte-Ton beendet (' + (signal || 'Code ' + code) + ')');
        if (tone === player) { tone = null; ready = false; }
    });
    tone = player;
    feed();
}

function stopTone(then) {
    ready = false;
    if (!tone) return then && then();
    const player = tone;
    tone = null;
    player.on('close', () => then && then());
    player.kill();
}

async function watch() {
    await bluetooth('power', 'on');
    await bluetooth('trust', BOX);
    while (true) {
        if (ringing) { // waehrend des Laeutens nichts anfassen
            await sleep(500);
            continue;
        }
        if (await isConnected()) {
            if (!tone && !ringing) {
                await sleep(3000); // Audio-Ausgang braucht kurz
                if (ringing) continue;
                startTone();
            }
            if (ringing) continue;
            ready = true;
            log('Box verbunden und wach. Bereit zum Laeuten.');
        } else if (!ringing) {
            stopTone();
            log('Warte auf die Box. Bitte einschalten.');
            await bluetooth('connect', BOX);
        }
        await sleep(CHECK_MS);
    }
}

function ring(times) {
    if (times === 0) return done();
    spawn('aplay', ['-q', SOUND_FILE], { stdio: 'inherit' }).on('close', (code) => {
        if (code !== 0) {
            console.error('Fehler beim Abspielen der Glocke.');
            return done();
        }
        ring(times - 1);
    });
}

// nach dem Laeuten wieder wach halten
function done() {
    ringing = false;
    status = '';
    if (!tone) startTone();
    ready = true;
    log('Gelaeutet. Bereit fuers naechste Mal.');
}

function trigger() {
    if (ringing) return true;
    if (!ready) {
        console.log('Noch nicht bereit: Box ist nicht verbunden.');
        return false;
    }
    ringing = true;
    event('Glocke ausgeloest');
    stopTone(() => ring(1));
    return true;
}

// kleine Webseite mit Knopf fuers Handy
const HEAD = '<!DOCTYPE html><meta charset="utf-8">'
    + '<meta name="viewport" content="width=device-width, initial-scale=1">';

http.createServer((req, res) => {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    if (req.method === 'POST' && req.url === '/glocke') {
        if (trigger()) {
            res.writeHead(303, { Location: '/' }); // Neuladen laeutet nicht erneut
            res.end();
        } else {
            res.end(HEAD + '<h1>Box nicht verbunden!</h1><a href="/">Zurück</a>');
        }
    } else {
        const text = ringing ? 'Die Glocke läutet.' : ready ? 'Box ist bereit' : 'Warte auf die Box';
        res.end(HEAD + '<h2>' + text + '</h2>'
            + '<form method="post" action="/glocke">'
            + '<button style="width:100%;height:70vh;font-size:3em">Glocke läuten</button></form>');
    }
}).listen(PORT);

process.stdin.on('data', trigger);
console.log('Handy: http://glocke.fritz.box:' + PORT + '  (oder Enter, Abbruch mit Strg+C)');
watch();
