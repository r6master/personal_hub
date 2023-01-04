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
const query = require('../query');
const storage = require('../utils/storage');
const logger = require('./logger')('socket_server.js');
const getExtension = require('../utils/get_extension');
const apiFilter = require('../utils/api_filter');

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
const userGarbageCollector = require('../utils/user_garbage_collector')();

io.attach(httpServer, {
  path: '/socket.io',
  pingInterval: 10000,
  pingTimeout: 1000 * 60 * 60,
  cookie: false,
});

// space 참가
io.on('connection', (socket) => {
  socket.on('space_join', async (data) => {
    const {
      space_id,
      user_id
    } = data;

    console.log('socket space join')

    const module_id = await query.get_space_user_module_id(user_id);

    try {
      await query.insert_user_space(
        space_id,
        user_id,
        true,
        false,
        false,
        module_id.rows[0].id
      );

      // 1. address에 해당하는 최신 접속정보 호출
      const space = await query.get_space_by_space_id(space_id);
      const users = await query.get_space_users(space_id);

      // 1-1. convert user's profile_image url to real address || randomColor
      await Promise.all(
        users.rows.map(async (element) => {
          if (element.profile_url !== null) {
            element.profile_url = await storage.convertResourceAddress(
              element.profile_url
            );
          }
        })
      );

      const contents = await query.get_space_contents(space_id);
      const contents_markup = await query.get_space_contents_markup(space_id);
      const contents_control = await query.get_space_contents_control(space_id);

      await Promise.all(
        contents.rows.map(async (element) => {
          switch (element.type) {
            case 'bundle':
              const content = await query.get_bundle_content(
                element.resource_id
              );
              element.title = content.rows[0].title;
              element.description = content.rows[0].description;
              let resources = [];
              const resource_list = await query.get_sub_resource_list(
                element.resource_id
              );
              await Promise.all(
                resource_list.rows.map(async (element) => {
                  resources.push({
                    id: element.id,
                    name: element.name,
                    type: element.type,
                    description: element.description,
                    info: {
                      size: element.size,
                    },
                  });
                })
              );

              element.data = {
                'sub-resources': resources,
              };
              break;

            case 'video':
              let chapters = [];
              const chapter = await query.get_video_chapter_list(
                element.resource_id
              );
              for (let i = 0; i < chapter.rows.length; i++) {
                const keywords = await query.get_video_chapter_keywords(
                  chapter.rows[i].id
                );
                if (chapter.rows[i].thumbnail_url !== null) {
                  chapter.rows[i].thumbnail_url =
                    await storage.convertResourceAddress(
                      chapter.rows[i].thumbnail_url
                    );
                }
                chapters.push({
                  id: chapter.rows[i].id,
                  timestamp: chapter.rows[i].time,
                  title: chapter.rows[i].title,
                  description: chapter.rows[i].description,
                  info: {
                    keywords: keywords.rows.map((row) => row.keyword),
                    thumbnail_url: chapter.rows[i].thumbnail_url,
                  },
                });
              }

              element.data = {
                chapters: chapters,
              };
              break;
          }

          const markups = contents_markup.rows
            .filter((item) => item.content_id === element.id)
            .map((element) => {
              return JSON.stringify(element);
            });

          const controls = contents_control.rows
            .filter((item) => item.content_id === element.id)
            .map((element) => {
              return JSON.stringify(element);
            });

          if (element.url !== null) {
            element.extension = getExtension(element.url);
            element.url = await storage.convertResourceAddress(element.url);
          }

          if (element.thumbnail_url !== null) {
            element.thumbnail_url = await storage.convertResourceAddress(
              element.thumbnail_url
            );
          }

          element.markups = markups;
          element.controls = controls;
        })
      );

      const current_user = users.rows.find(
        (element) => element.user_id === user_id
      );

      if (current_user === null) return;

      if (space.rows.length > 0) {
        socket.user_id = user_id;
        socket.module_name = current_user.module_name;

        // 2. room join
        socket.join(space.rows[0].id);
      } else {
        io.in(socket.id).emit('command', {
          type: 'join_sync_data',
          is_success: false,
          space_id: space_id,
        });
        return;
      }

      let memos =
        spaces[space_id] && spaces[space_id]['memos'] ?
        spaces[space_id]['memos'] : [];
      memos = memos.sort(function (a, b) {
        return new Date(b.time_created) - new Date(a.time_created);
      });

      // 3. 접속요청자 데이터 동기화(접속요청자 정보만 제외한 데이터)
      io.in(socket.id).emit('command', {
        type: 'join_sync_data',
        is_success: true,
        space_id: space_id,
        messsage: '',
        space: {
          ...space.rows[0],
          users: users.rows.filter((element) => element.user_id !== user_id),
          contents: contents.rows,
          memos: memos,
        },
      });

      // 4. space 접속한 유저 데이터 동기화(접속자 정보만)
      io.sockets.in(space.rows[0].id).emit('command', {
        type: 'join',
        user: current_user,
      });

      if (contents.rows && contents.rows.length > 0) {
        const last_use_content = contents.rows.reduce(function (prev, current) {
          return prev.last_time_use > current.last_time_use ? prev : current;
        });

        const idx = contents.rows.findIndex(
          (element) => element.id == last_use_content.id
        );

        io.in(socket.id).emit('content_control', {
          type: 'activate_content',
          id: contents.rows[idx].id,
          controls: contents.rows[idx].controls,
          markups: contents.rows[idx].markups,
        });
      }
      joinUser(
        space_id,
        user_id,
        socket.id,
        current_user.has_control ? current_user.has_control : false
      );

      //chat 이벤트 생성
      socket.on('message', async (event) => {
        const {
          user_id,
          message
        } = event;

        io.sockets.in(space.rows[0].id).emit('message', {
          user_id: user_id,
          message: message,
        });
      });

      //1:1 chat 이벤트 생성
      socket.on('private_message', async (event) => {
        const {
          space_id,
          user_id,
          message
        } = event;

        io.in(findUser(space_id, user_id).socketID).emit('private_message', {
          user_id: user_id,
          message: message,
        });
      });

      //contents control 이벤트 생성
      socket.on('content_control', async (event) => {
        const {
          type,
          control_data
        } = event;

        await query.update_last_use_content(control_data.content_id);
        let control = null;
        switch (type) {
          case 'add_control':
            control = await query.insert_content_cotrol(
              control_data.content_id,
              control_data.mode,
              control_data.data
            );
            io.sockets.in(space.rows[0].id).emit('content_control', {
              type: type,
              control_data: {
                content_id: control.rows[0].space_content_id,
                mode: control.rows[0].mode,
                data: control.rows[0].data,
              },
            });
            break;

          case 'update_control':
            control = await query.insert_content_cotrol(
              control_data.content_id,
              control_data.mode,
              control_data.data
            );

            if (
              control_data.mode === 'timeline' &&
              control_data.mode.state === 'playing'
            )
              return;

            io.sockets.in(space.rows[0].id).emit('content_control', {
              type: type,
              control_data: {
                content_id: control.rows[0].space_content_id,
                mode: control.rows[0].mode,
                data: control.rows[0].data,
              },
            });
            break;
        }
      });

      //contents markup 이벤트 생성
      socket.on('content_markup', async (event) => {
        const {
          type,
          markup_data,
          target_id
        } = event;

        if(markup_data) await query.update_last_use_content(markup_data.content_id);
 
        let markup = null;
        switch (type) {
          case 'add_markup': 
            markup = await query.upsert_content_markup(
              markup_data.id,
              markup_data.content_id,
              markup_data.mode,
              markup_data.attribute,
              markup_data.data
            );
            break;

          case 'update_markup':
            markup = await query.upsert_content_markup(
              markup_data.id,
              markup_data.content_id,
              markup_data.mode,
              markup_data.attribute,
              markup_data.data
            );
            break;

          case 'remove_markup':
            markup = await query.remove_content_markup(markup_data.id);
            break;

          case 'clean_markup':
            markup = await query.delete_content_markups(markup_data.content_id);
            break;

          case 'clean_2d_markup':
            markup = await query.delete_content_markups(markup_data.content_id);
            break;
        }

        if(target_id){
          const user = findUser(space_id, target_id);
          io.in(user.socketID).emit('content_markup', event);
        }
        else{
          io.sockets.in(space.rows[0].id).emit('content_markup', event);
        }
      });

      //test ping
      socket.on('test_ping', async (event) => {
        const {
          id,
          data,
          timestamp
        } = event;
        logger.info('ping user:' + user_id);
        io.in(socket.id).emit('test_ping', {
          id: id,
          timestamp: timestamp,
          data: data,
        });
      });

      socket.on('request', async (data) => {
        let {
          type,
          transaction_id,
          space_id,
          id,
          resource_id,
          option,
        } = data;

        let result = {};
        try {
          switch (type) {
            case 'space_control_take': {
              //1. space user DB update
              let giver = await query.get_has_control_user_by_space_id(
                space_id
              );

              if (giver.rows.length > 0)
                giver = await query.update_space_user_by_has_control_user_id(
                  false,
                  giver.rows[0].user_id
                );

              const receiver =
                await query.update_space_user_by_has_control_user_id(
                  true,
                  socket.user_id
                );

              // 2. space 주소가져오기
              takeControlUser(space_id, giver.rows[0], receiver.rows[0]);

              //3. response data
              result = {
                transaction_id: transaction_id,
                is_success: true,
                message: null,
              };
            }
            break;
          case 'space_content_activate': {
            const space_contents_control =
              await query.get_space_content_controls(id);
            const space_content_markups =
              await query.get_space_content_markups(id);

            const arrStrControls = space_contents_control.rows.map(
              (element) => {
                return JSON.stringify(element);
              }
            );

            const arrStrMarkups = space_content_markups.rows.map(
              (element) => {
                return JSON.stringify(element);
              }
            );

            //2. 화면 동기화
            activateContents(
              space_id,
              socket.user_id,
              id,
              arrStrControls,
              arrStrMarkups
            );

            //3. 마지막 사용시간 저장
            await query.update_last_use_content(id);

            //4. response data
            result = {
              is_success: true,
              result: {
                id: id,
                markups: arrStrMarkups,
                controls: arrStrControls,
              },
              message: 'Activate content',
            };
          }

          break;

          case 'content_open': {
            option = apiFilter.validateJSON(option);

            const resource = await query.get_resource_data_by_id(
              resource_id
            );
            let space_content = null;
            if (resource.rows.length === 0) {
              space_content = await query.add_space_bundle_content(
                space_id,
                socket.user_id,
                resource_id,
                option
              );
            } else {
              space_content = await query.add_space_content(
                space_id,
                socket.user_id,
                resource_id,
                option
              );
            }

            const space_content_markups =
              await query.get_space_content_markups(
                space_content.rows[0].id
              );

            await Promise.all(
              space_content.rows.map(async (element) => {
                if (element.url) {
                  element.extension = getExtension(element.url);
                  element.url = await storage.convertResourceAddress(
                    element.url
                  );
                }

                switch (element.type) {
                  case 'bundle':
                    let resources = [];
                    const resource_list = await query.get_sub_resource_list(
                      resource_id
                    );
                    await Promise.all(
                      resource_list.rows.map(async (element) => {
                        resources.push({
                          id: element.id,
                          name: element.name,
                          type: element.type,
                          description: element.description,
                          info: {
                            size: element.size,
                          },
                        });
                      })
                    );

                    element.data = {
                      'sub-resources': resources,
                    };
                    break;

                  case 'video':
                    let chapters = [];
                    const chapter = await query.get_video_chapter_list(
                      element.resource_id
                    );
                    for (let i = 0; i < chapter.rows.length; i++) {
                      const keywords =
                        await query.get_video_chapter_keywords(
                          chapter.rows[i].id
                        );
                      if (chapter.rows[i].thumbnail_url !== null) {
                        chapter.rows[i].thumbnail_url =
                          await storage.convertResourceAddress(
                            chapter.rows[i].thumbnail_url
                          );
                      }
                      chapters.push({
                        id: chapter.rows[i].id,
                        timestamp: chapter.rows[i].time,
                        title: chapter.rows[i].title,
                        description: chapter.rows[i].description,
                        info: {
                          keywords: keywords.rows.map((row) => row.keyword),
                          thumbnail_url: chapter.rows[i].thumbnail_url,
                        },
                      });
                    }

                    element.data = {
                      chapters: chapters,
                    };
                    break;
                }

                element.markups = space_content_markups.rows;
              })
            );

            // 3. 화면 동기화
            openContent(space_id, space_content.rows[0], socket.user_id);

            // 4. contents open history 저장
            await query.upsert_content_history(
              space_content.rows[0].id,
              new Date().toUTCString(),
              null
            );

            //3. response data
            result = {
              transaction_id: transaction_id,
              is_success: true,
              message: 'Content open success',
            };
          }
          break;

          case 'ar_cam_open': {
            // 1. DB 데이터 저장
            const content = await query.add_space_ar_camera(
              space_id,
              socket.user_id,
              'camera',
              option
            );

            // 2. 화면 동기화
            openContent(
              space_id, {
                ...content.rows[0],
                module_name: socket.module_name,
              },
              socket.user_id
            );

            // 4. ar camera open history 저장
            await query.upsert_content_history(
              content.rows[0].id,
              new Date().toUTCString(),
              null
            );

            //5. response data
            result = {
              transaction_id: transaction_id,
              is_success: true,
              message: `Cam open success`,
            };
          }
          break;
          }
        } catch (error) {
          logger.error(`Error socket: ${error.message}`);
          result = {
            transaction_id: transaction_id,
            is_success: false,
            message: `[${type} Error]: ${error.message}`,
          };
        } finally {
          io.in(socket.id).emit('response', result);
        }
      });

      socket.on('disconnect', async (event, reason) => {
        logger.info('disconnect user:' + user_id);
        socket.user_id = null;
        await query.update_space_user_time_disconnect(space_id, user_id);
      });
    } catch (error) {
      logger.error(`Error socket: ${error.message}`);
      io.in(socket.id).emit('command', {
        type: 'join_sync_data',
        is_success: false,
        space_id: space_id,
        messsage: error.message,
      });
    }
  });
});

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

