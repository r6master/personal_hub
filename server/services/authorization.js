const query = require('../query');
const { encodeAES } = require('../utils/cipher');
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

const getDigitalExpertInfo = async (companyID, featureList) => {
    let digital_expert = {is_available: false};

    //DE 권한 체크
    if(featureList.map(feature=>feature.type === 'DIGITAL_EXPERT').length >0) {
        const digitalExpertResult = await query.get_digital_expert_info(companyID);

        if(digitalExpertResult.rowCount > 0) {
             digital_expert = {
                is_available: true,
                app_address: encodeAES(digitalExpertResult.rows[0].app_address),
                api_address: digitalExpertResult.rows[0].api_address,
                api_key: encodeAES(digitalExpertResult.rows[0].api_key),
            }
        }
    }

    return digital_expert;
}

const getAccessiblePrivacyLevel = async (companyID, userID, isAdmin) => {
  try {
    const assigned_groups = isAdmin
      ? await query.get_admin_user_assigned_groups(companyID)
      : await query.get_user_assigned_groups(userID);

    let space_privacy_levels;
    let content_privacy_levels;

    //기본으로 사용할 privacy_level 가져오기
    if(companyID) {
        space_privacy_levels = await query.get_company_space_privacy_level(companyID);
        content_privacy_levels = await query.get_company_content_privacy_level(companyID);
    } else {
        space_privacy_levels = await query.get_system_default_privacy_level();
        content_privacy_levels = space_privacy_levels;
    }
    
    return {
      assigned_groups: assigned_groups.rows,
      space_privacy_levels: space_privacy_levels.rows,
      content_privacy_levels: content_privacy_levels.rows,
    };
  } catch (error) {
    logger.error(error.message);
    throw error;
  }
};

module.exports = {
  checkModuleAccessibility,
  getAccessibleFeature,
  getAccessiblePrivacyLevel,
  getDigitalExpertInfo,
};
