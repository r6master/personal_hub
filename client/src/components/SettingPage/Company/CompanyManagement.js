import * as React from 'react';
import '../Style/Company.css';
import { useDispatch, useSelector } from 'react-redux';
import CompanyList from './CompanyList';
import CompanyInformation from './CompanyInformation';
import { checkTokenExpire } from '../../../utils/auth';
import { resetCompanies, resetCompany, updateCompany } from '../../../actions';
import axios from 'axios';
import Notification from '../../Common/ETC/Notification';
import { useHistory } from 'react-router';

const CompanyManagement = () => {
    const dispatch = useDispatch();
    const history = useHistory();
    const [isInformation, setIsInformation] = React.useState(true);
    const companies = useSelector(state => state.companies);
    const currentUser = useSelector(state => state.current_user.data);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });

    React.useEffect(() => {
        return () => {
            dispatch(resetCompany());
            dispatch(resetCompanies());
        };
    }, []);

    React.useEffect(() => {
        if (currentUser.is_system_admin) {
            setIsInformation(false);
        } else {
            fetchCompany(currentUser.company_id);
            setIsInformation(true);
        }
    }, [currentUser]);

    const fetchCompany = async company_id => {
        const request = await axios.get(`/api/company?id=${company_id}`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(updateCompany(result));
        }
    };

    const handleOpenInformation = company_id => {
        fetchCompany(company_id);
        // setIsInformation(true);

        history.push({
            pathname: '/company/management/information',
            state: { company_id },
        });
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleNotificationOpen = notification => {
        setNotification(notification);
    };

    return (
        <div className="CompanyManagementContainer">
            {isInformation ? (
                <>
                    {companies.company !== {} && (
                        <CompanyInformation
                            company={companies.company}
                            onFetchCompany={fetchCompany}
                            onNotificationOpen={handleNotificationOpen}
                            isSystemAdmin={currentUser.is_system_admin}
                        />
                    )}
                </>
            ) : (
                <CompanyList
                    companies={companies.companies}
                    onFetchCompany={fetchCompany}
                    onOpenInformation={handleOpenInformation}
                    onNotificationOpen={handleNotificationOpen}
                />
            )}
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </div>
    );
};

export default CompanyManagement;