const takeControlUser = async (space_id, giver, receiver) => {
  try {
    updateUserControl(space_id, giver.user_id, false);
    updateUserControl(space_id, receiver.user_id, true);

    io.sockets.in(space_id).emit('content_master', {
      type: 'take_control',
      target: receiver,
    });
  } catch (error) {
    logger.error(error.message);
  }
};

const openContent = async (space_id, space_content, user_id) => {
  io.sockets.in(space_id).emit('content_control', {
    type: 'open_content',
    content: {
      ...space_content,
      user_id: user_id,
    },
  });
};

const activateContents = async (space_id, user_id, id, controls, markups) => {
  try {
    const user = findUser(space_id, user_id);

    if (user.hasControl === true) {
      io.sockets.in(space_id).emit('content_control', {
        type: 'activate_content',
        id: id,
        controls: controls,
        markups: markups,
      });
      return;
    }

    io.in(user.socketID).emit('content_control', {
      type: 'activate_content',
      id: id,
      controls: controls,
      markups: markups,
    });
  } catch (error) {
    logger.error(error.message);
  }
};

exports.exitUser = async (spaceID, userID) => {
  try {
    io.sockets.in(spaceID).emit('command', {
      type: 'exit',
      id: userID,
    });

    if (spaces[spaceID] && spaces[spaceID][userID]) {
      io.in(spaces[spaceID][userID].socket_id).socketsLeave(spaceID);
      delete spaces[spaceID][userID];
    }

    logger.info(`user (${userID}) exited space : ${spaceID}`);
  } catch (error) {
    if (!spaces[spaceID]) {
      logger.error(`failed to find space address : ${spaceID}`);
    } else if (!spaces[spaceID][userID]) {
      logger.error(`failed to find user information : ${userID}`);
    } else {
      logger.error(error.message);
    }
  }
};

