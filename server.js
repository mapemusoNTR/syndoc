const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(express.static(path.join(__dirname, 'public')));
app.get('/pc', (req, res) => res.sendFile(path.join(__dirname, 'public', 'pc.html')));
app.get('/mobile', (req, res) => res.sendFile(path.join(__dirname, 'public', 'mobile.html')));

function generateCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

const sessions = {};

io.on('connection', (socket) => {
  console.log('Connexion:', socket.id);

  socket.on('pc:create_session', () => {
    for (const [code, session] of Object.entries(sessions)) {
      if (session.pcSocket === socket.id) delete sessions[code];
    }
    const code = generateCode();
    sessions[code] = { pcSocket: socket.id, mobileSocket: null, html: '', document: '', annotations: [] };
    socket.join(code);
    socket.emit('session:code', { code });
    console.log('Session créée:', code);
  });

  socket.on('pc:set_document', ({ code, html, text, annotations }) => {
    const session = sessions[code];
    if (!session || session.pcSocket !== socket.id) return;
    session.html = html || '';
    session.document = text || '';
    session.annotations = annotations || [];
    io.to(code).emit('document:update', { html: session.html, text: session.document, annotations: session.annotations });
  });

  socket.on('mobile:join', ({ code }) => {
    const session = sessions[code];
    if (!session) { socket.emit('session:error', { message: 'Code invalide ou session expirée.' }); return; }
    session.mobileSocket = socket.id;
    socket.join(code);
    socket.emit('session:joined', { code, html: session.html || '', text: session.document || '', annotations: session.annotations || [] });
    io.to(session.pcSocket).emit('mobile:connected');
    console.log('Mobile rejoint:', code);
  });

  socket.on('mobile:scroll', ({ code, position }) => {
    const session = sessions[code];
    if (!session) return;
    io.to(session.pcSocket).emit('pc:scroll', { position });
  });

  socket.on('mobile:text', ({ code, text, mode }) => {
    const session = sessions[code];
    if (!session) return;
    io.to(session.pcSocket).emit('pc:text', { text, mode });
  });

  socket.on('mobile:annotate', ({ code, annotation }) => {
    const session = sessions[code];
    if (!session) return;
    session.annotations.push(annotation);
    io.to(code).emit('annotation:new', { annotation });
  });

  // Supprimer une annotation spécifique
  socket.on('annotate:delete', ({ code, id }) => {
    const session = sessions[code];
    if (!session) return;
    session.annotations = session.annotations.filter(a => a.id !== id);
    io.to(code).emit('annotation:deleted', { id });
  });

  // Effacer toutes les annotations
  socket.on('mobile:clear_annotations', ({ code }) => {
    const session = sessions[code];
    if (!session) return;
    session.annotations = [];
    io.to(code).emit('annotations:cleared');
  });

  // === Mobile : redemander le document ===
  socket.on('mobile:request_doc', ({ code }) => {
    const session = sessions[code];
    if (!session) return;
    socket.emit('session:joined', { code, html: session.html || '', text: session.document || '', annotations: session.annotations || [] });
  });

  // Supprimer le document entier
  socket.on('clear_document', ({ code }) => {
    const session = sessions[code];
    if (!session) return;
    session.html = '';
    session.document = '';
    session.annotations = [];
    io.to(code).emit('document:cleared');
  });

  socket.on('disconnect', () => {
    for (const [code, session] of Object.entries(sessions)) {
      if (session.pcSocket === socket.id) {
        io.to(code).emit('session:ended');
        delete sessions[code];
      } else if (session.mobileSocket === socket.id) {
        session.mobileSocket = null;
        io.to(session.pcSocket).emit('mobile:disconnected');
      }
    }
    console.log('Déconnecté:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n🚀 Serveur démarré sur http://localhost:${PORT}`);
  console.log(`   PC     → http://localhost:${PORT}/pc`);
  console.log(`   Mobile → http://localhost:${PORT}/mobile\n`);
});
