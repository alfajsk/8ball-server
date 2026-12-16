const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());
app.get('/', (req, res) => res.send('8ball server running'));

const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });

let rooms = {};

io.on('connection', (socket) => {
  socket.on('join', (roomId) => {
    socket.join(roomId);
    if (!rooms[roomId]) rooms[roomId] = [];
    rooms[roomId].push(socket.id);
    const players = rooms[roomId].length;
    io.to(roomId).emit('playerCount', players);
    if (players === 2) io.to(roomId).emit('startGame');
  });

  socket.on('shot', (data) => {
    socket.to(data.roomId).emit('shot', data);
  });

  socket.on('disconnect', () => {
    for (let roomId in rooms) {
      rooms[roomId] = rooms[roomId].filter(id => id !== socket.id);
      io.to(roomId).emit('playerCount', rooms[roomId].length);
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Running on ' + PORT));
