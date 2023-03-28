const express = require('express');
const { createServer } = require('http');
const { Server } = require('socket.io');
const app = express();
const httpServer = createServer(app);
const io = new Server();
const logger = require('../../utils/logger')('socket_gateway.js');
const commonTypes = require('../../common_types');
const spaceProcessor = require('../../processors/space_processor');
const spaceContentProcessor = require('../../processors/space_content_processor');
const { v4: uuidv4 } = require('uuid');
const userGarbageCollector = require('../../utils/user_garbage_collector')();

let spaces = {};
/*
spaces = {
    spaceID: {
        uesrID:
        {
            socketID,
            hasControl : BOOL
        },
    }
}
*/

const joinUser = async (spaceID, userID, socketID, hasControl) => {
  if (!spaces[spaceID]) {
    spaces[spaceID] = {
      memos: [],
    };
  }

  if (!spaces[spaceID][userID]) {
    let user = {};
    user['socketID'] = socketID;
    user['hasControl'] = hasControl;

    spaces[spaceID][userID] = user;

    logger.info(`user (${userID}) joined space : ${spaceID}`);
  } else {
    let user = spaces[spaceID][userID];
    user['socketID'] = socketID;
    spaces[spaceID][userID] = user;
    logger.info(`user (${userID}) socket reconnect space : ${spaceID}`);
  }
};

const findUser = (spaceID, userID) => {
  try {
    return spaces[spaceID][userID];
  } catch (error) {
    logger.error(error.message);
    return null;
  }
};

const updateUserControl = (spaceID, userID, hasControl) => {
  try {
    return (spaces[spaceID][userID].hasControl = hasControl);
  } catch (error) {
    logger.error(error.message);
    return null;
  }
};

/* exclude requester*/
const notifyExcludeRequester = (socket, space_id, sender_id, event, data) => {
  socket.to(space_id).emit('zinno_event', { space_id, sender_id, event, data });
};

/* include requester */
const notifyIncludeRequester = (space_id, sender_id, event, data) => {
  io.to(space_id).emit('zinno_event', { space_id, sender_id, event, data });
};

/* resopnse */
const responseRequester = ({ socket_id, result }) => {
  io.in(socket_id).emit('zinno_event', result);
};

io.attach(httpServer, {
  path: '/socket.io',
  pingInterval: 10000,
  pingTimeout: 1000 * 60 * 60,
  cookie: false,
});

// space 참가
io.on('connection', async (socket) => {
  socket.on('zinno_event', async (transaction) => {
    if (transaction.event === commonTypes.SPACE_JOIN) {
      let result = await spaceProcessor.spaceJoin(
        transaction.space_id,
        transaction.sender_id
      );

      joinUser(
        transaction.space_id,
        transaction.sender_id,
        socket.id,
        result.has_control
      );

      socket.join(transaction.space_id);

      notifyExcludeRequester(
        socket,
        transaction.space_id,
        transaction.sender_id,
        transaction.event,
        {
          controller: result.has_control ? transaction.sender_id : undefined,
          user: { [transaction.sender_id]: result.user },
        }
      );
      return;
    }

    if (transaction.event === commonTypes.SPACE_EXIT) {
      logger.info(
        `user (${transaction.sender_id}) exited space : ${transaction.space_id}`
      );
      notifyIncludeRequester(
        transaction.space_id,
        transaction.sender_id,
        transaction.event
      );
      return;
    }

    if (transaction.event === commonTypes.SPACE_CLOSE) {
      logger.info(
        `user (${transaction.sender_id}) exited space : ${transaction.space_id}`
      );
      notifyIncludeRequester(
        transaction.space_id,
        transaction.sender_id,
        transaction.event
      );
      return;
    }

    if (transaction.event === commonTypes.CONTROL_TAKE) {
      const result = await spaceProcessor.spaceTakeControl(
        transaction.space_id,
        transaction.sender_id
      );

      if (result.giver.rows.length > 0)
        updateUserControl(
          transaction.space_id,
          result.giver.rows[0].user_id,
          false
        );

      updateUserControl(transaction.space_id, result.target.user_id, true);
      notifyIncludeRequester(
        transaction.space_id,
        transaction.sender_id,
        transaction.event,
        {
          target: result.target.user_id,
        }
      );
      return;
    }

    if (transaction.event === commonTypes.CHAT) {
      const result = await spaceProcessor.spaceChat(transaction.sender_id);
      notifyExcludeRequester(
        socket,
        transaction.space_id,
        transaction.sender_id,
        transaction.event,
        {
          ...transaction.data,
          sender: result,
        }
      );
      return;
    }
  });

  socket.on('disconnect', async (event, reason) => {
    let notifies = [];
    logger.info('disconnect user:' + socket.user_id);
    let results = await spaceProcessor.spaceConnectionDisconnect(
      socket.space_id,
      socket.user_id
    );

    if (results.contents.length > 0) {
      await Promise.all(
        results.contents.map((element) => {
          notifies.push({
            transaction_id: uuidv4,
            type: commonTypes.NOTIFY,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.USER_CONTENT_CLOSE,
            data: {
              type: 'close_content',
              content_id: element.space_content_id,
              id: socket.user_id,
            },
          });
        })
      );
    }

    if (notifies.length > 0)
      emitSocket({
        space_id: socket.space_id,
        responseType: commonTypes.NOTIFY,
        result: notifies,
      });

    if (socket.user_id) {
      delete spaces[socket.space_id][socket.user_id];
    }

    if (socket.space_id && Object.keys(spaces[socket.space_id]).length === 0) {
      delete spaces[socket.space_id];
    }

    socket.user_id = null;
    socket.space_id = null;
  });
});

httpServer.listen(4000, () => {
  logger.info(`Socket gateway listening on port: 4000`);
});
