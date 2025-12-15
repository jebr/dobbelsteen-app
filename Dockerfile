# We gebruiken de ultra-lichtgewicht Nginx Alpine image
FROM nginx:alpine

# We voegen wat metadata toe
LABEL maintainer="o0jbs0o"
LABEL description="Magische Dobbelsteen Web App"

# Verwijder de standaard Nginx 'Welcome' pagina
RUN rm -rf /usr/share/nginx/html/*

# Kopieer onze applicatie bestanden naar de webfolder van de container
COPY index.html style.css script.js config.json favicon.png /usr/share/nginx/html/

# De container luistert op poort 80 (standaard http)
EXPOSE 80

# Start Nginx en zorg dat het op de voorgrond blijft draaien
CMD ["nginx", "-g", "daemon off;"]