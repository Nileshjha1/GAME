const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] }
});

const PORT = process.env.PORT || 5000;

// --- Game Constants ---
const DRAW_TIME = 60;
const ROUNDS = 3;

// --- Word List ---
const WORDS = [
  "apple", "banana", "elephant", "computer", "mountain", "guitar", "pizza", "spaceship",
  "dragon", "sunset", "ocean", "penguin", "robot", "superman", "tornado", "volcano",
  "hamburger", "library", "keyboard", "rainbow", "umbrella", "diamond", "jungle", "castle"
];

// --- Game State Storage ---
const rooms = new Map();

// Helper: Get 3 random words
const getWordChoices = () => {
  const shuffled = [...WORDS].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, 3);
};

io.on('connection', (socket) => {
  console.log(`User connected: ${socket.id}`);

  // 1. Join Room
  socket.on('join_room', ({ roomId, username }) => {
    socket.join(roomId);
    
    if (!rooms.has(roomId)) {
      rooms.set(roomId, {
        id: roomId,
        players: [],
        gameStatus: 'lobby', // lobby, choosing, drawing, round_end
        currentRound: 1,
        drawerIndex: 0,
        currentWord: '',
        timer: 0,
        timerId: null
      });
    }

    const room = rooms.get(roomId);
    const newPlayer = {
      id: socket.id,
      username,
      score: 0,
      hasGuessed: false,
      avatarColor: `hsl(${Math.random() * 360}, 70%, 60%)`
    };
    
    room.players.push(newPlayer);
    
    // Broadcast updated player list
    io.to(roomId).emit('room_state', room);
    console.log(`User ${username} joined room ${roomId}`);
  });

  // 2. Start Game
  socket.on('start_game', (roomId) => {
    const room = rooms.get(roomId);
    if (!room || room.gameStatus !== 'lobby') return;

    startNewTurn(roomId);
    io.to(roomId).emit('receive_message', {
      id: Date.now(),
      sender: 'System',
      text: 'Game has started!',
      type: 'system'
    });
  });

  // 3. Word Selected
  socket.on('word_selected', ({ roomId, word }) => {
    const room = rooms.get(roomId);
    if (!room || room.gameStatus !== 'choosing') return;

    room.currentWord = word;
    room.gameStatus = 'drawing';
    room.timer = DRAW_TIME;
    
    io.to(roomId).emit('round_start', {
      drawer: room.players[room.drawerIndex].id,
      wordHint: word.split('').map(() => '_').join(' '),
      timer: room.timer,
      gameStatus: room.gameStatus
    });

    // Start Timer
    if (room.timerId) clearInterval(room.timerId);
    room.timerId = setInterval(() => {
      room.timer--;
      io.to(roomId).emit('timer_update', room.timer);
      
      if (room.timer <= 0) {
        clearInterval(room.timerId);
        endTurn(roomId, 'Time up!');
      }
    }, 1000);
  });

  // 4. Chat & Guessing
  socket.on('send_message', ({ roomId, message, username }) => {
    const room = rooms.get(roomId);
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    const isDrawer = room.players[room.drawerIndex]?.id === socket.id;

    // Check if guess is correct
    if (room.gameStatus === 'drawing' && !isDrawer && !player.hasGuessed) {
      if (message.toLowerCase().trim() === room.currentWord.toLowerCase().trim()) {
        const points = Math.floor(room.timer * 2) + 100;
        player.score += points;
        player.hasGuessed = true;

        io.to(roomId).emit('correct_guess', {
          username,
          points,
          players: room.players
        });

        // Check if all guessers have guessed
        const allGuessed = room.players
          .filter(p => p.id !== room.players[room.drawerIndex].id)
          .every(p => p.hasGuessed);

        if (allGuessed) {
          clearInterval(room.timerId);
          endTurn(roomId, 'All players guessed correctly!');
        }
        return;
      }
    }

    // Normal Message
    io.to(roomId).emit('receive_message', {
      id: Date.now(),
      sender: username,
      text: message,
      type: 'chat'
    });
  });

  // 5. Drawing Sync
  socket.on('draw_data', ({ roomId, drawPoint }) => {
    socket.to(roomId).emit('receive_draw_data', drawPoint);
  });

  socket.on('clear_canvas', (roomId) => {
    socket.to(roomId).emit('canvas_cleared');
  });

  // 6. Disconnect
  socket.on('disconnect', () => {
    rooms.forEach((room, roomId) => {
      const index = room.players.findIndex(p => p.id === socket.id);
      if (index !== -1) {
        room.players.splice(index, 1);
        if (room.players.length === 0) {
          if (room.timerId) clearInterval(room.timerId);
          rooms.delete(roomId);
        } else {
          io.to(roomId).emit('room_state', room);
        }
      }
    });
  });
});

const startNewTurn = (roomId) => {
  const room = rooms.get(roomId);
  room.gameStatus = 'choosing';
  room.players.forEach(p => p.hasGuessed = false);
  
  const drawer = room.players[room.drawerIndex];
  const wordChoices = getWordChoices();

  io.to(roomId).emit('choosing_word', {
    drawerId: drawer.id,
    drawerName: drawer.username,
    wordChoices
  });
};

const endTurn = (roomId, reason) => {
  const room = rooms.get(roomId);
  room.gameStatus = 'round_end';
  
  io.to(roomId).emit('round_end', {
    reason,
    word: room.currentWord,
    players: room.players
  });

  // Wait 5 seconds then next turn
  setTimeout(() => {
    room.drawerIndex++;
    if (room.drawerIndex >= room.players.length) {
      room.drawerIndex = 0;
      room.currentRound++;
    }

    if (room.currentRound > ROUNDS) {
      room.gameStatus = 'game_over';
      io.to(roomId).emit('game_over', room.players);
      rooms.delete(roomId);
    } else {
      startNewTurn(roomId);
    }
  }, 5000);
};

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
