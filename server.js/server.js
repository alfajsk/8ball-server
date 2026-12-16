const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.get('/', (req, res) => res.send('8Ball Server Online'));

let waiting = null;

io.on('connection', (socket) => {
  console.log('user connected', socket.id);
  if (waiting) {
    const room = 'room-' + waiting.id;
    socket.join(room);
    waiting.join(room);
    io.to(room).emit('matched', { room });
    waiting = null;
  } else {
    waiting = socket;
    socket.emit('waiting');
  }

  socket.on('move', (data) => {
    socket.broadcast.emit('opponent-move', data);
  });

  socket.on('disconnect', () => {
    if (waiting === socket) waiting = null;
    socket.broadcast.emit('opponent-left');
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Running on ' + PORT));
