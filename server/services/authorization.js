const query = require('../query');
const logger = require('../utils/logger')('authorization.js');

const checkModuleAccessibility = async (moduleName, userID) => {
  try {
    //module aceessiblity check
    const module_id_result = await query.get_module_id(moduleName);

    if (module_id_result.rowCount == 0) {
      logger.debug(`Can not find module: ${moduleName}`);
      const error = new Error(`Can not find module: ${moduleName}`);
      throw error;
    }
    const moduleID = module_id_result.rows[0].id;

    const module_accessibility = await query.check_module_accessibility(
      userID,
      moduleID
    );

    if (!module_accessibility.rows[0].check_module_accessibility) {
      logger.debug(`User dosen't have to ${moduleName}: ${userID}`);
      const error = new Error(`You don't have an access to ${moduleName}`);

      throw error;
    } else {
      return moduleID;
    }
  } catch (error) {
    logger.error(error.message);
    throw error;
  }
};

const getAccessibleFeature = async (moduleID, userID) => {
  try {
    const features = await query.get_accessible_feature_list(moduleID, userID);

    return features.rows;
  } catch (error) {
    logger.error(error.message);
    throw error;
  }
};

const getAccessiblePrivacyLevel = async (companyID, userID, isAdmin) => {
  try {
    if (companyID) {
      const assigned_groups = isAdmin
        ? await query.get_admin_user_assigned_groups(companyID)
        : await query.get_user_assigned_groups(userID);
      const space_privacy_levels = await query.get_company_space_privacy_level(
        companyID
      );
      const content_privacy_levels =
        await query.get_company_content_privacy_level(companyID);

      return {
        assigned_groups: assigned_groups.rows,
        space_privacy_levels: space_privacy_levels.rows,
        content_privacy_levels: content_privacy_levels.rows,
      };
    } else {
      return null;
    }
  } catch (error) {
    logger.error(error.message);
    throw error;
  }
};

module.exports = {
  checkModuleAccessibility,
  getAccessibleFeature,
  getAccessiblePrivacyLevel,
};
