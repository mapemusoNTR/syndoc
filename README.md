# SyncDoc — Téléprompter Collaboratif

## 🚀 Déploiement sur Railway (gratuit)

### Étape 1 — Créer un compte GitHub
Va sur https://github.com et crée un compte gratuit.

### Étape 2 — Mettre le projet sur GitHub
Dans le dossier du projet, ouvre un terminal et tape :
```bash
git init
git add .
git commit -m "premier commit"
```
Puis sur GitHub, crée un nouveau dépôt (bouton "New"), copie l'URL et tape :
```bash
git remote add origin https://github.com/TON-PSEUDO/TON-DEPOT.git
git push -u origin main
```

### Étape 3 — Déployer sur Railway
1. Va sur https://railway.app
2. Connecte-toi avec GitHub
3. Clique "New Project" → "Deploy from GitHub repo"
4. Sélectionne ton dépôt
5. Railway détecte Node.js automatiquement et déploie !
6. Dans "Settings" → "Networking" → clique "Generate Domain"
7. Tu obtiens une URL comme `https://syncdoc-production.up.railway.app`

### Étape 4 — Utiliser l'appli
- **PC** → `https://ton-url.up.railway.app/pc`
- **Mobile** → `https://ton-url.up.railway.app/mobile`

Plus besoin d'IP ! Le code de session suffit depuis n'importe où.

## 💻 Utilisation en local (même WiFi)
```bash
npm install
npm start
```
- PC → http://localhost:3000/pc
- Mobile → http://IP-DU-PC:3000/mobile
