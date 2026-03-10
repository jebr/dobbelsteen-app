# 🎲 Magische Dobbelsteen (Party Dice)

Een interactieve, web-based 3D dobbelsteen applicatie. Volledig aanpasbaar en geoptimaliseerd voor zowel desktop als mobiel gebruik. Ideaal voor feestjes, spellenavonden of het verdelen van taken.

![Versie](https://img.shields.io/badge/version-v5.1-blue.svg)
![Docker](https://img.shields.io/badge/docker-ready-green.svg)
[![Docker Hub](https://img.shields.io/badge/Docker-Image-0db7ed?logo=docker&logoColor=white)](https://hub.docker.com/r/o0jbs0o/dobbelsteen-app)

## ✨ Features

* **3D Animatie:** Realistische rol-animaties met CSS3 en JavaScript.
* **Volledig Responsive:** Werkt als native app op mobiel (tikken om te gooien, geen zoom/selectie problemen).
* **Twee Modi:**
    * *Tekst Modus:* Eigen opdrachten op de vlakken (bijv. "Neem een shotje").
    * *Nummer Modus:* Genereer getallen van 1 tot X (handig voor D12/D20).
* **Aanpasbaar:** Instellingen voor kleuren, snelheid, achtergrondafbeeldingen (incl. Imgur fix) en regenboogmodus.
* **Lichtgewicht:** Gebouwd met pure HTML/CSS/JS en geserveerd via Nginx Alpine.

## 🚀 Quick Start (Docker)

De makkelijkste manier om de applicatie te draaien is via Docker Compose.

**docker-compose.yml:**
```yaml
version: '3.8'

services:
  party_dice:
    image: jouwgebruikersnaam/dobbelsteen-app:v5.1
    container_name: party_dice
    restart: unless-stopped
    ports:
      - "8080:80"
    # Optioneel: persistent config
    # volumes:
    #   - ./config.json:/usr/share/nginx/html/config.json
```
## Start de container:

```bash
docker-compose up -d
```

De app is nu bereikbaar op http://localhost:8080.

## ⚙️ Configuratie
Instellingen kunnen op twee manieren worden aangepast:

- Via de UI: Klik op het tandwiel ⚙️ icoon in de app. Instellingen worden lokaal in de browser opgeslagen (LocalStorage).
- Via `config.json`: Voor server-wide defaults kun je een config.json mounten. Zie het voorbeeld in de broncode.

## 🛠 Development & Deployment Workflow
Omdat dit project gebruik maakt van Docker Hub, volgt hier de stappenplan voor het uitrollen van een update.

### Stap 1: Aanpassingen maken
1. Bewerk de bestanden (index.html, script.js, etc.).
2. Belangrijk: Verhoog het versienummer in index.html (bij de CSS/JS links: ?v=...) om caching problemen te voorkomen.
3. Update de versie in de footer (in index.html).

### Stap 2: Bouwen & Pushen
We bouwen de image één keer en geven deze meerdere 'tags' (labels). Zo is versie v5.3 ook beschikbaar als v5 en latest.

```bash
# Vervang 'v5.3' door het nieuwe versienummer

# 1. Bouw de specifieke versie (bijv. v5.3)
docker build --platform linux/amd64 --no-cache -t jouwgebruikersnaam/dobbelsteen-app:v5.3 .

# 2. Maak extra tags aan (Alias voor hoofdversie en latest)
docker tag jouwgebruikersnaam/dobbelsteen-app:v5.3 jouwgebruikersnaam/dobbelsteen-app:v5
docker tag jouwgebruikersnaam/dobbelsteen-app:v5.3 jouwgebruikersnaam/dobbelsteen-app:latest

# 3. Push alle tags naar Docker Hub
docker push jouwgebruikersnaam/dobbelsteen-app:v5.3
docker push jouwgebruikersnaam/dobbelsteen-app:v5
docker push jouwgebruikersnaam/dobbelsteen-app:latest
```
### Stap 3: Deploy op Server

Log in op je server waar de applicatie draait.

1. Pas eventueel de versie aan in docker-compose.yml (bijv. naar v5.3).

```yaml
image: jouwgebruikersnaam/dobbelsteen-app:v5.3
```

2. Update de container:

```bash
docker-compose pull
docker-compose up -d
```

## 📂 Bestandsstructuur

- index.html - De structuur en interface.
- style.css - Styling, animaties en mobiele optimalisaties.
- script.js - Logica voor het rollen, instellingen en Imgur-fixes.
- config.json - Standaard waarden voor de applicatie.
- Dockerfile - Nginx configuratie voor de image.

## 📝 Auteur
Gemaakt door Jeroen Brauns.

## 🚀 Deployment Guide: Party Dice App
Dit document beschrijft hoe je de Party Dice Web App bouwt als een veilige "non-root" container en deze publiceert naar Docker Hub.

1. Handmatig Build & Push procesGebruik de volgende commando's in de terminal om je image te updaten. We taggen het image direct als een specifieke versie én als latest.

- Stap 1: Bouwen (Build)Vervang `v5.1` door de gewenste versie. Door twee keer `-t` te gebruiken, koppelt Docker beide namen aan dezelfde build.

```bash
docker build -t o0jbs0o/dobbelsteen-app:v5.1 -t o0jbs0o/dobbelsteen-app:latest .
```
- Stap 2: Inloggen (Login)Alleen nodig als je nog niet bent ingelogd:

```bash
docker login
```
- Stap 3: Publiceren (Push)Stuur beide tags naar Docker Hub:

```bash
docker push o0jbs0o/dobbelsteen-app:v5.1
docker push o0jbs0o/dobbelsteen-app:latest
```

2. Geautomatiseerde Deployment (`deploy.sh`)Om fouten te voorkomen en tijd te besparen, kun je onderstaand script gebruiken.

Het script maken:

2.1 Maak een bestand: `nano deploy.sh`
2.2 Plak de volgende code erin:

```bash
#!/bin/bash

# Variabelen
IMAGE_NAME="o0jbs0o/dobbelsteen-app"
VERSION="v5.1" # Pas dit aan bij een nieuwe release

echo "--- 🛠️  Bouwen van image $VERSION en latest... ---"
docker build -t $IMAGE_NAME:$VERSION -t $IMAGE_NAME:latest .

echo "--- 🔑 Inloggen bij Docker Hub... ---"
docker login

echo "--- ⬆️  Pushen naar de registry... ---"
docker push $IMAGE_NAME:$VERSION
docker push $IMAGE_NAME:latest

echo "--- ✅ Klaar! Je kunt nu op de server './container-update.py party_dice' draaien. ---"
```

2.3 Maak het script uitvoerbaar:

```bash
chmod +x deploy.sh
```
2.4 Vanaf nu hoef je alleen nog maar dit te doen na een codewijziging:

```bash
./deploy.sh
```
3. Update op de Server 
Nadat de push is voltooid, ga je naar je server en draai je het update-script om de nieuwe, veilige versie live te zetten:Bash./container-update.py party_dice

### Samenvatting van de poorten
| Locatie| Poort| 
|---|---|
| Binnen de container | 8080 (Non-root standaard) |
| In Docker Compose | 80:8080 (Buiten:Binnen) |
| In Nginx Proxy Manager | Forward naar poort 8080 |