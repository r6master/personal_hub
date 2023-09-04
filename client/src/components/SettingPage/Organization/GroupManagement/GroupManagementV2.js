import React from 'react';
import styles from '../../Style/GroupManagement.module.css';
import GroupManagementButton from './GroupManagementButton';
import GroupListTree from './GroupListTree';
import { useDispatch, useSelector } from 'react-redux';
import GroupListTabs from './GroupListTabs/GroupListTabs';
import GroupInfo from './GroupInfo';
import GroupList from './GroupList';
import { fetchGroupData, setGroupCompanyItem } from '../../../../actions';

function GroupManagementV2(props) {
    const currentCompany = useSelector(state=> state.current_user.data.company_id)

    const dispatch = useDispatch()

    React.useEffect(()=> {
        if(currentCompany){
            dispatch(fetchGroupData(currentCompany));
            dispatch(setGroupCompanyItem(currentCompany))
        }
    },[currentCompany])

    return (
        <div className={styles.GroupManagement}>
            <div className={styles.GroupList}>
                <GroupList />
            </div>
            <div className={styles.rightPanel}>
                <div className={styles.GroupInfo}>
                    <GroupInfo />
                </div>
                <div className={styles.GroupListItem}>
                    <GroupListTabs />
                </div>
            </div>
        </div>
    );
}

export default GroupManagementV2;
