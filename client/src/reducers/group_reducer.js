import {
    FETCH_GROUP_DATA_REQUEST,
    FETCH_GROUP_DATA_SUCCESS,
    FETCH_GROUP_DATA_FAIL,
    SET_GROUP_ITEM,
    RESET_SELECTED_GROUP_ITEM,
    RESET_GROUP_DATA,
    ADD_GROUP,
    FETCH_GROUP_USER_DATA_REQUEST,
    FETCH_GROUP_USER_DATA_SUCCESS,
    FETCH_GROUP_USER_DATA_FAIL,
    SET_GROUP_USER_ITEM,
    RESET_SELECTED_GROUP_USER_ITEM,
    RESET_GROUP_USER_DATA,
    FETCH_GROUP_GUIDE_DATA_REQUEST,
    FETCH_GROUP_GUIDE_DATA_SUCCESS,
    FETCH_GROUP_GUIDE_DATA_FAIL,
    SET_GROUP_GUIDE_ITEM,
    RESET_SELECTED_GROUP_GUIDE_ITEM,
    RESET_GROUP_GUIDE_DATA,
    FETCH_GROUP_ASSET_DATA_REQUEST,
    FETCH_GROUP_ASSET_DATA_SUCCESS,
    FETCH_GROUP_ASSET_DATA_FAIL,
    SET_GROUP_ASSET_ITEM,
    RESET_SELECTED_GROUP_ASSET_ITEM,
    RESET_GROUP_ASSET_DATA,
    CHANGE_GROUP_USER_ROLE,
    FETCH_GROUP_DETAIL_REQUEST,
    FETCH_GROUP_DETAIL_SUCCESS,
    FETCH_GROUP_DETAIL_FAIL,
    RESET_GROUP_DETAIL,
    SET_GROUP_COMPANY_ITEM,
    RESET_GROUP_COMPANY_ITEM,
    FETCH_GROUP_HIERARCHY_REQUEST,
    FETCH_GROUP_HIERARCHY_SUCCESS,
    FETCH_GROUP_HIERARCHY_FAIL,
    RESET_GROUP_HIERARCHY,
    SET_GROUP_EXPANDED_KEY,
    RESET_GROUP_EXPANDED_KEY,
    SET_GROUP_SELECT_KEY,
    RESET_GROUP_SELECT_KEY
} from '../actions/types';

const INITIAL_STATE = {
    tree_data: [],
    selected_group_user_data: [],
    selected_group_guide_data: [],
    selected_group_asset_data: [],
    selected_group_item: null,
    selected_group_company_item: null,
    selected_group_detail: null,
    selected_group_hierarchy: null,
    selected_group_user_item: null,
    selected_group_guide_item: null,
    selected_group_asset_item: null,
    selected_expanded_keys:[],
    selected_key:[],
    is_fetching_data: false,
    is_fetching_user_data: false,
    is_fetching_guide_data: false,
    is_fetching_asset_data: false,
    is_fetching_group_detail: false,
    is_fetching_group_hierarchy: false,
    error_msg: null,
  };

