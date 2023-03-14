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
        memos:[] ----temp data
    }
}
*/

const emitSocket = ({ socket_id, space_id, responseType, result }) => {
  if (
    responseType === commonTypes.RESPONSE ||
    responseType === commonTypes.DELIVER
  ) {
    io.in(socket_id).emit('zinno_event', result);
  }

  if (responseType === commonTypes.NOTIFY) {
    io.sockets.in(space_id).emit('zinno_event', result);
  }
};

exports.exportEmitSocket = ({ socket_id, space_id, responseType, result }) => {
  if (
    responseType === commonTypes.RESPONSE ||
    responseType === commonTypes.DELIVER
  ) {
    io.in(socket_id).emit('zinno_event', result);
  }

  if (responseType === commonTypes.NOTIFY) {
    io.sockets.in(space_id).emit('zinno_event', result);
  }
};

exports.banSpaceUser = (space_id, user_id) => {
  io.sockets.in(space_id).emit('zinno_event', [
    {
      transaction_id: uuidv4(),
      option: {},
      type: commonTypes.NOTIFY,
      sender_id: commonTypes.SERVER_ID,
      event: commonTypes.USER_SPACE_EXIT,
      data: {
        type: 'exit',
        id: user_id,
      },
    },
  ]);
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
  //test ping
  socket.on('test_ping', async (event) => {
    const { id, data, timestamp } = event;
    logger.info('ping user:' + socket.user_id);
    io.in(socket.id).emit('test_ping', {
      id: id,
      timestamp: timestamp,
      data: data,
    });
  });

  socket.on('zinno_event', async (transactions) => {
    let responses = [];
    let notifies = [];

    await Promise.all(
      transactions.map(async (transaction) => {
        console.log(transaction);
        if (transaction.type === commonTypes.DELIVER) {
          const user = findUser(socket.space_id, transaction.option.target_id);
          responses.push({
            target_id: user.socketID,
            data: transaction,
          });
        } else if (transaction.type === commonTypes.REQUEST) {
          if (transaction.event === commonTypes.SPACE_JOIN) {
            const { space_id, user_id } = transaction.data;

            if (transaction.event === commonTypes.PLAY) {
              const now = new Date();
              if (!transaction.data.control_data.data.isPlay)
                console.log(
                  `${
                    now.toLocaleString() + '.' + now.getMilliseconds()
                  } - [2]. pause 버튼 클릭`
                );
            }

            // const user = findUser(space_id, user_id);
            // if (user) {
            //   responses.push({
            //     target_id: socket.id,
            //     data: {
            //       ...transaction,
            //       type: commonTypes.RESPONSE,
            //       sender_id: commonTypes.SERVER_ID,
            //       event: commonTypes.SPACE_JOINED,
            //       data: {
            //         type: 'join_sync_data',
            //         is_success: false,
            //         message: 'You are connected.',
            //         space_id: space_id,
            //       },
            //     },
            //   });
            //   return;
            // }

            const results = await spaceProcessor.spaceJoin(
              space_id,
              transaction.data
            );
            if (results[commonTypes.SPACE_JOINED].is_success) {
              socket.space_id = space_id;
              socket.user_id = user_id;

              const currentUser = results[
                commonTypes.SPACE_JOINED
              ].space.users.find((element) => element.user_id === user_id);
              socket.module_name = currentUser.module_name;

              // room join
              socket.join(space_id);
              joinUser(
                space_id,
                user_id,
                socket.id,
                currentUser.has_control ? currentUser.has_control : false
              );

              let memos =
                spaces[space_id] && spaces[space_id]['memos']
                  ? spaces[space_id]['memos']
                  : [];
              memos = memos.sort(function (a, b) {
                return new Date(b.time_created) - new Date(a.time_created);
              });

              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.SPACE_JOINED,
                  data: {
                    ...results[commonTypes.SPACE_JOINED],
                    space: {
                      ...results[commonTypes.SPACE_JOINED].space,
                      memos,
                    },
                  },
                },
              });

              if (results[commonTypes.USER_CONTENT_ACTIVATE])
                responses.push({
                  target_id: socket.id,
                  data: {
                    ...transaction,
                    type: commonTypes.RESPONSE,
                    sender_id: commonTypes.SERVER_ID,
                    event: commonTypes.USER_CONTENT_ACTIVATE,
                    data: results[commonTypes.USER_CONTENT_ACTIVATE],
                  },
                });
            } else {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.SPACE_JOINED,
                  data: results[commonTypes.SPACE_JOINED],
                },
              });
            }
          }

          if (transaction.event === commonTypes.SPACE_EXIT) {
            const results = await spaceProcessor.spaceExit(
              transaction.data.space_id,
              transaction.data.id
            );

            if (results[commonTypes.SPACE_EXITTED].is_success) {
              logger.info(
                `user (${transaction.data.id}) exited space : ${transaction.data.space_id}`
              );

              notifies.push({
                ...transaction,
                type: commonTypes.NOTIFY,
                sender_id: commonTypes.SERVER_ID,
                event: commonTypes.USER_SPACE_EXIT,
                data: results[commonTypes.USER_SPACE_EXIT],
              });

              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.SPACE_EXITTED,
                  data: {
                    ...results[commonTypes.SPACE_EXITTED],
                  },
                },
              });
            } else {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.SPACE_EXITTED,
                  data: results[commonTypes.SPACE_EXITTED],
                },
              });
            }
          }

          if (transaction.event === commonTypes.SPACE_CLOSE) {
            const results = await spaceProcessor.spaceClose(
              transaction.data.space_id,
              socket.user_id,
              true
            );

            if (results[commonTypes.SPACE_CLOSED].is_success) {
              logger.info(`space closed: ${transaction.data.space_id}`);

              notifies.push({
                ...transaction,
                type: commonTypes.NOTIFY,
                sender_id: commonTypes.SERVER_ID,
                event: commonTypes.USER_SPACE_CLOSE,
                data: results[commonTypes.USER_SPACE_CLOSE],
              });

              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.SPACE_CLOSED,
                  data: {
                    ...results[commonTypes.SPACE_CLOSED],
                  },
                },
              });
            } else {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.SPACE_CLOSED,
                  data: results[commonTypes.SPACE_CLOSED],
                },
              });
            }
          }

          if (transaction.event === commonTypes.CONTENT_OPEN) {
            const results = await spaceContentProcessor.spaceContentOpen(
              socket.space_id,
              socket.user_id,
              transaction.data
            );
            if (results[commonTypes.CONTENT_OPENED].is_success) {
              notifies.push({
                ...transaction,
                type: commonTypes.NOTIFY,
                sender_id: commonTypes.SERVER_ID,
                event: commonTypes.USER_CONTENT_OPEN,
                data: results[commonTypes.USER_CONTENT_OPEN],
              });

              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.CONTENT_OPENED,
                  data: {
                    ...results[commonTypes.CONTENT_OPENED],
                  },
                },
              });
            } else {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.CONTENT_OPENED,
                  data: results[commonTypes.CONTENT_OPENED],
                },
              });
            }
          }

          if (transaction.event === commonTypes.CAM_OPEN) {
            const results = await spaceContentProcessor.spaceCamOpen(
              socket.space_id,
              socket.user_id,
              socket.module_name,
              transaction.data
            );
            if (results[commonTypes.CAM_OPENED].is_success) {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.CAM_OPENED,
                  data: results[commonTypes.CAM_OPENED],
                },
              });

              notifies.push({
                ...transaction,
                type: commonTypes.NOTIFY,
                sender_id: commonTypes.SERVER_ID,
                event: commonTypes.USER_CAM_OPEN,
                data: results[commonTypes.USER_CAM_OPEN],
              });
            } else {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.CAM_OPENED,
                  data: results[commonTypes.CAM_OPENED],
                },
              });
            }
          }

          if (transaction.event === commonTypes.SCREEN_SHARE) {
            const results = await spaceContentProcessor.spaceScreenShare(
              socket.space_id,
              socket.user_id,
              socket.module_name,
              transaction.data
            );
            if (results[commonTypes.SCREEN_SHARED].is_success) {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.SCREEN_SHARED,
                  data: results[commonTypes.SCREEN_SHARED],
                },
              });

              notifies.push({
                ...transaction,
                type: commonTypes.NOTIFY,
                sender_id: commonTypes.SERVER_ID,
                event: commonTypes.USER_SCREEN_SHARE,
                data: results[commonTypes.USER_SCREEN_SHARE],
              });
            } else {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.SCREEN_SHARED,
                  data: results[commonTypes.SCREEN_SHARED],
                },
              });
            }
          }

          if (transaction.event === commonTypes.CONTENT_ACTIVATE) {
            const results = await spaceContentProcessor.spaceContentActivate(
              transaction.data
            );
            if (results[commonTypes.CONTENT_ACTIVATED].is_success) {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.CONTENT_ACTIVATED,
                  data: results[commonTypes.CONTENT_ACTIVATED],
                },
              });

              const user = findUser(
                transaction.data.space_id,
                transaction.sender_id
              );
              const data = {
                ...transaction,
                type: commonTypes.NOTIFY,
                sender_id: commonTypes.SERVER_ID,
                event: commonTypes.USER_CONTENT_ACTIVATE,
                data: {
                  ...results[commonTypes.USER_CONTENT_ACTIVATE],
                },
              };

              if (user && user.hasControl === true) {
                notifies.push(data);
              } else {
                responses.push({
                  target_id: socket.id,
                  data: {
                    ...data,
                    type: commonTypes.RESPONSE,
                  },
                });
              }
            } else {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.CONTENT_ACTIVATED,
                  data: results[commonTypes.CONTENT_ACTIVATED],
                },
              });
            }
          }

          if (transaction.event === commonTypes.CONTROL_TAKE) {
            const results = await spaceProcessor.spaceTakeControl(
              socket.space_id,
              socket.user_id
            );

            if (results.giver.rows.length > 0)
              updateUserControl(
                socket.space_id,
                results.giver.rows[0].user_id,
                false
              );

            updateUserControl(
              socket.space_id,
              results[commonTypes.USER_CONTROL_TAKE].target.user_id,
              true
            );

            if (results[commonTypes.CONTROL_TAKEN].is_success) {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.CONTROL_TAKEN,
                  data: results[commonTypes.CONTROL_TAKEN],
                },
              });

              notifies.push({
                ...transaction,
                type: commonTypes.NOTIFY,
                sender_id: commonTypes.SERVER_ID,
                event: commonTypes.USER_CONTROL_TAKE,
                data: {
                  ...results[commonTypes.USER_CONTROL_TAKE],
                },
              });
            } else {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.USER_CONTROL_TAKE,
                  data: {
                    ...transaction,
                    sender_id: commonTypes.SERVER_ID,
                    event: commonTypes.CONTROL_TAKEN,
                    data: results[commonTypes.CONTROL_TAKEN],
                  },
                },
              });
            }
          }

          if (transaction.event === commonTypes.CONTENT_CLOSE) {
            const results = await spaceContentProcessor.spaceContentClose(
              socket.user_id,
              transaction.data
            );
            if (results[commonTypes.CONTENT_CLOSED].is_success) {
              notifies.push({
                ...transaction,
                type: commonTypes.NOTIFY,
                sender_id: commonTypes.SERVER_ID,
                event: commonTypes.USER_CONTENT_CLOSE,
                data: results[commonTypes.USER_CONTENT_CLOSE],
              });

              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.CONTENT_CLOSED,
                  data: {
                    ...results[commonTypes.CONTENT_CLOSED],
                  },
                },
              });
            } else {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.CONTENT_CLOSED,
                  data: results[commonTypes.CONTENT_CLOSED],
                },
              });
            }
          }

          if (transaction.event === commonTypes.USER_INVITE) {
            const results = await spaceProcessor.spaceInviteUser(
              transaction.data.space_id,
              transaction.data.id,
              transaction.data.users
            );

            if (results[commonTypes.USER_INVITED].is_success) {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.USER_INVITED,
                  data: {
                    ...results[commonTypes.USER_INVITED],
                  },
                },
              });
            } else {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.USER_INVITED,
                  data: results[commonTypes.USER_INVITED],
                },
              });
            }
          }

          if (transaction.event === commonTypes.MEMO_ADD) {
            const results = await spaceProcessor.spaceMemo(
              transaction.data,
              socket.user_id
            );
            if (results[commonTypes.MEMO_ADDED].is_success) {
              spaces[transaction.data.space_id]['memos'] = [
                ...spaces[transaction.data.space_id]['memos'],
                results[commonTypes.USER_MEMO_ADD].memo_data,
              ];

              notifies.push({
                ...transaction,
                type: commonTypes.NOTIFY,
                sender_id: commonTypes.SERVER_ID,
                event: commonTypes.USER_MEMO_ADD,
                data: results[commonTypes.USER_MEMO_ADD],
              });

              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.MEMO_ADDED,
                  data: {
                    ...results[commonTypes.MEMO_ADDED],
                  },
                },
              });
            } else {
              responses.push({
                target_id: socket.id,
                data: {
                  ...transaction,
                  type: commonTypes.RESPONSE,
                  sender_id: commonTypes.SERVER_ID,
                  event: commonTypes.MEMO_ADDED,
                  data: results[commonTypes.MEMO_ADDED],
                },
              });
            }
          }
        } else if (
          transaction.type === commonTypes.BROADCAST ||
          transaction.type === commonTypes.BROADCAST_SIMPLE
        ) {
          if (
            transaction.event === commonTypes.MARKUP_LINE ||
            transaction.event === commonTypes.MARKUP_TEXT
          ) {
            if (transaction.data.markup_data === null) return;
            await spaceContentProcessor.spaceContentAddMarkup(
              transaction.data.markup_data
            );
          }

          if (transaction.event === commonTypes.MARKUP_REMOVE) {
            await spaceContentProcessor.spaceContentRemove(
              transaction.data.markup_data
            );
          }

          if (transaction.event === commonTypes.MARKUP_REMOVE_ALL) {
            await spaceContentProcessor.spaceContentRemoveAllMarkup(
              transaction.data.markup_data
            );
          }

          if (
            transaction.event === commonTypes.ZOOM ||
            transaction.event === commonTypes.PAN ||
            transaction.event === commonTypes.PLAY ||
            transaction.event === commonTypes.TIMELINE ||
            transaction.event === commonTypes.MARKUP_PLAY
          ) {
            await spaceContentProcessor.spaceContentAddControl(
              transaction.data.control_data
            );
          }

          if (transaction.event === commonTypes.PLAY) {
            const now = new Date();
            if (!transaction.data.control_data.data.isPlay) {
              console.log(
                `${
                  now.toLocaleString() + '.' + now.getMilliseconds()
                } - [3]. pause 버튼 클릭`
              );
              if (transaction.data.control_data.data.url) {
                console.log(
                  `${
                    now.toLocaleString() + '.' + now.getMilliseconds()
                  } - [10]. url broadcast`
                );
              }
            }
          }

          notifies.push(transaction);
        }
      })
    );

    for (let i = 0; i < responses.length; i++) {
      emitSocket({
        socket_id: responses[i].target_id,
        responseType: responses[i].data.type,
        result: [responses[i].data],
      });
    }

    if (notifies.length > 0)
      emitSocket({
        space_id: socket.space_id,
        responseType: commonTypes.NOTIFY,
        result: notifies,
      });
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
