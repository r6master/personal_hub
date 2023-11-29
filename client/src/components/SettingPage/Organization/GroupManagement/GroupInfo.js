import React from 'react';
import styles from '../../Style/GroupManagement.module.css';
import { useSelector } from 'react-redux';
import MoreOptionDropDown from '../../../Common/ETC/MoreOptionDropDown';

import DeleteGroupModal from './Modal/DeleteGroupModal';
import UpdateGroupModal from './Modal/UpdateGroupModal';

function GroupInfo(props) {
    const groupDetail = useSelector(state => state.groups.selected_group_detail);
    const groupPath = useSelector(state => state.groups.selected_group_hierarchy);
    const selectedGroupID = useSelector(state => state.groups.selected_group_item);

    const [groupID, setGroupID] = React.useState(null);

    const [isDeleteModal, setIsDeleteModal] = React.useState(false);
    const [isUpdateModal, setIsUpdateModal] = React.useState(false);

    const handleDeleteModalClose = () => {
        setIsDeleteModal(false);
    };

    const handleDeleteModalOpen = () => {
        setIsDeleteModal(true);
    };
    const handleUpdateModalClose = () => {
        setIsUpdateModal(false);
    };

    const handleUpdateModalOpen = () => {
        setIsUpdateModal(true);
    };

    const renderMoreOption = () => {
        let result = [];
        result.push({
            title: <span className="Body1">Edit</span>,
            onClick: handleUpdateModalOpen,
        });

        result.push({
            title: <span className="Body1 DeleteBtn">Delete This Group</span>,
            onClick: handleDeleteModalOpen,
        });

        return result;
    };

    const handleClickMoreOption = groupID => {
        setGroupID(groupID);
    };

    return (
        <>
            <div className={styles.GroupPath}>
                <div>
                    <span className="SmallTitle">Hierarchy : </span>
                    <span className="Body_16pt">{groupPath}</span>
                </div>
                <div>
                    {(selectedGroupID !== "NULL" && selectedGroupID) ? (
                        <MoreOptionDropDown
                            onMoreOptionClick={() => handleClickMoreOption(groupDetail.id)}
                            childNodes={renderMoreOption()}
                        />
                    ) : null}
                </div>
            </div>
            <div className="GroupDescription">
                <span className="SmallTitle">{'Description :'} </span>
                <br />
                <span className="Body_16pt">{groupDetail?.description}</span>
            </div>
            {isDeleteModal ? (
                <DeleteGroupModal isDeleteModal={isDeleteModal} onClose={handleDeleteModalClose} />
            ) : null}
            {isUpdateModal ? (
                <UpdateGroupModal isUpdateModal={isUpdateModal} onClose={handleUpdateModalClose} />
            ) : null}
        </>
    );
}

export default GroupInfo;
