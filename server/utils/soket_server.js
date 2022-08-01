const express = require("express");
const { createServer } = require("http");
const { Server } = require("socket.io");
const app = express();
const httpServer = createServer(app);
const io = new Server();
const onlineUser = [];
const query = require("../query");
const { randomColor } = require("../utils/random_string");
const storage = require("../utils/storage");
const logger = require("./logger")("socket_server.js");
const getExtension = require("../utils/get_extension");
const { content } = require("googleapis/build/src/apis/content");
const userGarbageCollector = require("../utils/user_garbage_collector")(
  onlineUser
);

io.attach(httpServer, {
  path: "/socket.io",
  pingInterval: 10000,
  pingTimeout: 10000,
  cookie: false,
});

// space 참가
io.on("connection", (socket) => {
  socket.on("space_join", async (data) => {
    const { space_id, user_id } = data;

    try {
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

      const is_delete =
        current_user !== undefined
          ? (current_user.is_company_admin &&
              current_user.company_id == space.rows[0].company_id) ||
            current_user.is_system_admin ||
            space.rows[0].user_id == current_user.id
          : false;

      // 2. room join
      socket.join(space.rows[0].id);

      // 3. 접속요청자 데이터 동기화(접속요청자 정보만 제외한 데이터)
      io.in(socket.id).emit("command", {
        type: "join_sync_data",
        space: {
          ...space.rows[0],
          users: users.rows.filter((element) => element.user_id !== user_id),
          contents: contents.rows,
          is_delete: is_delete,
        },
      });

      // 4. space 접속한 유저 데이터 동기화(접속자 정보만)
      io.sockets.in(space.rows[0].id).emit("command", {
        type: "join",
        user: current_user,
      });

      if (contents.rows && contents.rows.length > 0) {
        const last_use_content = contents.rows.reduce(function (prev, current) {
          return prev.last_time_use > current.last_time_use ? prev : current;
        });

        const idx = contents.rows.findIndex(
          (element) => element.id == last_use_content.id
        );

        returnContentActivate(
          socket.id,
          contents.rows[idx].id,
          contents.rows[idx].controls,
          contents.rows[idx].markups
        );
      }
      onlineUser.push({
        user_id: user_id,
        space_id: space_id,
        socket_id: socket.id,
        has_control: current_user.has_control
          ? current_user.has_control
          : false,
      });

      //chat 이벤트 생성
      socket.on("message", async (event) => {
        const { user_id, message } = event;

        io.sockets.in(space.rows[0].id).emit("message", {
          user_id: user_id,
          message: message,
        });
      });

      //1:1 chat 이벤트 생성
      socket.on("private_message", async (event) => {
        const { user_id, message } = event;

        io.in(
          onlineUser.find((element) => element.user_id === user_id).socket_id
        ).emit("private_message", {
          user_id: user_id,
          message: message,
        });
      });

      //contents control 이벤트 생성
      socket.on("content_control", async (event) => {
        const { type, control_data } = event;

        await query.update_last_use_content(control_data.content_id);
        let control = null;
        switch (type) {
          case "add_control":
            control = await query.insert_content_cotrol(
              control_data.content_id,
              control_data.mode,
              control_data.data
            );
            io.sockets.in(space.rows[0].id).emit("content_control", {
              type: type,
              control_data: {
                content_id: control.rows[0].space_content_id,
                mode: control.rows[0].mode,
                data: control.rows[0].data,
              },
            });
            break;

          case "update_control":
            control = await query.update_content_cotrol(
              control_data.content_id,
              control_data.mode,
              control_data.data
            );

            if (
              control_data.mode === "timeline" &&
              control_data.mode.state === "playing"
            )
              return;

            io.sockets.in(space.rows[0].id).emit("content_control", {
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
      socket.on("content_markup", async (event) => {
        const { type, markup_data } = event;

        await query.update_last_use_content(markup_data.content_id);
        let markup = null;
        switch (type) {
          case "add_markup":
            markup = await query.upsert_content_markup(
              markup_data.id,
              markup_data.content_id,
              markup_data.mode,
              markup_data.attribute,
              markup_data.data
            );
            break;

          case "update_markup":
            markup = await query.upsert_content_markup(
              markup_data.id,
              markup_data.content_id,
              markup_data.mode,
              markup_data.attribute,
              markup_data.data
            );
            break;

          case "remove_markup":
            markup = await query.remove_content_markup(markup_data.id);
            break;

          case "clean_markup":
            markup = await query.delete_content_markups(markup_data.content_id);
            break;
        }

        io.sockets.in(space.rows[0].id).emit("content_markup", {
          type: type,
          markup_data: markup_data,
        });
      });

      // space 나가기
      socket.on("disconnect", async (reason) => {
        
        console.log('disconnect user:' + JSON.stringify(onlineUser.find(element=>element.socket_id===socket.id)))
        await query.update_space_user_time_disconnect(space_id, user_id);
      });
    } catch (error) {
      logger.error(`Error socket: ${error}`);
    }
  });
});

exports.exitUser = async (space_id, user_id) => {
  const idx = onlineUser.findIndex(
    (element) => element.space_id === space_id && element.user_id === user_id
  );

  if (idx >= 0) {
    io.in(onlineUser[idx].socket_id).socketsLeave(onlineUser[idx].space_id);
    io.sockets.in(space_id).emit("command", {
      type: "exit",
      id: user_id,
    });
    onlineUser.splice(idx, 1);
  }
};

exports.openContent = async (space_id, space_content, user_id) => {
  io.sockets.in(space_id).emit("content_control", {
    type: "open_content",
    content: {
      ...space_content,
      user_id: user_id,
    },
  });
};

exports.requestOpenContents = async (
  space_id,
  user_id,
  resource_id,
  target_user_id
) => {
  const user = onlineUser.filter(
    (element) =>
      element.user_id === target_user_id && element.space_id === space_id
  );
  user.map((element) => {
    io.in(element.socket_id).emit("content_control", {
      type: "request_open_content",
      resource_id: resource_id,
    });
  });
};

exports.activateContents = async (space_id, user_id, id, controls, markups) => {
  const user = onlineUser.find(
    (element) => element.space_id === space_id && element.user_id === user_id
  );
  try {
    if (user && user.hasOwnProperty("has_control") && user.has_control) {
      io.sockets.in(space_id).emit("content_control", {
        type: "activate_content",
        id: id,
        controls: controls,
        markups: markups,
      });
      return;
    }

    returnContentActivate(user.socket_id, id, controls, markups);
  } catch (e) {
    logger.error(e.message);
  }
};

const returnContentActivate = (socket_id, id, controls, markups) => {
  console.log("user" + socket_id);
  io.in(socket_id).emit("content_control", {
    type: "activate_content",
    id: id,
    controls: controls,
    markups: markups,
  });
};

exports.closeContents = async (space_id, id, user_id) => {
  io.sockets.in(space_id).emit("content_control", {
    type: "close_content",
    id: id,
  });
};

exports.closeRoom = async (space_id, user_id) => {
  io.sockets.in(space_id).emit("command", {
    type: "close_space",
  });
  io.socketsLeave(space_id);
};

exports.banUser = async (space_id, user_id) => {
  const socket_id = onlineUser.find(
    (element) => element.space_id == space_id && element.user_id == user_id
  ).socket_id;
  io.sockets.in(space_id).emit("command", {
    type: "space_ban_user",
    user_id: user_id,
  });
  io.in(socket_id).socketsLeave(space_id);
};

exports.takeControlUser = async (space_id, giver, receiver) => {
  try {
    let giverUser = null;
    let receiverUser = null;
    if (giver) {
      giverUser = onlineUser.find(
        (element) =>
          element.user_id === giver.user_id && element.space_id === space_id
      );

      if (giverUser) {
        const giverIdx = onlineUser.findIndex(
          (element) => element.user_id === giver.user_id
        );
        giverUser.has_control = false;
        onlineUser.splice(giverIdx, 1, giverUser);
      }
    }

    if (receiver) {
      receiverUser = onlineUser.find(
        (element) =>
          element.user_id === receiver.user_id && element.space_id === space_id
      );
      if (receiverUser) {
        const receiverIdx = onlineUser.findIndex(
          (element) => element.user_id === receiver.user_id
        );

        receiverUser.has_control = true;

        onlineUser.splice(receiverIdx, 1, receiverUser);
      }
    }
  } catch (e) {
    logger.error(e.message);
  }

  io.sockets.in(space_id).emit("content_master", {
    type: "take_control",
    target: receiver,
  });
};

httpServer.listen(4000, () => {
  logger.info(`Socket server listening on port: 4000`);
});
