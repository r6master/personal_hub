const passport = require("passport");
const query = require("../query");
const apiFilter = require("../utils/api_filter");
const logger = require("../utils/logger")("products.js");
const { AUTHENTICATE } = require("../services/authentication");

module.exports = (app) => {
  app.get("/api/products", AUTHENTICATE, async (req, res) => {
    let data;
    const { company_id } = req.query;

    //FIXME : USER PERMISSION SHOULD BE CHECKED BY MIDDLEWARE
    if (req.user.role === "VIEWER" || req.user.role === "CREATOR") {
      return res
        .status(200)
        .send({ is_success: false, message: "Unauthorized Route" });
    }

    try {
      data = await query.get_product_list(company_id);

      return res
        .status(200)
        .send({ is_success: true, products: data.rows, message: "" });
    } catch (err) {
      return res.status(200).send({ is_success: false, message: err.message });
    }
  });

  app.get("/api/product", AUTHENTICATE, async (req, res) => {
    let data;
    const { id } = req.query;

    //FIXME : USER PERMISSION SHOULD BE CHECKED BY MIDDLEWARE
    if (req.user.role === "VIEWER" || req.user.role === "CREATOR") {
      return res
        .status(200)
        .send({ is_success: true, message: "Unauthorized Route" });
    }

    try {
      data = await query.get_product_info(id);

      return res
        .status(200)
        .send({ is_success: true, product: data.rows[0], message: "" });
    } catch (err) {
      return res.status(200).send({ is_success: false, message: err.message });
    }
  });

  app.post("/api/product", AUTHENTICATE, async (req, res) => {
    let { product_company_id, level, parent_id, name, description } = req.body;

    name = apiFilter.validateFilter(name);
    description = apiFilter.validateFilter(description);

    try {
      const data = await query.create_product(
        name,
        description,
        parent_id,
        level,
        product_company_id
      );
      logger.info(`product item created: ${JSON.stringify(data.rows[0])}`);
      return res
        .status(201)
        .send({ is_success: true, product: data.rows[0], message: "" });
    } catch (err) {
      logger.error(`Error while creating product item: ${err}`);
      return res.status(200).send({ is_success: false, message: err.message });
    }
  });

  app.put("/api/product", AUTHENTICATE, async (req, res) => {
    let { id, name, description } = req.body;

    name = apiFilter.validateFilter(name);
    description = apiFilter.validateFilter(description);

    try {
      await query.update_product(id, name, description);
      logger.info(`product info updated: ${JSON.stringify(req.body)}`);
      return res.status(201).send({
        is_success: true,
        message: "product info has been successfully updated",
      });
    } catch (err) {
      logger.error(`Error while updating product item: ${err}`);
      return res.status(200).send({ is_success: true, message: err.message });
    }
  });

  app.delete("/api/product", AUTHENTICATE, async (req, res) => {
    try {
      await query.delete_product(req.body.id);
      logger.info(`product item deleted: ${req.body.id}`);
      return res.status(201).send({
        is_success: true,
        message: "product item has been deleted successfully",
      });
    } catch (err) {
      logger.error(`Error while deleting product item: ${err}`);
      return res.status(200).send({ is_success: false, message: err.message });
    }
  });

  app.get("/api/product_info_guide", AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_guide_by_product_id(req.query.product_id);
      return res
        .status(200)
        .send({ is_success: true, guides: request.rows, message: "" });
    } catch (err) {
      return res.status(200).send({ is_success: false, message: err.message });
    }
  });

  app.get("/api/product_info_resource", AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_resource_by_product_id(
        req.query.product_id
      );
      return res
        .status(200)
        .send({ is_success: true, resources: request.rows, message: "" });
    } catch (err) {
      return res.status(200).send({ is_success: false, message: err.message });
    }
  });

  app.get("/api/product_hierarchy", AUTHENTICATE, async (req, res) => {
    try {
      const request = await query.get_hierarchy_by_product_id(
        req.query.product_id
      );
      return res
        .status(200)
        .send({ is_success: true, path: request.rows[0].path, message: "" });
    } catch (err) {
      return res.status(200).send({ is_success: false, message: err.message });
    }
  });
};
