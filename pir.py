import time
import pygame

# Initialisiere pygame
pygame.init()
pygame.mixer.init()

# Lade das Soundfile
sound_file = "/usr/share/sounds/alsa/Front_Center.wav"  # Passe den Dateinamen an
try:
    pygame.mixer.music.load(sound_file)
    print("Soundfile geladen.")
except pygame.error as e:
    print(f"Fehler beim Laden des Sounds: {e}")

pygame.mixer.music.set_volume(1.0)

# Teste das Abspielen des Sounds sofort
print("Teste das Abspielen des Sounds...")
try:
    pygame.mixer.music.play()
    time.sleep(5)  # Warte 5 Sekunden, um den Sound abzuspielen
except pygame.error as e:
    print(f"Fehler beim Abspielen des Sounds: {e}")