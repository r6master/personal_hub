import * as React from 'react';
import '../Style/Company.css';
import { useDispatch, useSelector } from 'react-redux';
import CompanyList from './CompanyList';
import CompanyInformation from './CompanyInformation';
import { authorizeRequest, fetchToken } from '../../../utils/token';
import { setCompanies, resetCompanies, deleteCompany, updateCompany } from '../../../actions';
import axios from 'axios';
import Notification from '../../Common/ETC/Notification';

const CompanyManagement = () => {
    const dispatch = useDispatch();
    const [isInformation, setIsInformation] = React.useState(true);
    const companies = useSelector(state => state.companies);
    const currentUser = useSelector(state => state.current_user.data);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });

    React.useEffect(() => {
        if (currentUser.is_system_admin) {
            //setIsInformation(false);
            fetchCompany(currentUser.company_id);
            setIsInformation(true);
        } else {
            fetchCompany(currentUser.company_id);
            setIsInformation(true);
        }
    }, []);

    const fetchCompany = async company_id => {
        const request = await axios.get(`/api/company`, {
            params: {
                id: company_id,
            },
            headers: authorizeRequest().headers,
        });
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(updateCompany(result));
        }
    };

    const handleOpenInformation = company_id => {
        fetchCompany(company_id);
        setIsInformation(true);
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
