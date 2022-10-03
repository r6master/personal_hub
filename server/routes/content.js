const query = require("../query");
const apiFilter = require("../utils/api_filter");
const getExtension = require("../utils/get_extension");
const {
  AUTHENTICATE
} = require('../services/authentication');
const logger = require("../utils/logger")("content.js");
const storage = require("../utils/storage");
const storage_local = require("../utils/storage_local");
const storage_gcp = require("../utils/storage_gcp");
const config = require("../../config/keys");
const fs = require('fs');

module.exports = (app) => {
  app.get("/api/contents", AUTHENTICATE, async (req, res) => {
    const {
      id,
      is_company_admin,
      is_system_admin,
      first_name,
      last_name,
      company_id
    } = req.user;
    let {
      type,
      keyword,
      creator_name,
      company_name,
      privacy_level,
      duration,
      sort_key,
      sort_order,
      page,
      limit,
    } = req.query;

    try {
      let total_count;
      let content_list;
      let company_data = await query.get_company_info(company_id);

      // validate filters
      type = apiFilter.validateTypeFilter(type);
      privacy_level = apiFilter.validateFilter(privacy_level, true);
      creator_name = apiFilter.validateFilter(creator_name, false);
      type = apiFilter.validateFilter(type, false);
      keyword = apiFilter.validateFilter(keyword, false);
      // DURATION AS MINUTE : 60 == 1HR
      duration = apiFilter.validateFilter(duration);
      company_name = apiFilter.validateFilter(company_name, false);

      sort_key = apiFilter.validateSortKey("content", sort_key);

      //get guide list
      total_count = await query.get_content_count({
        user_id: id,
        type,
        keyword,
        creator_name,
        privacy_level,
        duration,
        company_name,
        is_company_admin,
        is_system_admin,
        search_name: `${first_name}${last_name}`,
        search_company: company_data.rows[0].name
      });
      content_list = await query.get_content_list({
        user_id: id,
        type,
        keyword,
        creator_name,
        privacy_level,
        duration,
        company_name,
        sort_key,
        sort_order,
        page,
        limit,
        is_company_admin,
        is_system_admin,
        search_name: `${first_name}${last_name}`,
        search_company: company_data.rows[0].name
      });

      await Promise.all(
        content_list.rows.map(async (element) => {
          element.title = Buffer.from(element.title, "utf-8").toString();

          element.thumbnail_url = await storage.convertResourceAddress(
            element.thumbnail_url
          );

          if (element.url) {
            element.extension = getExtension(element.url);
          }

          element.url = await storage.convertResourceAddress(element.url);

          if (element.profile_url !== null) {
            element.profile_url = await storage.convertResourceAddress(
              element.profile_url
            );
          }
        })
      );

      logger.info("Content list requested");
      return res.status(200).send({
        is_success: true,
        result: {
          page,
          limit,
          contents: await Promise.all(
            content_list.rows.map(async (content) => {
              const liked_content = await query.check_liked_content(
                content.id,
                req.user.id
              );
              const is_liked = liked_content.rowCount === 0 ? false : true;
              return {
                ...content,
                is_liked,
                download_count: parseInt(content.download_count),
                like_count: parseInt(content.like_count),
                comment_count: parseInt(content.comment_count),
              };
            })
          ),
          total_count: total_count.rows[0].total_count,
        },
        message: "",
      });
    } catch (err) {
      logger.error(`Error while fetching contents list: ${err}`);
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
  });

  app.get("/api/content_assginable_users", AUTHENTICATE, async (req, res) => {
    const {
      id
    } = req.user;
    let {
      privacy_level,
      group_id,
      limit,
      keyword
    } = req.query;

    try {
      keyword = apiFilter.validateFilter(keyword, false);
      group_id = apiFilter.convertArrayForDBParam(group_id, 'uuid');
      limit = apiFilter.validateDefaultValueFilter(limit, 5);

      const result = await query.get_assignable_user_list(
        id,
        privacy_level,
        group_id,
        limit,
        keyword
      );

      return res.status(200).send({
        is_success: true,
        result: {
          users: result.rows,
        },
        message: "",
      });
    } catch (err) {
      return res.status(200).send({
        is_success: false,
        message: err.message
      });
    }
  });

  app.get("/api/contents_additional_access", AUTHENTICATE, async (req, res) => {
    const {
      id
    } = req.user;
    let {
      type,
      content_id
    } = req.query;

    try {
      type = apiFilter.validateFilter(type, false);

      let result;

      //check content type
      logger.info("additional access list requested");
      if (type == "checklist" || type == "procedure" || type == "3da") {
        result = await query.get_guide_additional_access_list(content_id);
      } else {
        result = await query.get_resource_additional_access_list(content_id);
      }

      return res.status(200).send({
        is_success: true,
        result: {
          users: result.rows,
        },
        message: "",
      });
    } catch (err) {
      logger.error(`Error while fetching user list: ${err}`);
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
  });

  app.put("/api/contents_additional_access", AUTHENTICATE, async (req, res) => {
    const {
      id
    } = req.user;
    let {
      type,
      content_id,
      user_id
    } = req.body;

    try {
      type = apiFilter.validateFilter(type, false);

      //check content type
      logger.info("give additional access to user");
      if (type == "checklist" || type == "procedure" || type == "3da") {
        result = await query.add_guide_additional_access(content_id, user_id);
      } else {
        result = await query.add_resource_additional_access(
          content_id,
          user_id
        );
      }

      return res.status(200).send({
        is_success: true,
        message: "",
      });
    } catch (err) {
      logger.error(`Error while assigning user access: ${err}`);
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
  });

  app.delete(
    "/api/contents_additional_access",
    AUTHENTICATE,
    async (req, res) => {
      const {
        id
      } = req.user;
      let {
        type,
        content_id,
        user_id
      } = req.body;

      try {
        type = apiFilter.validateFilter(type, false);

        //check content type
        logger.info("delete additional access from user");
        if (type == "checklist" || type == "procedure" || type == "3da") {
          result = await query.delete_guide_additional_access(
            content_id,
            user_id
          );
        } else {
          result = await query.delete_resource_additional_access(
            content_id,
            user_id
          );
        }

        return res.status(200).send({
          is_success: true,
          message: "",
        });
      } catch (err) {
        logger.error(`Error while deleting user access: ${err}`);
        return res.status(200).send({
          is_success: false,
          message: err.message,
        });
      }
    }
  );

  app.post("/api/video_content_information", AUTHENTICATE, async (req, res) => {
    const {
      id
    } = req.user;

    let {
      blob
    } = req.body;

    try {

      var str = ''
      var pos = str.search(/[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/);
      console.log(pos)

      // const extractedFile = storage.extractPathData(
      //   'video',
      //   blob,
      //   null,
      //   null,
      //   false
      // );
      // await storage_local.uploadFile(extractedFile);

      // const ffmpeg = require('fluent-ffmpeg');
      // const targetMP4File = `${config.path_resource}/${extractedFile.folder}/${extractedFile.uuid}/${extractedFile.fileName}`
      // const to_audio_file = `${config.path_resource}/${extractedFile.folder}/${extractedFile.uuid}/${extractedFile.uuid}.mp3`
      // await Promise.all(ffmpeg(targetMP4File)
      //   .setStartTime(30)
      //   .setDuration(180)
      //   .output(to_audio_file)
      //   .outputFPS(44100)
      //   .outputOption('-ac', 1)
      //   .on('start', function (commandLine) {
      //     console.log('start : ' + commandLine);
      //   })
      //   .on('progress', function (progress) {
      //     console.log('In Progress !!' + Date());
      //   })
      //   .on('end', async function () {
      //     console.log("downlaod resolved");

      //     let base64_audio = fs.readFileSync(to_audio_file, {
      //       encoding: 'base64'
      //     });
      //     base64_audio = 'data:audio/mp3;base64,' + base64_audio;

      //     const extractedAudioFile = storage.extractPathData(
      //       'audio',
      //       base64_audio,
      //       null,
      //       null,
      //       false
      //     );

      //     await storage.uploadFile(extractedAudioFile);
      //     let audio_gsutil_url = await storage.convertResourceAddress(
      //       `${extractedAudioFile.folder}/${extractedAudioFile.uuid}/${extractedAudioFile.fileName}`,
      //       true
      //     );

      //     await storage_gcp.asyncRecognizeGCSWords(
      //       audio_gsutil_url,
      //       'MP3',
      //       44100,
      //       'ko-KR',
      //       []
      //     ).then((response) => {
      //       response.results.forEach(result => {
      //         console.log(`Transcription: ${result.alternatives[0].transcript}`);
      //         result.alternatives[0].words.forEach(wordInfo => {
      //           const startSecs =
      //             `${wordInfo.startTime.seconds}` +
      //             '.' +
      //             wordInfo.startTime.nanos / 100000000;
      //           const endSecs =
      //             `${wordInfo.endTime.seconds}` +
      //             '.' +
      //             wordInfo.endTime.nanos / 100000000;
      //           console.log(`Word: ${wordInfo.word}`);
      //           console.log(`\t ${startSecs} secs - ${endSecs} secs`);
      //         });
      //       });
      //     });

      //     await storage_local.deleteFile(`${extractedFile.folder}/${extractedFile.uuid}/${extractedFile.fileName}`);
      //   })
      //   .on('error', function (err) {
      //     console.log("reject");
      //   })
      //   .run());

      return res.status(200).send({
        is_success: true,
        result: null,
        message: "",
      });
    } catch (err) {
      return res.status(200).send({
        is_success: false,
        message: err.message
      });
    }
  });
};