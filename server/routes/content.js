const query = require('../query');
const apiFilter = require('../utils/api_filter');
const getExtension = require('../utils/get_extension');
const { AUTHENTICATE } = require('../services/authentication');
const logger = require('../utils/logger')('content.js');
const storage = require('../utils/storage');
const storage_local = require('../utils/storage_local');
const storage_gcp = require('../utils/storage_gcp');
const config = require('../../config/keys');
const fs = require('fs');
const formidable = require('formidable');
const { getChapter } = require('../utils/create_chapter_method');

const MAX_FILE_SIZE = 1024 * 1024 * 1024; //1G

module.exports = (app) => {
    app.get('/api/contents', AUTHENTICATE, async (req, res) => {
        const {
          id,
          is_company_admin,
          is_system_admin,
          first_name,
          last_name,
          company_id,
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
          is_except_note,
          is_bundle_recipe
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
          is_except_note = apiFilter.validateBoolFilter(is_except_note, false);
          sort_key = apiFilter.validateSortKey('content', sort_key);
    
          //get guide list
          if (is_bundle_recipe) {
            total_count = await query.get_bundle_recipe_content_count({
                user_id: id,
                type,
                keyword,
                privacy_level,
                duration,
                company_name,
                creator_name
              });
              content_list = await query.get_bundle_recipe_content_list({
                user_id: id,
                type,
                keyword,
                privacy_level,
                duration,
                company_name,
                creator_name,
                sort_key,
                sort_order,
                page,
                limit,
              });
          } else {
            total_count = await query.get_content_count({
                user_id: id,
                type,
                keyword,
                privacy_level,
                duration,
                company_name,
                creator_name,
                is_company_admin,
                is_system_admin,
                search_first_name: first_name,
                search_last_name: last_name,
                search_company:
                  company_data.rows.length > 0 ? company_data.rows[0].name : null,
                isExceptNote: is_except_note,
              });
              content_list = await query.get_content_list({
                user_id: id,
                type,
                keyword,
                privacy_level,
                duration,
                company_name,
                creator_name,
                sort_key,
                sort_order,
                page,
                limit,
                is_company_admin,
                is_system_admin,
                search_first_name: first_name,
                search_last_name: last_name,
                search_company:
                  company_data.rows.length > 0 ? company_data.rows[0].name : null,
                isExceptNote: is_except_note,
              });
          }
          
    
        await Promise.all(
            content_list.rows.map(async (element) => {
                element.title = Buffer.from(element.title, 'utf-8').toString();
        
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
        
                if (first_name + last_name === 'appstore') {
                    content_list.rows = content_list.rows.filter(
                        (element) => element.privacy_level === 'COMPANY'
                    );
                }

                if (element.type === 'video') {
                    let chapters = [];
                    const chapter = await query.get_video_chapter_list(
                        element.id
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
                    element.chapters = chapters;
                }
            })
        );
    
        logger.info('Content list requested');
        return res.status(200).send({
            is_success: true,
            result: {
              page: parseInt(page),
              limit: parseInt(limit),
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
              total_count: parseInt(total_count.rows[0].total_count),
            },
            message: '',
          });
        } catch (err) {
          logger.error(`Error while fetching contents list: ${err}`);
          return res.status(200).send({
            is_success: false,
            message: err.message,
          });
        }
      });

  app.get('/api/content_assginable_users', AUTHENTICATE, async (req, res) => {
    const { id } = req.user;
    let { privacy_level, group_id, limit, keyword } = req.query;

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
        message: '',
      });
    } catch (err) {
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
  });

  app.get('/api/contents_additional_access', AUTHENTICATE, async (req, res) => {
    const { id } = req.user;
    let { type, content_id } = req.query;

    try {
      type = apiFilter.validateFilter(type, false);

      let result;

      //check content type
      logger.info('additional access list requested');
      if (type == 'checklist' || type == 'procedure' || type == '3da') {
        result = await query.get_guide_additional_access_list(content_id);
      } else {
        result = await query.get_resource_additional_access_list(content_id);
      }

      return res.status(200).send({
        is_success: true,
        result: {
          users: result.rows,
        },
        message: '',
      });
    } catch (err) {
      logger.error(`Error while fetching user list: ${err}`);
      return res.status(200).send({
        is_success: false,
        message: err.message,
      });
    }
  });

  app.put('/api/contents_additional_access', AUTHENTICATE, async (req, res) => {
    const { id } = req.user;
    let { type, content_id, user_id } = req.body;

    try {
      type = apiFilter.validateFilter(type, false);

      //check content type
      logger.info('give additional access to user');
      if (type == 'checklist' || type == 'procedure' || type == '3da') {
        result = await query.add_guide_additional_access(content_id, user_id);
      } else {
        result = await query.add_resource_additional_access(
          content_id,
          user_id
        );
      }

      return res.status(200).send({
        is_success: true,
        message: '',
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
    '/api/contents_additional_access',
    AUTHENTICATE,
    async (req, res) => {
      const { id } = req.user;
      let { type, content_id, user_id } = req.body;

      try {
        type = apiFilter.validateFilter(type, false);

        //check content type
        logger.info('delete additional access from user');
        if (type == 'checklist' || type == 'procedure' || type == '3da') {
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
          message: '',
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

  app.post('/api/chapter_auto_capturing', AUTHENTICATE, async (req, res) => {
    const form = formidable({
      multiples: true,
      maxFileSize: MAX_FILE_SIZE
    });
    form.parse(req, async (err, fields, files) => {
      let extractedFile = null;
      let extractedAudioFile = null;

      try {
        if (!files.file) {
          return res.status(200).send({
            is_success: false,
            message: 'No file value.',
          });
        }

        const stdWordList = ['문단나눔'];
        let chapterInfo = [];

        extractedFile = storage.extractPathData(
          'video',
          files.file,
          null,
          null,
          false,
          true
        );

        await storage_local.uploadFile(extractedFile);

        fs.unlinkSync(files.file.filepath);

        const targetMP4File = `${config.path_resource}/${extractedFile.folder}/${extractedFile.uuid}/${extractedFile.fileName}`;
        const to_audio_file = `${config.path_resource}/${extractedFile.folder}/${extractedFile.uuid}/${extractedFile.uuid}.mp3`;
        const ffmpeg = require('fluent-ffmpeg');
        ffmpeg(targetMP4File)
          .output(to_audio_file)
          .outputFPS(44100)
          .outputOption('-ac', 1)
          .on('start', function (commandLine) {
            logger.info('start : ' + commandLine);
          })
          .on('progress', function (progress) {
            logger.info('In Progress !!' + Date());
          })
          .on('end', async function () {
            logger.info('downlaod resolved');

            extractedAudioFile = storage.extractPathData(
              'audio',
              {
                mimetype: 'video/mp4',
                filepath: to_audio_file,
              },
              null,
              null,
              false,
              true
            );

            await storage.uploadFile(extractedAudioFile);
            let audio_gsutil_url = await storage.convertResourceAddress(
              `${extractedAudioFile.folder}/${extractedAudioFile.uuid}/${extractedAudioFile.fileName}`,
              true
            );

            let all_str = '';
            let words = [];

            await storage_gcp
              .asyncRecognizeGCSWords(
                audio_gsutil_url,
                'MP3',
                44100,
                'ko-KR',
                []
              )
              .then(async (response) => {
                response.results.forEach(async (result) => {
                  all_str += result.alternatives[0].transcript;
                  await Promise.all(
                    result.alternatives[0].words.map((element) => {
                      const startSecs =
                        `${element.startTime.seconds}` +
                        '.' +
                        element.startTime.nanos / 100000000;
                      const endSecs =
                        `${element.endTime.seconds}` +
                        '.' +
                        element.endTime.nanos / 100000000;
                      words.push({
                        word: element.word,
                        startSecs: startSecs,
                        endSecs: endSecs,
                      });
                    })
                  );
                });
              });

            const chapters = await getChapter(stdWordList, words);
            let timestamp = '00:00:00';
            let description = '';
            for (let i = 0; i < words.length; i++) {
              const chapter = chapters[words[i].startSecs];

              if (chapter) {
                chapterInfo.push({
                  title: '',
                  timestamp: timestamp,
                  description: description,
                  info: {
                    keyword: [],
                  },
                });
                description = '';
                timestamp = new Date(words[i].startSecs * 1000)
                  .toISOString()
                  .substring(11, 19);
              }

              if (i === 0) {
                description = words[i].word;
              } else {
                description = description + ' ' + words[i].word;
              }

              if (i === words.length - 1) {
                chapterInfo.push({
                  title: '',
                  timestamp: timestamp,
                  description: description,
                  info: {
                    keyword: [],
                  },
                });
              }
            }

            await storage_local.deleteFile(
              `${extractedFile.folder}/${extractedFile.uuid}/${extractedFile.fileName}`
            );
            await storage_gcp.deleteFile(
              `${extractedAudioFile.folder}/${extractedAudioFile.uuid}/${extractedAudioFile.fileName}`
            );

            const result = {
              chapters: chapterInfo,
            };
            return res.status(200).send({
              is_success: true,
              result: result,
              message: '',
            });
          })
          .on('error', async function (err) {
            if (extractedFile)
              await storage_local.deleteFile(
                `${extractedFile.folder}/${extractedFile.uuid}/${extractedFile.fileName}`
              );
            if (extractedAudioFile)
              await storage_gcp.deleteFile(
                `${extractedAudioFile.folder}/${extractedAudioFile.uuid}/${extractedAudioFile.fileName}`
              );

            return res.status(200).send({
              is_success: false,
              message: err.message,
            });
          })
          .run();
      } catch (err) {
        if (extractedFile)
          await storage_local.deleteFile(
            `${extractedFile.folder}/${extractedFile.uuid}/${extractedFile.fileName}`
          );
        if (extractedAudioFile)
          await storage_gcp.deleteFile(
            `${extractedAudioFile.folder}/${extractedAudioFile.uuid}/${extractedAudioFile.fileName}`
          );

        logger.error(`Error while create chapter: ${err.message}`);
        return res.status(200).send({
          is_success: false,
          message: err.message,
        });
      }
    });
  });
};
