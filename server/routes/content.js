const passport = require("passport");
const query = require("../query");
const apiFilter = require("../utils/api_filter");
const getExtension = require("../utils/get_extension");
const AUTHENTICATE = passport.authenticate("jwt", {
  session: false,
});
const logger = require("../utils/logger")("content.js");
const storage = require("../utils/storage");
const { randomColor } = require("../utils/random_string");

module.exports = (app) => {
  app.get("/api/contents", AUTHENTICATE, async (req, res) => {
    const { id } = req.user;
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
          } else {
            element["profile_color"] = randomColor(
              element.first_name + element.last_name
            );
          }
        })
      );

      let result = {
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
      }

      logger.info("Content list requested");
      logger.info("Content list requested result: " + JSON.stringify(result));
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
        message: "",
      });
    } catch (err) {
      return res.status(200).send({ is_success: false, message: err.message });
    }
  });

  app.get("/api/contents_additional_access", AUTHENTICATE, async (req, res) => {
    const { id } = req.user;
    let { type, content_id } = req.query;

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
    const { id } = req.user;
    let { type, content_id, user_id } = req.body;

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
      const { id } = req.user;
      let { type, content_id, user_id } = req.body;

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
