const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const PORT = process.env.PORT || 5000;
const app = express();
const server = require('http').createServer(app);
const io = require('socket.io').listen(server);
const connections = [];

require('./server/services/passport');

app.use(helmet());
app.use(cors());
app.use(express.json());

require('./server/routes/auth')(app);
require('./server/routes/user')(app);
require('./server/routes/users')(app);
require('./server/routes/company')(app);
require('./server/routes/files')(app);

app.use((err, req, res, next) => {
  // If error code was not provided, default to status code 500
  if (!err.statusCode) {
    err.statusCode = 500;
  }
  res.status(err.statusCode).send(err.message);
});

server.listen(PORT, () => {
  console.log(`Server listening on port: ${PORT}`);
});

io.sockets.on('connection', socket => {
  connections.push(socket);
  console.log('Connected: %s sockets connected,', connections.length);

  socket.on('disconnect', () => {
    connections.splice(connections.indexOf(socket), 1);
    console.log('Disconnected: %s sockets connected,', connections.length);
  });

  socket.on('send invitation', data => {
    socket.broadcast.emit('receive invitation', data);
  });

  socket.on('remove user', data => {
    socket.broadcast.emit('user removed', data);
  });
});