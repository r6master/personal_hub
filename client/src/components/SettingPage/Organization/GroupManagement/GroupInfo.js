import React from 'react';
import styles from '../../Style/GroupManagement.module.css';
import { useSelector } from 'react-redux';
import MoreOptionDropDown from '../../../Common/ETC/MoreOptionDropDown';

import DeleteGroupModal from './Modal/DeleteGroupModal';

function GroupInfo(props) {
    const groupDetail = useSelector(state => state.groups.selected_group_detail);
    const groupPath = useSelector(state => state.groups.selected_group_hierarchy);

    const [groupID, setGroupID] = React.useState(null);
    // const [isModalOpen, setIsModalOpen] = React.useState({
    //     update:false,
    //     delete:false
    // })

    const [isDeleteModal, setIsDeleteModal] = React.useState(false)

    const handleDeleteModalClose = () => {
    setIsDeleteModal(false)
    }

    const handleDeleteModalOpen = () => {
        setIsDeleteModal(true)
    }

    const renderMoreOption = () => {
        let result = [];
        result.push({
            title: <span className="Body1">Edit</span>,
            // onClick: () => handleDetailClick(space),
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
                {groupDetail?.id ? (
                    <MoreOptionDropDown
                        onMoreOptionClick={() => handleClickMoreOption(groupDetail.id)}
                        childNodes={renderMoreOption()}
                    />
                ) : null}
            </div>
        </div>
        <div className="GroupDescription">
            <span className="SmallTitle">{'Description '} </span>
            <br />
            <span className="Body_16pt">{groupDetail?.description}</span>
        </div>
            <DeleteGroupModal isDeleteModal={isDeleteModal} onClose={handleDeleteModalClose}/>
    </>
    );
}

export default GroupInfo;