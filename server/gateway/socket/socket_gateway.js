const express = require('express');
const {
  createServer
} = require('http');
const {
  Server
} = require('socket.io');
const app = express();
const httpServer = createServer(app);
const io = new Server();
const logger = require('../../utils/logger')('socket_gateway.js');
const commonTypes = require('../../common_types');
const spaceProcessor = require('../../processors/space_processor');
const spaceContentProcessor = require('../../processors/space_content_processor');

let spaces = {};
/*
spaces = {
    spaceID: {
        uesrID:
        {
            socketID,
            hasControl : BOOL
        },
        memos:[] ----temp data
    }
}
*/

const emitSocket = ({
  socket_id,
  space_id,
  responseType,
  result
}) => {
  if (responseType === commonTypes.RESPONSE) {
    io.in(socket_id).emit('zinno_event', result);
  }

  if (responseType === commonTypes.NOTIFY) {
    io.sockets.in(space_id).emit('zinno_event', result);
  }
};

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

io.attach(httpServer, {
  path: '/socket.io',
  pingInterval: 10000,
  pingTimeout: 1000 * 60 * 60,
  cookie: false,
});

// space 참가
io.on('connection', (socket) => {
  socket.on('zinno_event', async (transactions) => {
    let responses = [];
    let notifies = [];
    await Promise.all(transactions.map(async transaction => {
      switch (transaction.event) {
        case commonTypes.SPACE_JOIN: {
          const {
            space_id,
            user_id
          } = transaction.data;
          const results = await spaceProcessor.spaceJoin(space_id, transaction.data);
          if (results[commonTypes.SPACE_JOINED].is_success) {
            socket.space_id = space_id;
            socket.user_id = user_id;
            socket.module_name =
              results[commonTypes.USER_SPACE_JOIN].user.module_name;
            // room join
            socket.join(space_id);
            joinUser(
              space_id,
              user_id,
              socket.id,
              results[commonTypes.USER_SPACE_JOIN].user.has_control ?
              results[commonTypes.USER_SPACE_JOIN].user.has_control :
              false
            );

            let memos =
              spaces[space_id] && spaces[space_id]['memos'] ?
              spaces[space_id]['memos'] : [];
            memos = memos.sort(function (a, b) {
              return new Date(b.time_created) - new Date(a.time_created);
            });

            responses.push({
              ...transaction,
              type: commonTypes.RESPONSE,
              sender_id: commonTypes.SERVER_ID,
              event: commonTypes.SPACE_JOINED,
              data: {
                ...results[commonTypes.SPACE_JOINED],
                memos,
              },
            })
            // emitSocket({
            //   socket_id: socket.id,
            //   space_id: socket.space_id,
            //   responseType: commonTypes.RESPONSE,
            //   result: {
            //     ...transaction,
            //     sender_id: commonTypes.SERVER_ID,
            //     event: commonTypes.SPACE_JOINED,
            //     data: {
            //       ...results[commonTypes.SPACE_JOINED],
            //       memos,
            //     },
            //   },
            // });

            notifies.push({
              ...transaction,
              type: commonTypes.NOTIFY,
              sender_id: commonTypes.SERVER_ID,
              event: commonTypes.USER_SPACE_JOIN,
              data: results[commonTypes.USER_SPACE_JOIN],
            })

            // emitSocket({
            //   socket_id: socket.id,
            //   space_id: socket.space_id,
            //   responseType: commonTypes.NOTIFY,
            //   result: {
            //     ...transaction,
            //     sender_id: commonTypes.SERVER_ID,
            //     event: commonTypes.USER_SPACE_JOIN,
            //     data: results[commonTypes.USER_SPACE_JOIN],
            //   },
            // });

            if (results[commonTypes.USER_CONTENT_ACTIVATE])
              notifies.push({
                ...transaction,
                type: commonTypes.NOTIFY,
                sender_id: commonTypes.SERVER_ID,
                event: commonTypes.USER_CONTENT_ACTIVATE,
                data: results[commonTypes.USER_CONTENT_ACTIVATE],
              })
            // emitSocket({
            //   socket_id: socket.id,
            //   space_id: socket.space_id,
            //   responseType: commonTypes.NOTIFY,
            //   result: {
            //     ...transaction,
            //     sender_id: commonTypes.SERVER_ID,
            //     event: commonTypes.USER_CONTENT_ACTIVATE,
            //     data: results[commonTypes.USER_CONTENT_ACTIVATE],
            //   },
            // });
          } else {
            responses.push({
              ...transaction,
              type:commonTypes.RESPONSE,
              sender_id: commonTypes.SERVER_ID,
              event: commonTypes.SPACE_JOINED,
              data: results[commonTypes.SPACE_JOINED]
            })

            // emitSocket({
            //   socket_id: socket.id,
            //   responseType: commonTypes.RESPONSE,
            //   result: {
            //     ...transaction,
            //     sender_id: commonTypes.SERVER_ID,
            //     event: commonTypes.SPACE_JOINED,
            //     data: results[commonTypes.SPACE_JOINED]
            //   },
            // });
          }
        }
        break;

      case commonTypes.CONTENT_OPEN: {
        const results = await spaceContentProcessor.spaceContentOpen(socket.space_id, socket.user_id, transaction.data);
        if (results[commonTypes.USER_CONTENT_OPEN].is_success) {
          notifies.push({
            ...transaction,
            type:commonTypes.NOTIFY,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.USER_CONTENT_OPEN,
            data: results[commonTypes.USER_CONTENT_OPEN],
          })

          // emitSocket({
          //   socket_id: socket.id,
          //   space_id: socket.space_id,
          //   responseType: commonTypes.RESPONSE,
          //   result: {
          //     ...transaction,
          //     sender_id: commonTypes.SERVER_ID,
          //     event: commonTypes.USER_CONTENT_OPEN,
          //     data: results[commonTypes.USER_CONTENT_OPEN],
          //   },
          // });

          responses.push({
            ...transaction,
            type:commonTypes.RESPONSE,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.CONTENT_OPENED,
            data: {
              ...results[commonTypes.CONTENT_OPENED]
            },
          })

          // emitSocket({
          //   socket_id: socket.id,
          //   space_id: socket.space_id,
          //   responseType: commonTypes.NOTIFY,
          //   result: {
          //     ...transaction,
          //     sender_id: commonTypes.SERVER_ID,
          //     event: commonTypes.CONTENT_OPENED,
          //     data: {
          //       ...results[commonTypes.CONTENT_OPENED]
          //     },
          //   },
          // });
        } else {
          responses.push({
            ...transaction,
            type:commonTypes.RESPONSE,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.CAM_OPENED,
            data: results[commonTypes.CONTENT_OPENED]
          })

          // emitSocket({
          //   socket_id: socket.id,
          //   responseType: commonTypes.RESPONSE,
          //   result: {
          //     ...transaction,
          //     sender_id: commonTypes.SERVER_ID,
          //     event: commonTypes.USER_CONTENT_OPEN,
          //     data: results[commonTypes.USER_CONTENT_OPEN]
          //   },
          // });
        }
      }
      break;

      case commonTypes.CAM_OPEN: {
        const results = await spaceContentProcessor.spaceCamOpen(socket.space_id, socket.user_id, socket.module_name, transaction.data);
        if (results[commonTypes.CAM_OPENED].is_success) {
          responses.push({
            ...transaction,
            type:commonTypes.RESPONSE,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.CAM_OPENED,
            data: results[commonTypes.CAM_OPENED],
          })

          // emitSocket({
          //   socket_id: socket.id,
          //   space_id: socket.space_id,
          //   responseType: commonTypes.RESPONSE,
          //   result: {
          //     ...transaction,
          //     sender_id: commonTypes.SERVER_ID,
          //     event: commonTypes.CAM_OPENED,
          //     data: results[commonTypes.CAM_OPENED],
          //   },
          // });

          notifies.push({
            ...transaction,
            type:types.NOTIFY,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.USER_CAM_OPEN,
            data: {
              ...results[commonTypes.USER_CAM_OPEN]
            },
          })

          // emitSocket({
          //   socket_id: socket.id,
          //   space_id: socket.space_id,
          //   responseType: commonTypes.NOTIFY,
          //   result: {
          //     ...transaction,
          //     sender_id: commonTypes.SERVER_ID,
          //     event: commonTypes.USER_CAM_OPEN,
          //     data: {
          //       ...results[commonTypes.USER_CAM_OPEN]
          //     },
          //   },
          // });
        } else {
          responses.push({
            ...transaction,
            type:commonTypes.RESPONSE,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.CAM_OPENED,
            data: results[commonTypes.CAM_OPENED]
          })

          // emitSocket({
          //   socket_id: socket.id,
          //   responseType: commonTypes.RESPONSE,
          //   result: {
          //     ...transaction,
          //     sender_id: commonTypes.SERVER_ID,
          //     event: commonTypes.CAM_OPENED,
          //     data: results[commonTypes.CAM_OPENED]
          //   },
          // });
        }
      }
      break;

      case commonTypes.CONTENT_ACTIVATE: {
        const results = await spaceContentProcessor.spaceContentActivate(transaction.data);
        if (results[commonTypes.CONTENT_ACTIVATED].is_success) {
          responses.push({
            ...transaction,
            type:commonTypes.RESPONSE,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.CONTENT_ACTIVATED,
            data: results[commonTypes.CONTENT_ACTIVATED],
          })
          // emitSocket({
          //   socket_id: socket.id,
          //   space_id: socket.space_id,
          //   responseType: commonTypes.RESPONSE,
          //   result: {
          //     ...transaction,
          //     sender_id: commonTypes.SERVER_ID,
          //     event: commonTypes.CONTENT_ACTIVATED,
          //     data: results[commonTypes.CONTENT_ACTIVATED],
          //   },
          // });

          notifies.push({
            ...transaction,
            type:commonTypes.NOTIFY,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.USER_CONTENT_ACTIVATE,
            data: {
              ...results[commonTypes.USER_CONTENT_ACTIVATE]
            },
          })

          // emitSocket({
          //   socket_id: socket.id,
          //   space_id: socket.space_id,
          //   responseType: commonTypes.NOTIFY,
          //   result: {
          //     ...transaction,
          //     sender_id: commonTypes.SERVER_ID,
          //     event: commonTypes.USER_CONTENT_ACTIVATE,
          //     data: {
          //       ...results[commonTypes.USER_CONTENT_ACTIVATE]
          //     },
          //   },
          // });
        } else {
          responses.push({
            ...transaction,
            type:commonTypes.RESPONSE,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.CONTENT_ACTIVATED,
            data: results[commonTypes.CONTENT_ACTIVATED]
          })

          // emitSocket({
          //   socket_id: socket.id,
          //   responseType: commonTypes.RESPONSE,
          //   result: {
          //     ...transaction,
          //     sender_id: commonTypes.SERVER_ID,
          //     event: commonTypes.CONTENT_ACTIVATED,
          //     data: results[commonTypes.CONTENT_ACTIVATED]
          //   },
          // });
        }
      }
      break;

      case commonTypes.CONTROL_TAKE: {
        const results = await spaceProcessor.spaceTakeControl(socket.space_id, socket.user_id);
        if (results[commonTypes.CONTROL_TAKEN].is_success) {
          responses.push({
            ...transaction,
            type:commonTypes.RESPONSE,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.CONTROL_TAKEN,
            data: results[commonTypes.CONTROL_TAKEN],
          })

          // emitSocket({
          //   socket_id: socket.id,
          //   space_id: socket.space_id,
          //   responseType: commonTypes.RESPONSE,
          //   result: {
          //     ...transaction,
          //     sender_id: commonTypes.SERVER_ID,
          //     event: commonTypes.CONTROL_TAKEN,
          //     data: results[commonTypes.CONTROL_TAKEN],
          //   },
          // });

          notifies.push({
            ...transaction,
            type:commonTypes.NOTIFY,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.USER_CONTROL_TAKE,
            data: {
              ...results[commonTypes.USER_CONTROL_TAKE]
            },
          })

          // emitSocket({
          //   socket_id: socket.id,
          //   space_id: socket.space_id,
          //   responseType: commonTypes.NOTIFY,
          //   result: {
          //     ...transaction,
          //     sender_id: commonTypes.SERVER_ID,
          //     event: commonTypes.USER_CONTROL_TAKE,
          //     data: {
          //       ...results[commonTypes.USER_CONTROL_TAKE]
          //     },
          //   },
          // });
        } else {
          responses.push({
            ...transaction,
            type:commonTypes.RESPONSE,
            sender_id: commonTypes.SERVER_ID,
            event: commonTypes.USER_CONTROL_TAKE,
            data: {
              ...transaction,
              sender_id: commonTypes.SERVER_ID,
              event: commonTypes.CONTROL_TAKEN,
              data: results[commonTypes.CONTROL_TAKEN]
            },
          })
          // emitSocket({
          //   socket_id: socket.id,
          //   responseType: commonTypes.RESPONSE,
          //   result: {
          //     ...transaction,
          //     sender_id: commonTypes.SERVER_ID,
          //     event: commonTypes.CONTROL_TAKEN,
          //     data: results[commonTypes.CONTROL_TAKEN]
          //   },
          // });
        }
      }
      break;

      default:
        break;
      }
    }));
    emitSocket({
      socket_id: socket.id,
      responseType: commonTypes.RESPONSE,
      result: responses,
    });
    emitSocket({
      space_id: socket.space_id,
      responseType: commonTypes.NOTIFY,
      result: notifies,
    });
  });
});

httpServer.listen(4001, () => {
  logger.info(`Socket gateway listening on port: 4001`);
});