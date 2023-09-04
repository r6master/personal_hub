import React from 'react';
import GroupManagementButton from './GroupManagementButton';
import GroupListTree from './GroupListTree';
import { useDispatch, useSelector } from 'react-redux';
import styles from '../../Style/GroupManagement.module.css';

import AddGroupModal from './Modal/AddGroupModal';

function GroupList(props) {
    const currentUserCompanyID = useSelector(state => state.current_user.data.company_id);

    const [isModalOpen, setIsModalOpen] = React.useState(false);
    // const [groupName, setGroupName] = React.useState(null)
    // const [GroupDescription, setGroupDescription] = React.useState(null)
    const handleModalClose = () => {
        setIsModalOpen(false);
    };
    const handleModalOpen = () => {
        setIsModalOpen(true);
    };

    return (
        <>
            <GroupManagementButton text={'Add Group'} onClick={handleModalOpen} />
            {currentUserCompanyID ? <GroupListTree /> : null}
            <AddGroupModal isModalOpen={isModalOpen} onClose={handleModalClose} />
        </>
    );
}

export default GroupList;
