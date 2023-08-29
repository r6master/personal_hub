import React from 'react';
import styles from '../../Style/GroupManagement.module.css'
import GroupManagementButton from './GroupManagementButton';
import GroupListTree from './GroupListTree';
import { useSelector } from 'react-redux';


function GroupManagementV2(props) {
    const currentUserCompanyID = useSelector(state => state.current_user.data.company_id); 

    const [companyID, setCompanyID] = React.useState(null)

    React.useEffect(()=>{
        if(currentUserCompanyID){
            setCompanyID(currentUserCompanyID)
        }
  
    },[currentUserCompanyID])

    return (
       <div className={styles.GroupManagement}>
        <div className={styles.GroupList}>
         <GroupManagementButton text={'Add Group'}/>
         {companyID ? <GroupListTree companyID={companyID} /> : null}
        </div>
        <div className={styles.rightPanel}>
            <div className={styles.GroupInfo}></div>
            <div className={styles.GroupListItem}></div>
        </div>
     
       </div>
    );
}

export default GroupManagementV2;