exports.openContent = async (space_id, space_content, user_id) => {
  io.sockets.in(space_id).emit('content_control', {
    type: 'open_content',
    content: {
      ...space_content,
      user_id: user_id,
    },
  });
};

exports.requestOpenContents = async (space_id, resource_id, target_user_id) => {
  const user = findUser(space_id, target_user_id);

  if (user) {
    io.in(user.socketID).emit('content_control', {
      type: 'request_open_content',
      resource_id: resource_id,
    });
  }
};

exports.activateContents = async (space_id, user_id, id, controls, markups) => {
  try {
    const user = findUser(space_id, user_id);

    if (user.hasControl === true) {
      io.sockets.in(space_id).emit('content_control', {
        type: 'activate_content',
        id: id,
        controls: controls,
        markups: markups,
      });
      return;
    }

    io.in(user.socketID).emit('content_control', {
      type: 'activate_content',
      id: id,
      controls: controls,
      markups: markups,
    });
  } catch (error) {
    logger.error(error.message);
  }
};

exports.closeContents = async (space_id, id) => {
  io.sockets.in(space_id).emit('content_control', {
    type: 'close_content',
    id: id,
  });
};

exports.closeRoom = async (space_id) => {
  delete spaces[space_id];
  io.sockets.in(space_id).emit('command', {
    type: 'close_space',
  });
  io.socketsLeave(space_id);
};

