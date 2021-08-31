import {
    FETCH_PRODUCT_DATA_REQUEST,
    FETCH_PRODUCT_DATA_SUCCESS,
    FETCH_PRODUCT_DATA_FAIL,
    RESET_PRODUCT_DATA,
    SET_PRODUCT_COMPANY_ID,
    RESET_PRODUCT_COMPANY_ID,
    FETCH_PRODUCT_ITEM_REQUEST,
    FETCH_PRODUCT_ITEM_SUCCESS,
    FETCH_PRODUCT_ITEM_FAIL,
    RESET_PRODUCT_ITEM,
    FETCH_PRODUCT_HIERARCHY_REQUEST,
    FETCH_PRODUCT_HIERARCHY_SUCCESS,
    FETCH_PRODUCT_HIERARCHY_FAIL,
    RESET_PRODUCT_HIERARCHY,
    FETCH_PRODUCT_GROUP_REQUEST,
    FETCH_PRODUCT_GROUP_SUCCESS,
    FETCH_PRODUCT_GROUP_FAIL,
    RESET_PRODUCT_GROUP,
    FETCH_PRODUCT_GUIDE_REQUEST,
    FETCH_PRODUCT_GUIDE_SUCCESS,
    FETCH_PRODUCT_GUIDE_FAIL,
    RESET_PRODUCT_GUIDE,
    FETCH_PRODUCT_ASSET_REQUEST,
    FETCH_PRODUCT_ASSET_SUCCESS,
    FETCH_PRODUCT_ASSET_FAIL,
    RESET_PRODUCT_ASSET,
    CHANGE_PRODUCT_GROUP,
    SET_PRODUCT_EXPANDED_KEY,
    RESET_PRODUCT_EXPANDED_KEY,
    SET_PRODUCT_ID,
    RESET_PRODUCT_ID,
    SET_PRODUCT_SELECT_KEY,
    RESET_PRODUCT_SELECT_KEY
} from '../actions/types';

const INITIAL_STATE = {
    tree_data: [],
    selected_product_id: null,
    selected_product_item: null,
    selected_product_company_id: null,
    selected_product_hierarchy: null,
    selected_product_group: [],
    selected_expanded_keys:[],
    product_group:[],
    selected_key:[],
    selected_product_guide: [],
    selected_product_asset: [],
    is_fetching_data: false,
    is_fetching_selected_item: false,
    is_fetching_selected_hierarchy: false,
    is_fetching_selected_group: false,
    is_fetching_selected_guide: false,
    is_fetching_selected_asset: false,
    error_msg: null,
};

