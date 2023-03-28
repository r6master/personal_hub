const query = require('../query');
const commonTypes = require('../common_types');
const storage = require('../utils/storage');
const getExtension = require('../utils/get_extension');
const notification = require('../utils/notification');
const { encodeAES } = require('../utils/crypto_rsa.js');
const { v4: uuidv4 } = require('uuid');

const spaceJoin = async (space_id, user_id) => {
  try {
    const space_user = await query.get_space_user_by_space_id_user_id(
      space_id,
      user_id
    );

    let user = {
      info: {
        firstName: space_user.rows[0].first_name,
        lastName: space_user.rows[0].last_name,
        email: space_user.rows[0].email,
        profileUrl: await storage.convertResourceAddress(
          space_user.rows[0].profile_url
        ),
      },
      status: {
        networkStream: null,
        speaking: null,
        mute: false,
        videoTrack: null,
        audioTrack: null,
      },
    };

    const result = {
      user,
      has_control: space_user.rows[0].has_control,
    };

    return result;
  } catch (e) {
    console.log(e.message);
  }
};

const spaceTakeControl = async (space_id, user_id) => {
  try {
    let giver = await query.get_has_control_user_by_space_id(space_id);

    if (giver.rows.length > 0)
      giver = await query.update_space_user_by_has_control_user_id(
        false,
        giver.rows[0].user_id
      );

    const receiver = await query.update_space_user_by_has_control_user_id(
      true,
      user_id
    );

    const result = {
      target: receiver.rows[0],
      giver: giver,
    };

    return result;
  } catch (e) {
    return {
      [commonTypes.CONTROL_TAKEN]: {
        is_success: false,
        message: e.message,
      },
    };
  }
};

const spaceClose = async (space_id, user_id, isAccess) => {
  try {
    const space = await query.get_space_info_by_space_id(space_id);

    if (isAccess) {
      const space_user = await query.get_space_user_by_space_id_user_id(
        space_id,
        user_id
      );
      if (space_user.rowCount < 0 || !space_user.rows[0].has_control) {
        return {
          [commonTypes.SPACE_CLOSED]: {
            is_success: false,
            message: 'You do not have permission to delete.',
          },
        };
      }
    } else {
      const user = await query.get_user_by_value('id', user_id);
      if (
        space.rows.length < 0 ||
        user.rows.length < 0 ||
        (space.rows[0].creator_id !== user_id &&
          !user.rows[0].is_system_admin &&
          !user.rows[0].is_company_admin)
      ) {
        return {
          [commonTypes.SPACE_CLOSED]: {
            is_success: false,
            message: 'You do not have permission to delete.',
          },
        };
      }
    }

    await query.force_end_content_history(space_id);

    await query.quit_space(space_id);

    const result = {
      [commonTypes.USER_SPACE_CLOSE]: {
        type: 'close_space',
      },
      [commonTypes.SPACE_CLOSED]: {
        is_success: true,
        message: `Space successfully closed`,
      },
    };

    return result;
  } catch (e) {
    return {
      [commonTypes.SPACE_CLOSED]: {
        is_success: false,
        message: e.message,
      },
    };
  }
};

const spaceInviteUser = async (space_id, user_id, users) => {
  try {
    //2-1. send inviation
    let success_count = 0;
    const qr = await query.get_space_qr_data(space_id);
    const space = await query.get_space_by_space_id(space_id);
    const encrypted = encodeAES({
      ...qr.rows[0],
      user_id: user_id,
    });

    for (let i = 0; i < users.length; i++) {
      let user = users[i];

      await notification
        .sendSpaceInvitation(
          user_id,
          user.id,
          encodeURIComponent(encrypted),
          'zinnoHUB',
          space.rows[0].title,
          space.rows[0].description ? space.rows[0].description : '',
          `${space.rows[0].first_name} ${space.rows[0].last_name}`
        )
        .then(() => {
          success_count++;
        });

      //2-9. save history
      await query.invite_user_space(space_id, user.id);
    }

    const result = {
      [commonTypes.USER_INVITED]: {
        is_success: true,
        message: `sent invitation to ${success_count} user`,
      },
    };

    return result;
  } catch (e) {
    return {
      [commonTypes.USER_INVITED]: {
        is_success: false,
        message: e.message,
      },
    };
  }
};

const spaceMemo = async (data, user_id) => {
  try {
    const user = await query.get_user_by_value('id', user_id);
    const memo_id = uuidv4();
    const time_created = new Date().toISOString();

    if (!data.space_id) {
      return res.status(200).send({
        is_success: false,
        message: 'space_id is required',
      });
    }

    let content = null;
    if (data.content_id) {
      content = await query.get_space_content_name(data.content_id);
      content = content.rows.length > 0 ? content.rows[0].title : null;
    }

    const memo_data = {
      space_id: data.space_id,
      memo_id: memo_id,
      user_id: user_id,
      first_name: user.rows[0].first_name,
      last_name: user.rows[0].last_name,
      profile_url: user.rows[0].profile_url,
      data: data.data,
      content_id: data.content_id,
      content_name: content,
      time_created: time_created,
      closed: false,
    };

    const result = {
      [commonTypes.USER_MEMO_ADD]: {
        type: 'add_markup',
        memo_data,
      },
      [commonTypes.MEMO_ADDED]: {
        is_success: true,
        message: `Memo successfully added`,
      },
    };

    return result;
  } catch (e) {
    return {
      [commonTypes.MEMO_ADDED]: {
        is_success: false,
        message: e.message,
      },
    };
  }
};

const spaceConnectionDisconnect = async (space_id, user_id) => {
  await query.update_space_user_time_disconnect(space_id, user_id);

  const content = await query.update_last_use_content_camera(space_id, user_id);

  const result = {
    contents: content.rows,
  };
  return result;
};

const spaceChat = async (user_id) => {
  try {
    const user = await query.get_user_by_value('id', user_id);

    const result = {
      first_name: user.rows[0].first_name,
      last_name: user.rows[0].last_name,
      profile_url: user.rows[0].profile_url,
    };

    return result;
  } catch (e) {
    return {
      [commonTypes.CONTROL_TAKEN]: {
        is_success: false,
        message: e.message,
      },
    };
  }
};

module.exports = {
  spaceJoin,
  spaceTakeControl,
  spaceClose,
  spaceInviteUser,
  spaceMemo,
  spaceConnectionDisconnect,
  spaceChat,
};
