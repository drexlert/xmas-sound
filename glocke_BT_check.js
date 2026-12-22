const { exec } = require('child_process');
const player = require('play-sound')({});

const DEVICE_NAME = 'JBL Flip'; // Name deines Bluetooth-Geräts
const SOUND_FILE = 'glocke.wav';

function isBluetoothConnected(callback) {
    exec('bluetoothctl info', (err, stdout, stderr) => {
        if (err) {
            console.error('Fehler beim Prüfen von Bluetooth:', err);
            callback(false);
            return;
        }

        // Prüfen, ob die Ausgabe "Connected: yes" enthält
        const connected = stdout.toLowerCase().includes('connected: yes') &&
                          stdout.includes(DEVICE_NAME);
        callback(connected);
    });
}

function playSound(times) {
    let count = 0;
    function _play() {
        count++;
        player.play(SOUND_FILE, (err) => {
            if (err) {
                console.error('Fehler beim Abspielen des Sounds:', err);
            } else if (count < times) {
                _play();
            } else {
                console.log(`Sound ${times}x abgespielt.`);
                process.exit(0);
            }
        });
    }
    _play();
}

// Prüfen, ob die JBL Flip verbunden ist
isBluetoothConnected((connected) => {
    if (connected) {
        console.log(`${DEVICE_NAME} ist verbunden. Spiele Sound...`);
        playSound(2); // Sound zweimal abspielen
    } else {
        console.log(`${DEVICE_NAME} ist nicht verbunden.`);
        process.exit(0);
    }
});
