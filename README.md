# 🚀 Server Node.js: Validazione Form Avanzata e Gestione File

Questo progetto implementa un server HTTP base in Node.js per servire file statici e gestire l'invio di un form complesso (`multipart/form-data`) con validazione lato server e persistenza dei dati.

## 🛠️ Architettura e Dipendenze

| Tecnologia | Ruolo | Note |
| :--- | :--- | :--- |
| **Node.js Core** | Server HTTP, `fs`, `path`. | Gestisce il routing e il file system. |
| **`formidable`** | Libreria NPM | **Essenziale** per il parsing del formato `multipart/form-data` (file upload). |

### 📦 Setup Iniziale

1.  **Installa la dipendenza `formidable`:**
    ```bash
    npm install formidable
    ```

2.  **Verifica le directory:**
    Assicurati che la directory **`uploads/`** (temporanea) esista nella root del progetto.

3.  **Avvia il server:**
    ```bash
    node server.js
    ```
    Il server è disponibile su `http://127.0.0.1:3000/`.

---

## 🔑 Logica di Gestione e Validazione

### 1. Parsing Dati

Il server utilizza `formidable.parse` per decodificare il corpo della richiesta e separare i dati di testo (`fields`) dai file (`files`).

```javascript
// Recupero sicuro dei dati di testo da Formidable
const nome = fields['nome'] ? fields['nome'][0] : undefined;
const patenti = fields.patenti; // Array
const fotoProfilo = files.foto_profilo ? files.foto_profilo[0] : null;