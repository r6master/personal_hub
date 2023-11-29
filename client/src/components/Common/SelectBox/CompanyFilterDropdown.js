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

    return (
        <>
            {companies && companies.length > 0 && isSystemAdmin && (
                <BaseSelectBox
                    title="Company"
                    item={companies}
                    value={defaultValue
                        ? companies.find(element => element.id === defaultValue)
                        : companies[0]}
                    onChange={onChange}
                    isHideAll={true}
                />
            )}
        </>
    );
};

export default CompanyFilterDropdown;
