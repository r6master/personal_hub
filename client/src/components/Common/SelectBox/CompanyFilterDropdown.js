import * as React from 'react';
import BaseSelectBox from '../SelectBox/BaseFrameV2';
import { setCompanies, resetCompanies } from '../../../actions';
import { useDispatch, useSelector } from 'react-redux';
import { checkTokenExpire } from '../../../utils/auth';
import axios from 'axios';

const CompanyFilterDropdown = props => {
    const dispatch = useDispatch();
    const companies = useSelector(state => state.companies.companies);
    const isSystemAdmin = useSelector(state => state.current_user.data.is_system_admin);
    const { onChange, defaultValue, isExcludeAll } = props;
    const [companyCombo, setCompanyCombo] = React.useState([]);

    React.useEffect(() => {
        if (!companies || companies.length === 0) {
            fetchCompanies(isExcludeAll);
        }
        return () => {
            dispatch(resetCompanies());
        };
    }, []);

    React.useEffect(() => {
        let result = [];
        for (let element of companies) {
            result.push({
                type : element.id,
                name: element.name
            })
        }
        setCompanyCombo(result);
    }, [companies])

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

    return (
        <>
            {companies && companies.length > 0 && isSystemAdmin && (
                <BaseSelectBox
                    title="Company"
                    item={companyCombo}
                    value={defaultValue ? defaultValue : companies[0]}
                    onChange={onChange}
                    isHideAll={true}
                />
            )}
        </>
    );
};

export default CompanyFilterDropdown;
