const query = require('../query');
const commonTypes = require('../common_types');
const storage = require('../utils/storage');
const logger = require("../utils/logger")("space_processor.js");
const { v4: uuidv4 } = require('uuid');
//목적: space 관련 db 핸들링 파트만 따로 구성
const getContentTypeID = async(typeName) => {
    const result = await query.get_content_type_id(typeName);
    return result.rows[0];
}

exports.getSpaceGeneralInfo = async (spaceID) => {
    try {
        //1. get data
        const result = await query.get_space_by_id(spaceID);

        return result.rows[0];
    } catch (error) {
        throw new Error(`getSpaceGeneralInfo: ${error.message}`);
    }
}

exports.getSpaceUsers = async (spaceID) => {
    try {
        let attendees = {};
        let host;
        let controller;

        //1. get data
        const result = await query.get_space_users(spaceID);

        //attendees
        result.rows.map(async (user) => {
            let {user_id, time_entry, module_name, has_control, is_owner, ...info} = user;

            //profile url
            if (info.profile_url !== null) {
                info.profile_url = await storage.convertResourceAddress(info.profile_url);
            }
            //host
            if(is_owner) {
                host = user_id;
            }
            //controller
            if(has_control) {
                controller = user_id;
            }

            info.id = user_id;
            attendees[user_id] = {};
            attendees[user_id].info = info;
            attendees[user_id].time_entry = time_entry;
            attendees[user_id].module_name = module_name;
        })

        return {attendees, host, controller}

    } catch (error) {
        throw new Error(`getSpaceUsers: ${error.message}`);
    }
}

exports.getSpaceUser = async (userID) => {
    try {
      const result = await query.get_user_by_value('id', userID);
  
      const user = {
        info: {
          first_name: result.rows[0].first_name,
          last_name: result.rows[0].last_name,
          email: result.rows[0].email,
          profile_url: await storage.convertResourceAddress(
            result.rows[0].profile_url
          ),
        }
      };
  
      return user;
    } catch (error) {
      logger.error(`getSpaceUserInfo: ${error.message}`);
      return null;
    }
  };

