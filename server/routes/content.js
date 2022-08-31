const passport = require("passport");
const query = require("../query");
const apiFilter = require("../utils/api_filter");
const getExtension = require("../utils/get_extension");
const {
  AUTHENTICATE
} = require('../services/authentication');
const logger = require("../utils/logger")("content.js");
const storage = require("../utils/storage");
const {
  randomColor
} = require("../utils/random_string");

module.exports = (app) => {
  app.get("/api/contents", AUTHENTICATE, async (req, res) => {
    const {
      id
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
      });

      let list = []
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
          list.push(element)
        })
      );

      list.push({
        comment_count: '0',
        company_name: 'Zinnotech',
        creator_id: '1384ee40-0910-4f98-95c9-75e9dd278a2e',
        description: null,
        download_count: '0',
        extension: 'png',
        first_name: 'Admin',
        id: 'ede63481-f12d-4892-b604-757977278727',
        last_name: 'Zinnotech',
        like_count: '0',
        privacy_level: 'COMPANY',
        profile_url: 'https://dev-zinno-contents-bucket.storage.googleapis.com/image/1384ee40-0910-4f98-95c9-75e9dd278a2e/1384ee40-0910-4f98-95c9-75e9dd278a2e.png?X-Goog-Algorithm=GOOG4-RSA-SHA256&X-Goog-Credential=contents-viewer%40zinnoemv.iam.gserviceaccount.com%2F20220831%2Fauto%2Fstorage%2Fgoog4_request&X-Goog-Date=20220831T020602Z&X-Goog-Expires=901&X-Goog-SignedHeaders=host&X-Goog-Signature=865bc0c5897e5af30a7566446e511ba55411270e82b0b867f0fb371be3fe826cf61a5fba29dd6e327ef605fff910c2a4e35fc1a2b685a76431464306c4133aee887735f17f246b34089bbb853afe78d6cfef4877ca6484131c7168a54d78a80955e872b84894a0f52a65cbbc1b6ee0e796e924e8858ea2a245361a74108b41c37be63e41e4e32a85f8818984c00f513c7f2c9e4bbca690afc67848f597fb511a32c4f76621f35dd66df585f3c75ed695535f2335fc10d8ccef5755f6cc62f87e45e109e3c5ae6d699282649b6a47c2e17038975e6a3a1c3ff9f4aaf29709f7626348d3c8584e909e944a0f4cd8563bb161e78c20b7fd876b9a3e4d6dfd4a4a2f',
        size: '59888',
        thumbnail_url: null,
        time_created: 'Tue Aug 02 2022 13:57:31 GMT+0900 (대한민국 표준시)',
        time_updated: null,
        title: 'bundle content',
        type: 'bundle',
      })

      logger.info("Content list requested");
      return res.status(200).send({
        is_success: true,
        result: {
          page,
          limit,
          contents: await Promise.all(
            list.map(async (content) => {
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
};