function productReducer(state = INITIAL_STATE, { type, payload }) {
    switch (type) {
        case FETCH_PRODUCT_DATA_REQUEST:
        return {
            ...state,
            [`is_fetching_data`]: payload.fetching,
        };
        case FETCH_PRODUCT_DATA_SUCCESS:
        return {
            ...state,
            [`is_fetching_data`]: false,
            ['tree_data']: payload,
            error_msg: null,
        };
        case FETCH_PRODUCT_DATA_FAIL:
        return {
            ...state,
            [`is_fetching_data`]: false,
            error_msg: payload.err,
        };
        case RESET_PRODUCT_DATA:
        return {
            ...state,
            [`tree_data`]: [],
        };
        case SET_PRODUCT_COMPANY_ID:
        return {
            ...state,
            [`selected_product_company_id`]: payload,
        };
        case RESET_PRODUCT_COMPANY_ID:
        return {
            ...state,
            [`selected_product_company_id`]: null,
        };
        case FETCH_PRODUCT_ITEM_REQUEST:
        return {
            ...state,
            [`is_fetching_selected_item`]: payload.fetching,
        };
        case FETCH_PRODUCT_ITEM_SUCCESS:
        return {
            ...state,
            [`is_fetching_selected_item`]: false,
            ['selected_product_item']: payload.data,
            error_msg: null,
        };
        case FETCH_PRODUCT_ITEM_FAIL:
        return {
            ...state,
            [`is_fetching_selected_item`]: false,
            error_msg: payload.err,
        };
        case RESET_PRODUCT_ITEM:
        return {
            ...state,
            [`selected_product_item`]: null,
        };

        case FETCH_PRODUCT_HIERARCHY_REQUEST:
        return {
            ...state,
            [`is_fetching_selected_hierarchy`]: payload.fetching,
        };
        case FETCH_PRODUCT_HIERARCHY_SUCCESS:
        return {
            ...state,
            [`is_fetching_selected_hierarchy`]: false,
            ['selected_product_hierarchy']: payload.data,
            error_msg: null,
        };
        case FETCH_PRODUCT_HIERARCHY_FAIL:
        return {
            ...state,
            [`is_fetching_selected_hierarchy`]: false,
            error_msg: payload.err,
        };
        case RESET_PRODUCT_HIERARCHY:
        return {
            ...state,
            [`selected_product_hierarchy`]: null,
        };

        case FETCH_PRODUCT_GROUP_REQUEST:
        return {
            ...state,
            [`is_fetching_selected_group`]: payload.fetching,
        };
        case FETCH_PRODUCT_GROUP_SUCCESS:
        return {
            ...state,
            [`is_fetching_selected_group`]: false,
            ['selected_product_group']: payload.data,
            ['product_group']: payload.key,
            error_msg: null,
        };
        case FETCH_PRODUCT_GROUP_FAIL:
        return {
            ...state,
            [`is_fetching_selected_group`]: false,
            error_msg: payload.err,
        };
        case RESET_PRODUCT_GROUP:
        return {
            ...state,
            [`selected_product_group`]: [],
        };

        case FETCH_PRODUCT_GUIDE_REQUEST:
        return {
            ...state,
            [`is_fetching_selected_guide`]: payload.fetching,
        };
        case FETCH_PRODUCT_GUIDE_SUCCESS:
        return {
            ...state,
            [`is_fetching_selected_guide`]: false,
            ['selected_product_guide']: payload.data,
            error_msg: null,
        };
        case FETCH_PRODUCT_GUIDE_FAIL:
        return {
            ...state,
            [`is_fetching_selected_guide`]: false,
            error_msg: payload.err,
        };
        case RESET_PRODUCT_GUIDE:
        return {
            ...state,
            [`selected_product_guide`]: [],
        };

        case FETCH_PRODUCT_ASSET_REQUEST:
        return {
            ...state,
            [`is_fetching_selected_asset`]: payload.fetching,
        };
        case FETCH_PRODUCT_ASSET_SUCCESS:
        return {
            ...state,
            [`is_fetching_selected_asset`]: false,
            ['selected_product_asset']: payload.data,
            error_msg: null,
        };
        case FETCH_PRODUCT_ASSET_FAIL:
        return {
            ...state,
            [`is_fetching_selected_asset`]: false,
            error_msg: payload.err,
        };
        case RESET_PRODUCT_ASSET:
        return {
            ...state,
            [`selected_product_asset`]: [],
        };
        case CHANGE_PRODUCT_GROUP:
        return {
            ...state,
            [`product_group`]: payload,
        };
        case SET_PRODUCT_EXPANDED_KEY:
        return {
            ...state,
            ['selected_expanded_keys']: payload,
        };
        case RESET_PRODUCT_EXPANDED_KEY:
        return {
            ...state,
            ['selected_expanded_keys']: [],
        };
        case SET_PRODUCT_ID:
        return {
            ...state,
            ['selected_product_id']: payload,
        };
        case RESET_PRODUCT_ID:
        return {
            ...state,
            ['selected_product_id']: [],
        };
        case SET_PRODUCT_SELECT_KEY:
        return {
            ...state,
            ['selected_key']: payload,
        };
         case RESET_PRODUCT_SELECT_KEY:
        return {
            ...state,
            ['selected_key']: [],
        };
        default:
        return state;
    }
}
  
export default productReducer;