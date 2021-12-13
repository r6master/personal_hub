import { FETCH_PERSONAL_USAGE_FAIL, FETCH_PERSONAL_USAGE_REQUEST, FETCH_PERSONAL_USAGE_SUCCESS, RESET_PERSONAL_USAGE } from "../actions/types"

const INITIAL_STATE = {
    data:{  bar_type:{},
        chart_type:{} 
      },
    error_msg: "",
    is_fetching: false,
}

const personalUsageReducer = ( state = INITIAL_STATE,{type,payload}) => {
    switch(type) {
        case FETCH_PERSONAL_USAGE_REQUEST:
            return {
                ...state,
                is_fetching: payload,
            }
        case FETCH_PERSONAL_USAGE_SUCCESS:
            return {
                ...state,
                data:payload,
                is_fetching:false,
                error_msg:"",
            }
        case FETCH_PERSONAL_USAGE_FAIL:
            return {
                ...state,
                data: {},
                is_fetching:false,
                error_msg: payload,
            }
        case RESET_PERSONAL_USAGE:
            return INITIAL_STATE;
            default:
                return state;
    }
}

export default personalUsageReducer