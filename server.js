const http = require('http');
const path = require('path');
const { readFile } = require('fs').promises;
const fs = require('fs');
const url = require('url');
const { formidable } = require('formidable');

const hostname = '127.0.0.1';
const port = 3000;
const tipi = {
    '.html': { type: 'text/html', folder: 'html' },
    '.css': { type: 'text/css', folder: 'css' },
    '.js': { type: 'application/javascript', folder: 'js' },
    '.jpg': { type: 'image/jpeg', folder: 'img' },
    '.png': { type: 'image/png', folder: 'img' }
};
async function requestHandler(req, res) {
    let estensione = path.extname(req.url) || '.html';
    let nome = path.basename(req.url, estensione) || 'index';
    let tipo = tipi[estensione.toLowerCase()];
    let oggettourl = url.parse(req.url, true);
    const perc = oggettourl.pathname;
    if (perc === '/submit' && req.method === 'POST') {
        const form = formidable({
            multiples: true,
            uploadDir: path.join(__dirname, 'uploads'),
            keepExtensions: true,
            allowEmptyFiles: true,
            minFileSize: 0
        });
        form.parse(req, (err, fields, files) => {
            if (err) {
                res.statusCode = 400;
                res.setHeader('Content-Type', 'text/plain; charset=UTF-8');
                res.end('Errore nel caricamento del file: ' + err.message);
                return;
            }
            let errori = [];
            const nome = fields['nome'] ? fields['nome'][0] : undefined;
            const cognome = fields['cognome'] ? fields['cognome'][0] : undefined;
            const data = fields['data'] ? fields['data'][0] : undefined;
            const sesso = fields['sesso'] ? fields['sesso'][0] : undefined;
            const email = fields['email'] ? fields['email'][0] : undefined;
            const password = fields['password'] ? fields['password'][0] : undefined;
            const patenti = fields.patenti;
            const scuola = fields['scuola'] ? fields['scuola'][0] : undefined;
            const commenti = fields['commenti'] ? fields['commenti'][0] : undefined;
            const fotoProfilo = files.foto_profilo ? files.foto_profilo[0] : null;
            if (fotoProfilo) {
                const estensioneFile = path.extname(fotoProfilo.originalFilename).toLowerCase();
                const tipiValidi = ['.jpg', '.jpeg', '.png', '.gif'];
                if (!tipiValidi.includes(estensioneFile)) {
                    errori.push('Foto profilo');
                }
            }
            if (nome == undefined || nome === "" || !/^[a-zA-Z ]+$/gm.test(nome)) {
                errori.push('Nome');
            }
            if (cognome == undefined || cognome === "" || !/^[a-zA-Z ]+$/gm.test(cognome)) {
                errori.push('Cognome');
            }
            if (data == undefined || data === "" || isNaN(Date.parse(data)) || new Date(data) > new Date()) {
                errori.push('Data di nascita');
            }
            if (!sesso || sesso === "") {
                errori.push('Sesso');
            }
            if (email == undefined || email === "" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                errori.push('Email');
            }
            if (password == undefined || password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password) || !/[0-9]/.test(password)) {
                errori.push('Password');
            }
            if (scuola == undefined || scuola === "") {
                errori.push('Scuola guida');
            }
            if (commenti == undefined || commenti.length === 0) {
                errori.push('Commenti');
            }
            if (errori.length === 0) {
                res.statusCode = 200;
                res.setHeader('Content-Type', 'text/plain; charset=UTF-8');
                res.end('Form inviato con successo!');
            }
            else {
                const html =
                    `<!DOCTYPE html>
                <html lang="it">

                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <link rel="stylesheet" href="/css/index.css">
                    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/hover.css/2.3.1/css/hover-min.css">
                    <title>Form</title>
                    <style>
                        .error-box {
                            margin-top: 0;
                            margin-bottom: 20px;
                            background-color: #fdd;
                            border: 1px solid #c00;
                            color: #c00;
                            padding: 15px;
                            margin-bottom: 20px;
                            border-radius: 5px;
                            font-weight: bold;
                            list-style: none;
                        }
                        .errori {
                            color: red;
                            font-weight: bold;
                        }
                    </style>
                    <script>
                        window.onload = function() {
                            const topElement = document.getElementById('header');
                            
                            if (topElement) {
                                setTimeout(() => {
                                    topElement.scrollIntoView({ 
                                        behavior: 'instant',
                                        block: 'start'
                                    });
                                }, 50);
                            } else {
                                window.scrollTo(0, 0); 
                            }
                        };
                </script>
                </head>

                <body>
                    <header>
                        <h1>Form</h1>
                    </header>
                    <main>
                        <form id="mioForm" action="/submit" method="POST" enctype="multipart/form-data" novalidate>
                            <div ${errori.includes("Foto profilo") ? 'class="error-box"' : ""}>
                                <label for="fotoProfilo">Carica Foto Profilo:</label>
                                <p class="errori">${errori.includes("Foto profilo") ? "Errore, inserire un file valido" : ""}</p>
                                <input type="file" id="fotoProfilo" name="foto_profilo" accept="image/jpeg, image/png, image/gif">
                            </div>
                            <div ${errori.includes("Nome") ? 'class="error-box"' : ""}>
                                <label for="nome">Nome:</label>
                                <p class="errori">${errori.includes("Nome") ? "Errore, inserire il nome correttamente" : ""}</p>
                                <input type="text" id="nome" name="nome" value="${errori.includes("Nome") ? "" : nome}">
                            </div>
                            <div ${errori.includes("Cognome") ? 'class="error-box"' : ""}>
                                <label for="nome">Cognome:</label>
                                <p class="errori">${errori.includes("Cognome") ? "Errore, inserire il cognome correttamente" : ""}</p>
                                <input type="text" id="cognome" name="cognome" value="${errori.includes("Cognome") ? "" : cognome}">
                            </div>
                            <div ${errori.includes("Data di nascita") ? 'class="error-box"' : ""}>
                                <label for="data">Data di nascita:</label>
                                <p class="errori"> ${errori.includes("Data di nascita") ? "Errore, inserire una data di nascita valida" : ""}</p>
                                <input type="date" name="data" id="data" value="${errori.includes("Data di nascita") ? "" : data}">
                            </div>
                            <div ${errori.includes("Sesso") ? 'class="error-box"' : ""}>
                                <label for="sesso">Genere:</label>
                                <p class="errori"> ${errori.includes("Sesso") ? "Errore, seleziona almeno un valore" : ""}</p>
                                <div>
                                    <input type="radio" name="sesso" id="sessom" value="maschile" ${errori.includes("Sesso") ? "" : (sesso === "maschile" ? "checked" : "")}>
                                    <label for="sessom">Maschile</label>
                                </div>
                                <div>
                                    <input type="radio" name="sesso" id="sessof" value="femminile" ${errori.includes("Sesso") ? "" : (sesso === "femminile" ? "checked" : "")}>
                                    <label for="sessof">Femminile</label>
                                </div>
                                <div>
                                    <input type="radio" name="sesso" id="sessoa" value="altro" ${errori.includes("Sesso") ? "" : (sesso === "altro" ? "checked" : "")}>
                                    <label for="sessoa">Altro</label>
                                </div>
                            </div>
                            <div ${errori.includes("Email") ? 'class="error-box"' : ""}>
                                <label for="email">Email:</label>
                                <p class="errori"> ${errori.includes("Email") ? "Errore, inserire una mail valida" : ""}</p>
                                <input type="email" id="email" name="email" value="${errori.includes("Email") ? "" : email}">
                            </div>
                            <div ${errori.includes("Password") ? 'class="error-box"' : ""}>
                                <label for="password">Password:</label>
                                <p class="errori">${errori.includes("Password") ? "Errore, inserire una password valida" : ""}</p>
                                <input type="password" name="password" id="password" value="${errori.includes("Password") ? "" : password}">
                            </div>
                            <div>
                                <label for="patenti">Seleziona le patenti possedute:</label>
                                <p class="errori"></p>
                                <div>
                                    <input type="checkbox" name="patenti" id="patentem" value="macchina" ${ patenti!=undefined && patenti.includes("macchina") ? "checked" : "" } >
                                    <label for="patentem">Macchina</label>
                                </div>
                                <div>
                                    <input type="checkbox" name="patenti" id="patentemo" value="moto" ${ patenti!=undefined && patenti.includes("moto") ? "checked" : "" } >
                                    <label for="patentemo">Moto</label>
                                </div>
                                <div>
                                    <input type="checkbox" name="patenti" id="patenteb" value="barca" ${ patenti!=undefined && patenti.includes("barca") ? "checked" : "" } >
                                    <label for="patenteb">Barca</label>
                                </div>
                            </div>
                            <div ${errori.includes("Scuola guida") ? 'class="error-box"' : ""}>
                                <label for="scuola">Scuola frequentata:</label>
                                <p class="errori">${errori.includes("Scuola guida") ? "Errore, inserire almeno una scuola" : ""}</p>
                                <select name="scuola" id="scuola" value="${errori.includes("Scuola guida") ? "" : scuola}">
                                    <option value="">Seleziona una scuola</option>
                                    <option value="alberghiero">Istituto Alberghiero G. Magnaghi</option>
                                    <option value="melloni">Istituto Tecnico Economico G. Melloni</option>
                                    <option value="romagnosi">Liceo Classico G. D. Romagnosi</option>
                                    <option value="mariotti">Liceo Scientifico A. B. Mariotti</option>
                                    <option value="leonardo">Itis Leonardo da Vinci</option>
                                    <option value="michele_pellegrino">Liceo D. Michele Pellegrino (Scienze Umane)</option>
                                </select>
                            </div>
                            <div ${errori.includes("Commenti") ? 'class="error-box"' : ""}>
                                <label for="commenti">Commenti:</label>
                                <p class="errori">${errori.includes("Commenti") ? "Errore, inserire almeno un commento" : ""}</p>
                                <textarea name="commenti" id="commenti" rows="4">${errori.includes("Commenti") ? "" : commenti}</textarea>
                            </div>
                            <button class="hvr-shutter-out-horizontal" type="submit">Invia</button>
                        </form>
                </body>
                </html>`;

                res.statusCode = 400;
                res.setHeader('Content-Type', 'text/html; charset=UTF-8');
                res.end(html);
            }
        });
    }
    else if (tipo) {
        let percorso = path.join(__dirname, tipo.folder, nome + estensione);
        try {
            let data = await readFile(percorso);
            res.statusCode = 200;
            res.setHeader('Content-Type', tipo.type);
            res.end(data);
        }
        catch (err) {
            try {
                let data = await readFile(path.join(__dirname, 'html', '404.html'));
                res.statusCode = 404;
                res.setHeader('Content-Type', 'text/html');
                res.end(data);
            }
            catch (err) {
                res.statusCode = 500;
                res.setHeader('Content-Type', 'text/plain');
                res.end('Errore interno del server');
            }
        }

    } else {
        res.statusCode = 404;
        res.setHeader('Content-Type', 'text/plain');
        res.end('Risorsa non trovata');
    }

}
var server = http.createServer(requestHandler);
server.listen(port, hostname, function () {

    console.log(`Server running at http://${hostname}:${port}/`);

});