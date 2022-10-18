import * as React from 'react';
import TextField from '@mui/material/TextField';
import { Autocomplete } from '@mui/material';
import { CompanyListStyle } from '../Style/CommonComponentStyle';
import KeyboardArrowDownOutlinedIcon from '@mui/icons-material/KeyboardArrowDownOutlined';
import { setCompanies, resetCompanies } from '../../../actions';
import { useDispatch, useSelector } from 'react-redux';
import { checkTokenExpire } from '../../../utils/auth';
import axios from 'axios';

const CompanyFilterDropdown = props => {
    const dispatch = useDispatch();
    const companies = useSelector(state => state.companies.companies);
    const isSystemAdmin = useSelector(state => state.current_user.data.is_system_admin);
    const { onChange, defaultValue, isExcludeAll } = props;

    React.useEffect(() => {
        // console.log(defaultValue);
        // fetchCompanies(isExcludeAll);
        return () => {
            dispatch(resetCompanies());
        };
    }, []);

    React.useEffect(() => {
        if (!companies || companies.length === 0) {
            fetchCompanies(isExcludeAll);
        }
    }, [companies]);

    const fetchCompanies = async isExcludeAll => {
        const request = await axios.get(`/api/companies`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            if (isExcludeAll) {
                dispatch(setCompanies(result.companies));
            } else {
                dispatch(setCompanies([{ id: null, name: 'All' }, ...result.companies]));
            }
        }
    };

    const handleClick = (event, value) => {
        if (value === null) return;
        onChange(value);
    };

    return (
        <>
            {companies && companies.length > 0 && isSystemAdmin && (
                <Autocomplete
                    disablePortal
                    size="small"
                    id="combo-box-demo"
                    options={companies}
                    getOptionLabel={option => option.name}
                    defaultValue={
                        defaultValue
                            ? companies.find(element => element.id === defaultValue)
                            : companies[0]
                    }
                    disableClearable={true}
                    popupIcon={<KeyboardArrowDownOutlinedIcon />}
                    onChange={handleClick}
                    style={CompanyListStyle}
                    renderInput={params => <TextField {...params} label={'Company'} />}
                />
            )}
        </>
    );
};

export default CompanyFilterDropdown;
