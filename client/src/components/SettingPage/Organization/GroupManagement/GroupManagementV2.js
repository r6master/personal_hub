import React from 'react';
import styles from '../../Style/GroupManagement.module.css';
import GroupManagementButton from './GroupManagementButton';
import GroupListTree from './GroupListTree';
import { useDispatch, useSelector } from 'react-redux';
import GroupListTabs from './GroupListTabs/GroupListTabs';
import GroupInfo from './GroupInfo';
import GroupList from './GroupList';
import { fetchGroupData, resetSelectedGroupItem, setCompanies, setCompany, setGroupCompanyItem } from '../../../../actions';
import CompanyFilterDropdown from '../../../Common/SelectBox/CompanyFilterDropdown';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import { handleGroupData } from './utils';
import InfoNotification from '../../../Common/ETC/InfoNotification';

function GroupManagementV2(props) {
    const companyList = useSelector(state=> state.companies.companies)
    const isSystemAdmin = useSelector(state=> state.current_user.data.is_system_admin)
    const isCompanyAdmin = useSelector(state=> state.current_user.data.is_company_admin)
    const companyAdminCompanyID = useSelector(state=> state.current_user.data.company_id)
    // const initGroupNodeID = useSelector(state => state.groups?.tree_data[0]?.children[0]?.key)
    const groupData = useSelector(state => state.groups.tree_data);
    const selectedGroupID = useSelector(state => state.groups.selected_group_item);
    const dispatch = useDispatch()

    const [notificationStatus, setNotificationStatus] = React.useState({
        open: false,
        success: undefined,
        successText: '',
        failText: '',
        text: '',
        progress: 0,
    });

    React.useEffect(()=>{
        // 시스템 어드민이면 회사목록 불러오기
        if(isSystemAdmin){
            fetchCompanies()
        }
    },[isSystemAdmin])


    React.useEffect(()=>{
        if(groupData.length !== 0 && groupData[0]?.children.length !== 0){
            const firstNodeID = groupData[0].children[0].key
            handleGroupData(dispatch, firstNodeID)
        }
    return () =>{
            handleGroupData(dispatch, null)
        }
    },[])
    
    React.useEffect(()=>{
        // 컴퍼니 어드민이면 자신의 회사 그룹정보 불러오기
        if(isCompanyAdmin){
            dispatch(setCompany(companyAdminCompanyID))
            dispatch(fetchGroupData(companyAdminCompanyID));
            dispatch(setGroupCompanyItem(companyAdminCompanyID))
        }
    },[isCompanyAdmin])

    React.useEffect(()=> {
        // 시스템 어드민 회사목록 불러오면 목록 첫 번째 회사 정보 불러오기 
        if(isSystemAdmin && companyList[0]){
            dispatch(setCompany(companyList[0].id))
            dispatch(fetchGroupData(companyList[0].id));
            dispatch(setGroupCompanyItem(companyList[0].id))
        }
  
        
    },[companyList])

    const fetchCompanies = async () => {
        const request = await axios.get(`/api/companies`, await checkTokenExpire());
        const { is_success, result } = request.data;
        if (is_success) {
            dispatch(setCompanies(result.companies))
        }
    };

    const handleSelect=(company) => {
        handleGroupData(dispatch, null);
        dispatch(resetSelectedGroupItem());
        dispatch(fetchGroupData(company.id));
        dispatch(setGroupCompanyItem(company.id));
        dispatch(setCompany(company.id))
    }

    const handleNotificationStatusClose = () => {
        setNotificationStatus({
            open: false,
            success: undefined,
            successText: '',
            failText: '',
            text: '',
            progress: 0,
        });
    };

    return (
        <div className={styles.GroupManagement}>
            <div className={styles.GroupList}>
            <div >
                            <CompanyFilterDropdown
                                onChange={handleSelect}
                                isExcludeAll={true}
                            />
                        </div>
                <GroupList setNotificationStatus={setNotificationStatus}/>
            </div>
            <div className={styles.rightPanel}>
                <div className={styles.GroupInfo}>
                    <GroupInfo />
                </div>
                <div className={styles.GroupListItem}>
                    <GroupListTabs />
                </div>
            </div>
            <InfoNotification
                    isOpen={notificationStatus.open}
                    progressValue={notificationStatus.progress}
                    text={notificationStatus.text}
                    onOpen={handleNotificationStatusClose}
                    buttonText={'Cancel'}
                    isSuccess={notificationStatus.success}
                    successText={notificationStatus.successText}
                    failText={notificationStatus.failText}
                />
        </div>
    );
}

export default GroupManagementV2;
