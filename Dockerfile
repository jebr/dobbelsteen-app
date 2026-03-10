# We gebruiken de officiële unprivileged variant (draait standaard als UID 101)
FROM nginxinc/nginx-unprivileged:alpine

# Metadata (altijd goed voor de administratie)
LABEL maintainer="o0jbs0o"
LABEL description="Magische Dobbelsteen Web App - Non-Root Edition"

# Kopieer bestanden en zet direct de juiste eigenaar (nginx gebruiker in de container)
COPY --chown=nginx:nginx index.html style.css script.js config.json favicon.png /usr/share/nginx/html/

# Unprivileged Nginx luistert standaard op 8080 in plaats van 80
EXPOSE 8080

# Geen speciaal CMD nodig, de base image heeft dit al goed staan.
# Maar als je het expliciet wilt houden:
CMD ["nginx", "-g", "daemon off;"]