exports.getSpaceContents = async (spaceID) => {
    try {
        let contents = [];
        let active_content = null;
        let lastUse;

        //1. get data
        const result = await query.get_space_contents(spaceID);

        await Promise.all(   
            result.rows.map(async (contentElement) => {
                let {id, resource_id, option, first_name, last_name, user_id, email, profile_url, ...info} = contentElement;
                let sub_contents = [];

                if (!lastUse || info.time_last_use > lastUse) {
                    active_content = id;
                    lastUse = info.time_last_use
                }

                //subcontent
                switch (info.type) {
                    case "bundle":
                        const bundleResult = await query.get_bundle_content(resource_id);
                        info.title = bundleResult.rows[0].title;
                        info.description = bundleResult.rows[0].description;
                        info.thumbnail_url = bundleResult.rows[0].thumbnail_url.length > 0 ? bundleResult.rows[0].thumbnail_url: null;

                        const resource_list = await query.get_sub_resource_list(resource_id);
                        await Promise.all(
                            resource_list.rows.map(async (element) => {
                                sub_contents.push({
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
                        break;
                    case "video":
                        const chapterResult = await query.get_video_chapter_list(resource_id);
                        for (let i = 0; i < chapterResult.rows.length; i++) {
                            const keywords =
                                await query.get_video_chapter_keywords(
                                    chapterResult.rows[i].id
                                );
                            if (chapterResult.rows[i].thumbnail_url !== null) {
                                chapterResult.rows[i].thumbnail_url =
                                    await storage.convertResourceAddress(
                                        chapterResult.rows[i].thumbnail_url
                                    );
                            }
                            sub_contents.push({
                                id: chapterResult.rows[i].id,
                                timestamp: chapterResult.rows[i].time,
                                title: chapterResult.rows[i].title,
                                description: chapterResult.rows[i].description,
                                info: {
                                    keywords: keywords.rows.map(
                                        (row) => row.keyword
                                    ),
                                    thumbnail_url:
                                        chapterResult.rows[i].thumbnail_url,
                                },
                            });
                        }
                        break;
                }

                if (profile_url !== null) {
                    profile_url = await storage.convertResourceAddress(profile_url);
                }

                const markups = markupResult.rows.filter(
                    (item) => item.content_id === contentElement.id
                );

                const control = controlResult.rows.filter(
                    (item) => item.content_id === contentElement.id
                );

                if (info.url !== null) {
                    info.extension = getExtension(info.url);
                    info.url = await storage.convertResourceAddress(info.url);
                }

                if (info.thumbnail_url !== null) {
                    info.thumbnail_url = await storage.convertResourceAddress(info.thumbnail_url);
                }

                info.id = id;

                contents.push({
                    space_content_id: id,
                    info,
                    option,
                    sub_contents,
                    markups,
                    control,
                    open_by : {
                        id: user_id,
                        first_name,
                        last_name,
                        email,
                        profile_url
                    }
                });
            })
        )

        return { contents, active_content };
    } catch (error) {
        throw new Error(`getSpaceContents: ${error.message}`);
    }
}


exports.getNotes = async (spaceID) => {
    try {
        let notes = [];
        //1. get data
        const result = await query.get_note_items_by_id(spaceID);

        await Promise.all(   
            result.rows.map(async (noteElement) => {
                let {creator_id, first_name, last_name, email, profile_url, ...note} = noteElement;
                if (profile_url !== null) { 
                    profile_url = await storage.convertResourceAddress(profile_url);
                }
                note.url = await storage.convertResourceAddress(note.url);
                if (note.thumbnail_url != null) {
                    note.thumbnail_url = await storage.convertResourceAddress(note.thumbnail_url);
                }
                
                note.create_by = {
                    id: creator_id,
                    first_name,
                    last_name,
                    email,
                    profile_url
                }
                notes.push(note);
            })
        )
        
        return notes;
    } catch (error) {
        throw new Error(`getNotes: ${error.message}`);
    }
}












exports.spaceTakeControl = async (space_id, user_id) => {
  try {
    const giver = await query.get_has_control_user_by_space_id(space_id);

    if (giver.rows.length > 0) {
      await query.update_space_user_by_has_control_user_id(false, giver.rows[0].user_id);
    }

    const receiver = await query.update_space_user_by_has_control_user_id(true, user_id);

    return receiver.rowCount;
  } catch (error) {
    logger.error(`spaceTakeControl: ${error.message}`);
    return {
      [commonTypes.CONTROL_TAKEN]: {
        is_success: false,
        message: error.message,
      },
    };
  }
};

exports.spaceClose = async (space_id, user_id, isAccess) => {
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
  } catch (error) {
    logger.error(`spaceClose: ${error.message}`);
    return {
      [commonTypes.SPACE_CLOSED]: {
        is_success: false,
        message: error.message,
      },
    };
  }
};

// exports.testNote = async (data, user_id) => {
//   try {
//     const user = await query.get_user_by_value('id', user_id);
//     const memo_id = uuidv4();
//     const time_created = new Date().toISOString();

//     if (!data.space_id) {
//       return res.status(200).send({
//         is_success: false,
//         message: 'space_id is required',
//       });
//     }

//     let content = null;
//     if (data.content_id) {
//       content = await query.get_space_content_name(data.content_id);
//       content = content.rows.length > 0 ? content.rows[0].title : null;
//     }

//     const memo_data = {
//       space_id: data.space_id,
//       memo_id: memo_id,
//       user_id: user_id,
//       first_name: user.rows[0].first_name,
//       last_name: user.rows[0].last_name,
//       profile_url: user.rows[0].profile_url,
//       data: data.data,
//       content_id: data.content_id,
//       content_name: content,
//       time_created: time_created,
//       closed: false,
//     };

//     const result = {
//       [commonTypes.USER_MEMO_ADD]: {
//         type: 'add_markup',
//         memo_data,
//       },
//       [commonTypes.MEMO_ADDED]: {
//         is_success: true,
//         message: `Memo successfully added`,
//       },
//     };

//     return result;
//   } catch (error) {
//     logger.error(`note: ${error.message}`);
//     return {
//       [commonTypes.MEMO_ADDED]: {
//         is_success: false,
//         message: error.message,
//       },
//     };
//   }
// };

exports.spaceConnectionDisconnect = async (space_id, user_id) => {
  await query.update_space_user_time_disconnect(space_id, user_id);

  const content = await query.update_last_use_content_camera(space_id, user_id);

  const result = {
    contents: content.rows,
  };
  return result;
};


exports.contentOpen = async (spaceID, userID, resourceID, option) => {
    try {
        //1. log content add
        const spaceContent = await query.add_space_content(
            spaceID,
            userID,
            resourceID,
            typeID,
            option
        );
        const spaceContentID = spaceContent.rows[0].id;

        await query.upsert_content_history(
            spaceContentID,
            new Date().toUTCString(),
            null
        );

        const typeID = await getContentTypeID(type);

        //2. get content data
        const contentResult = await query.get_space_content_by_id(spaceContentID);
        let subContents = null;

        //3. get sub contents, if needed
        if (contentInfo.type == "bundle") {
            const bundle = await query.get_bundle_content(resourceID);
            let subContents = [];
            const resource_list = await query.get_sub_resource_list(resourceID);

            for (let data of resource_list.rows) {
                subContents.push({
                    id: data.id,
                    name: data.name,
                    type: data.type,
                    description: data.description,
                    info: {
                        size: data.size,
                    },
                });
            }
        } else if (contentInfo.type == "video") {
            const chapter = await query.get_video_chapter_list(resourceID);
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
                subContents.push({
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
        }

        const content = {
            space_content_id: spaceContentID,
            info: contentResult.rows[0],
            sub_contents: subContents,
        };
        return content;
    } catch (error) {
        logger.error(`contentOpen: ${error.message}`);
        return null;
    }
};

exports.contentClose = async (id) => {
    try {
        //1. log content close
        const content = await query.upsert_content_history(
            id,
            null,
            new Date().toUTCString()
        );

        await query.update_last_use_content(content.rows[0].id);

        const result = { content_id: content.rows[0].id };
        return result;
    } catch (error) {
        logger.error(`contentClose: ${error.message}`);
        return null;
    }
};

exports.contentActivate = async (spaceContentID) => {
    try {
        //1. log content close
        await query.update_last_use_content(spaceContentID);

        return true;
    } catch (error) {
        logger.error(`contentActivate: ${error.message}`);
        return null;
    }
};

exports.contentAddMarkup = async (data) => {
    try {
        await query.upsert_content_markup(
            data.id,
            data.content_id,
            data.mode,
            data.attribute,
            data.data
        );
        return true;
    } catch (error) {
        logger.error(`contentAddMarkup: ${error.message}`);
        return null;
    }
};

exports.contentRemoveMarkup = async (id) => {
    try {
        await query.remove_content_markup(id);
        return true;
    } catch (error) {
        logger.error(`contentRemoveMarkup: ${error.message}`);
        return null;
    }
};

exports.contentRemoveAllMarkup = async (spaceContentID) => {
    try {
        await query.delete_content_markups(spaceContentID);
        return true;
    } catch (error) {
        logger.error(`contentRemoveAllMarkup: ${error.message}`);
        return null;
    }
};

exports.contentAddControl = async (data) => {
    try {
        await query.insert_content_cotrol(data.space_content_id, data.mode, data.data);
        return true;
    } catch (error) {
        logger.error(`contentAddControl: ${error.message}`);
        return null;
    }
};


exports.noteAdd = async (data) => {
    try {
        //note_id: same as space id
        //company_id: space's company_id
        //privacy_level: space's privacy_level

        // store summary
        await query.add_note_summary(
            data.note_id,
            data.creator_id,
            data.company_id,
            data.privacy_level
        );

        // store items
        const item = await query.add_note_item(
            data.note_id,
            data.space_content_id,
            data.resource_id,
            data.creator_id,
            data.title,
            data.description
        );

        let items = await query.get_note_items_by_id(data.note_id);

        const result = {
            description: items.rows[0].description,
            id: items.rows[0].id,
            timeCreated: items.rows[0].time_created,
            title: items.rows[0].title,
            url: await storage.convertResourceAddress(items.rows[0].url),
            type: items.rows[0].type,
            openBy: {
                id: items.rows[0].creator_id,
                name: `${items.rows[0].first_name} ${items.rows[0].last_name}`,
                profileUrl: await storage.convertResourceAddress(
                    items.rows[0].profile_url
                ),
            },
        };
        return result;
    } catch (error) {
        logger.error(`noteAdd: ${error.message}`);
        return null;
    }
};