function groupReducer(state = INITIAL_STATE, { type, payload }) {
    switch (type) {
        case FETCH_GROUP_DATA_REQUEST:
        return {
            ...state,
            [`is_fetching_data`]: payload.fetching,
        };
        case FETCH_GROUP_DATA_SUCCESS:
        return {
            ...state,
            [`is_fetching_data`]: false,
            ['tree_data']: payload,
            error_msg: null,
        };
        case FETCH_GROUP_DATA_FAIL:
        return {
            ...state,
            [`is_fetching_data`]: false,
            error_msg: payload.err,
        };
        case SET_GROUP_ITEM:
        return {
            ...state,
            [`selected_group_item`]: payload,
        };
        case RESET_SELECTED_GROUP_ITEM:
        return {
            ...state,
            selected_group_item: '',
        };
        case RESET_GROUP_DATA:
        return {
            ...state,
            ['tree_data']: [],
        };
        
        case FETCH_GROUP_USER_DATA_REQUEST:
        return {
            ...state,
            [`is_fetching_user_data`]: payload.fetching,
        };
        case FETCH_GROUP_USER_DATA_SUCCESS:
        return {
            ...state,
            [`is_fetching_user_data`]: false,
            ['selected_group_user_data']: payload.data,
            error_msg: null,
        };
        case FETCH_GROUP_USER_DATA_FAIL:
        return {
            ...state,
            [`is_fetching_user_data`]: false,
            error_msg: payload.err,
        };
        case SET_GROUP_USER_ITEM:
        return {
            ...state,
            selected_group_user_item: payload,
        };
        case RESET_SELECTED_GROUP_USER_ITEM:
        return {
            ...state,
            selected_group_user_item: {},
        };
        case RESET_GROUP_USER_DATA:
        const newStateUserObj = payload
            .map(n => ({ [`selected_group_user_data`]: [] }))
            .reduce((acc, curr) => ({ ...acc, ...curr }), {});
        return {
            ...state,
            ...newStateUserObj,
        };

        case FETCH_GROUP_GUIDE_DATA_REQUEST:
        return {
            ...state,
            [`is_fetching_guide_data`]: payload.fetching,
        };
        case FETCH_GROUP_GUIDE_DATA_SUCCESS:
        return {
            ...state,
            [`is_fetching_guide_data`]: false,
            ['selected_group_guide_data']: payload.data,
            error_msg: null,
        };
        case FETCH_GROUP_GUIDE_DATA_FAIL:
        return {
            ...state,
            [`is_fetching_guide_data`]: false,
            error_msg: payload.err,
        };
        case SET_GROUP_GUIDE_ITEM:
        return {
            ...state,
            selected_group_guide_item: payload,
        };
        case RESET_SELECTED_GROUP_GUIDE_ITEM:
        return {
            ...state,
            selected_group_guide_item: {},
        };
        case RESET_GROUP_GUIDE_DATA:
        const newStateGuideObj = payload
            .map(n => ({ [`selected_group_guide_data`]: [] }))
            .reduce((acc, curr) => ({ ...acc, ...curr }), {});
        return {
            ...state,
            ...newStateGuideObj,
        };

        case FETCH_GROUP_ASSET_DATA_REQUEST:
        return {
            ...state,
            [`is_fetching_asset_data`]: payload.fetching,
        };
        case FETCH_GROUP_ASSET_DATA_SUCCESS:
        return {
            ...state,
            [`is_fetching_asset_data`]: false,
            ['selected_group_asset_data']: payload.data,
            error_msg: null,
        };
        case FETCH_GROUP_ASSET_DATA_FAIL:
        return {
            ...state,
            [`is_fetching_asset_data`]: false,
            error_msg: payload.err,
        };
        case SET_GROUP_ASSET_ITEM:
        return {
            ...state,
            selected_group_asset_item: payload,
        };
        case RESET_SELECTED_GROUP_ASSET_ITEM:
        return {
            ...state,
            selected_group_asset_item: {},
        };
        case RESET_GROUP_ASSET_DATA:
        const newStateAssetObj = payload
            .map(n => ({ [`selected_group_asset_data`]: [] }))
            .reduce((acc, curr) => ({ ...acc, ...curr }), {});
        return {
            ...state,
            ...newStateAssetObj,
        };

      case CHANGE_GROUP_USER_ROLE:
      return {
        ...state,
        selected_group_user_data: state.selected_group_user_data.map(element => {
          if (element.user_id === payload.user_id) {
            return {
              ...element,
              role_name: payload.role_name,
            };
          } else {
            return element;
          }
        }),
      };

      case FETCH_GROUP_DETAIL_REQUEST:
        return {
            ...state,
            [`is_fetching_group_detail`]: payload.fetching,
        };
      case FETCH_GROUP_DETAIL_SUCCESS:
        return {
            ...state,
            [`is_fetching_group_detail`]: false,
            ['selected_group_detail']: payload.data,
            error_msg: null,
        };
      case FETCH_GROUP_DETAIL_FAIL:
        return {
            ...state,
            [`is_fetching_group_detail`]: false,
            error_msg: payload.err,
        };
      case RESET_GROUP_DETAIL:
        return {
            ...state,
            ['selected_group_detail']: null,
        };

        case ADD_GROUP:
        return {
            ...state,
            [`data`]: [
            ...state[`data`],
            payload.data,
            ],
        };

        case SET_GROUP_COMPANY_ITEM:
        return {
            ...state,
            selected_group_company_item: payload,
        };
        case RESET_GROUP_COMPANY_ITEM:
        return {
            ...state,
            selected_group_company_item: null,
        };

        case FETCH_GROUP_HIERARCHY_REQUEST:
        return {
            ...state,
            [`is_fetching_group_hierarchy`]: payload.fetching,
        };
      case FETCH_GROUP_HIERARCHY_SUCCESS:
        return {
            ...state,
            [`is_fetching_group_hierarchy`]: false,
            ['selected_group_hierarchy']: payload.data,
            error_msg: null,
        };
      case FETCH_GROUP_HIERARCHY_FAIL:
        return {
            ...state,
            [`is_fetching_group_hierarchy`]: false,
            error_msg: payload.err,
        };
     case RESET_GROUP_HIERARCHY:
        return {
            ...state,
            ['selected_group_hierarchy']: null,
        };
    case SET_GROUP_EXPANDED_KEY:
        return {
            ...state,
            ['selected_expanded_keys']: payload,
        };
    case RESET_GROUP_EXPANDED_KEY:
        return {
            ...state,
            ['selected_expanded_keys']: [],
        };
    case SET_GROUP_SELECT_KEY:
        return {
            ...state,
            ['selected_key']: payload,
        };
    case RESET_GROUP_SELECT_KEY:
        return {
            ...state,
            ['selected_key']: [],
        };
     default:
        return state;
      
    }
}
  
  export default groupReducer;