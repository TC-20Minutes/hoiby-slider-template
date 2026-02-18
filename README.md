# Hoiby Slider (Vorlage: SLIDER_PROTAGONISTEN)

## Dateien
- `index.html`: Slider-Struktur
- `style.css`: Look nach Designvorlage
- `data.js`: Inhalte (Name, Alter, Tag, Text, Bild)
- `script.js`: Slider-Logik, Dots, Swipe, Keyboard

## Inhalte anpassen
In `data.js` je Person:
- `name`
- `age`
- `roleTag` (z. B. `Tag Info`)
- `description`
- `imageUrl` (URL zum Bild)

## Lokaler Test
```bash
cd Karusell_Hoiby
python3 -m http.server 8080
```
Dann:
`http://localhost:8080`

## GitHub Upload (mit Token)

### 1) GitHub Repository erstellen
Beispielname: `hoiby-slider`

### 2) Personal Access Token erstellen
1. GitHub -> `Settings` -> `Developer settings` -> `Personal access tokens`.
2. Empfehlung: `Fine-grained token`.
3. Rechte:
   - Repository-Zugriff auf dein Ziel-Repo
   - `Contents: Read and write`
   - `Metadata: Read`
4. Token kopieren (wird nur einmal angezeigt).

### 3) Lokal pushen
```bash
cd /Users/axif@mediait.ch/projects/DATAWRAPPER/HOIBY/Karusell_Hoiby
git init
git add .
git commit -m "Initial Hoiby slider"
git branch -M main
git remote add origin https://github.com/<USER_OR_ORG>/hoiby-slider.git
git push -u origin main
```
Bei Username/Passwort:
- Username: dein GitHub Username
- Passwort: dein Token

Optional statt Passwort-Abfrage:
```bash
git remote set-url origin https://<TOKEN>@github.com/<USER_OR_ORG>/hoiby-slider.git
```
Danach Token wieder entfernen:
```bash
git remote set-url origin https://github.com/<USER_OR_ORG>/hoiby-slider.git
```

## GitHub Pages aktivieren
1. Repo -> `Settings` -> `Pages`
2. `Source`: `Deploy from a branch`
3. Branch: `main`, Folder: `/ (root)`
4. Speichern

Danach entsteht URL:
`https://<USER_OR_ORG>.github.io/hoiby-slider/`

## iframe Einbindung (657 x 460)
```html
<iframe
  id="hoiby-protagonisten-slider"
  src="https://<USER_OR_ORG>.github.io/hoiby-slider/"
  width="657"
  height="460"
  style="border:0; overflow:hidden;"
  loading="lazy"
  referrerpolicy="no-referrer-when-downgrade"
></iframe>

<script>
  window.addEventListener("message", function (event) {
    if (!event.data || event.data.type !== "hoiby-carousel-resize") return;
    var iframe = document.getElementById("hoiby-protagonisten-slider");
    if (!iframe) return;
    iframe.style.height = "460px";
  });
</script>
```
