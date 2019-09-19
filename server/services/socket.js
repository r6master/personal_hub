module.exports = server => {
  const io = require('socket.io').listen(server);
  const connections = [];
  const clients = [];

  io.sockets.on('connection', socket => {
    connections.push(socket);
    console.log('Connected: %s sockets connected,', connections.length);

    socket.on('disconnect', () => {
      connections.splice(connections.indexOf(socket), 1);
      console.log('Disconnected: %s sockets connected,', connections.length);
      clients.forEach((client, i) => {
        if (client.socket_id === socket.id) {
          clients.splice(i, 1);
        }
      });
    });

    socket.on('login', user_id => {
      const client_data = { ...user_id, socket_id: socket.id };
      clients.push(client_data);
    });

    socket.on('send invitation', data => {
      clients.forEach(({ user_id, socket_id }) => {
        if (data.id === user_id) {
          io.to(socket_id).emit('receive invitation', data);
        }
      });
    });

    socket.on('remove user', data => {
      clients.forEach(({ user_id, socket_id }) => {
        if (data.id === user_id) {
          io.to(socket_id).emit('user removed', data);
        }
      });
    });

    socket.on('accept invitation', data => {
      clients.forEach(({ user_id, socket_id }) => {
        if (data.manager_id === user_id) {
          io.to(socket_id).emit('invitation accepted', data);
        }
      });
    });

    socket.on('decline invitation', data => {
      clients.forEach(({ user_id, socket_id }) => {
        if (data.manager_id === user_id) {
          io.to(socket_id).emit('invitation declined', data);
        }
      });
    });

    socket.on('change role', data => {
      clients.forEach(({ user_id, socket_id }) => {
        if (data.id === user_id) {
          io.to(socket_id).emit('role changed', data);
        }
      });
    });
  });
};