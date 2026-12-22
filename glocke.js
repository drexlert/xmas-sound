const player = require('play-sound')({}); // importiere das play-sound Modul

console.log('Spiele Glocke zweimal ab...');

let playCount = 0;

function playSound() {
    playCount++;
    const audio = player.play('glocke.wav', (err) => {
        if (err) {
            console.error('Fehler beim Abspielen des Sounds:', err);
        } else {
            if (playCount < 2) {
                playSound(); // nochmal abspielen
            } else {
                console.log('Sound zweimal abgespielt.');
                process.exit(0); // Skript beenden
            }
        }
    });
}

playSound();
