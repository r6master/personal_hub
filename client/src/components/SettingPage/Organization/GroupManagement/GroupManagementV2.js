import React from 'react';
import styles from '../../Style/GroupManagement.module.css';
import GroupManagementButton from './GroupManagementButton';
import GroupListTree from './GroupListTree';
import { useSelector } from 'react-redux';
import GroupListTabs from './GroupListTabs/GroupListTabs';
import MoreOption from '../../../Common/Button/MoreOption';

function GroupManagementV2(props) {
    const currentUserCompanyID = useSelector(state => state.current_user.data.company_id);
    const groupPath = useSelector(state => state.groups.selected_group_hierarchy);
    const groupDetail = useSelector(state => state.groups.selected_group_detail);

    const [companyID, setCompanyID] = React.useState(null);

    React.useEffect(() => {
        if (currentUserCompanyID) {
            setCompanyID(currentUserCompanyID);
        }
    }, [currentUserCompanyID]);

    return (
        <div className={styles.GroupManagement}>
            <div className={styles.GroupList}>
                <GroupManagementButton text={'Add Group'} />
                {companyID ? <GroupListTree companyID={companyID} /> : null}
            </div>
            <div className={styles.rightPanel}>
                <div className={styles.GroupInfo}>
                    <div className={styles.GroupPath}>
                        <div>
                        <span className="SmallTitle">Hierarchy : </span>
                        <span className="Body_16pt">{groupPath}</span>
                        </div>
                        <div>
                            <MoreOption />
                        </div>
                    </div>
                    <div className="GroupDescription">
                        <span className="SmallTitle">{'Description '} </span>
                        <br />
                        <span className="Body_16pt">{groupDetail?.description}</span>
                    </div>
                </div>
                <div className={styles.GroupListItem}>
                    <GroupListTabs/>
                </div>
            </div>
        </div>
    );
}

export default GroupManagementV2;
