import {
    SET_COMPANIES,
    UPDATE_COMPANY,
    RESET_COMPANIES,
    SET_COMPANY,
    RESET_COMPANY,
    DELETE_COMPANY
} from '../actions/types';

const INITIAL_STATE = {
    companies: [],
    company: {},
};

const companiesReducer = (state = INITIAL_STATE, { type, payload }) => {
    switch (type) {
        case SET_COMPANIES:
            return {
                ...state,
                companies: payload,
            };
        case UPDATE_COMPANY: {
            let companies = state.companies;
            const idx = companies.findIndex(element => element.id === payload.id);
            if (companies[idx]) {
                companies[idx] = payload;
            } else {
                companies.push(payload);
            }

            return {
                ...state,
                companies: companies,
                company: payload,
            };
        }

        case DELETE_COMPANY:
            return {
                ...state,
                companies:
                    state.companies !== [] &&
                    state.companies.filter(company => company.id !== payload),
                    company: {},
            };

        case SET_COMPANY: {
            return {
                ...state,
                company: payload,
            };
        }
        case RESET_COMPANY: {
            return {
                ...state,
                company: {},
            };
        }
        case RESET_COMPANIES:
            return {
                ...state,
                companies: [],
            };
        default:
            return state;
    }
};

export default companiesReducer;