exports.banUser = async (space_id, user_id) => {
  try {
    const user = findUser(space_id, user_id);

    io.sockets.in(space_id).emit('command', {
      type: 'space_ban_user',
      user_id: user_id,
    });
    io.in(user.socketID).socketsLeave(space_id);
  } catch (error) {
    logger.error(error.message);
  }
};

exports.takeControlUser = async (space_id, giver, receiver) => {
  try {
    updateUserControl(space_id, giver.user_id, false);
    updateUserControl(space_id, receiver.user_id, true);

    io.sockets.in(space_id).emit('content_master', {
      type: 'take_control',
      target: receiver,
    });
  } catch (error) {
    logger.error(error.message);
  }
};

exports.addMemo = async (
  space_id,
  user_id,
  first_name,
  last_name,
  profile_url,
  memo_id,
  time_created,
  content_id,
  content_name,
  data
) => {
  try {
    const memo_data = {
      space_id: space_id, // space id , cannot be null
      memo_id: memo_id, // memo id generated , cannot be null
      user_id: user_id, // user registering this memo , if not me, this memo is not modifiable by me. , cannot be null
      first_name: first_name,
      last_name: last_name,
      profile_url: profile_url,
      data: data, // memo data, can be null
      content_id: content_id, // related content , can be null
      content_name: content_name,
      time_created: time_created, // memo timestamp , cannot be null
      closed: false, // always false because closed memo will not be transfered
    };

    io.sockets.in(space_id).emit('memo', {
      type: 'add_memo',
      memo_data: memo_data,
    });

    spaces[space_id]['memos'] = [...spaces[space_id]['memos'], memo_data];
  } catch (error) {
    logger.error(error.message);
  }
};

httpServer.listen(4000, () => {
  logger.info(`Socket server listening on port: 4000`);
});