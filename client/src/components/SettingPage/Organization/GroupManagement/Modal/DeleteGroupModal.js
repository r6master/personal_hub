import React from 'react';
import GroupModalFrame from './GroupModalFrame';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { fetchToken } from '../../../../../utils/auth';
import { fetchGroupData } from '../../../../../actions';
import styles from '../../../Style/GroupManagement.module.css';
import GroupManagementButton from '../GroupManagementButton';
import { handleGroupData } from '../utils';

function DeleteGroupModal(props) {
    const { isDeleteModal, onClose } = props;

    const dispatch = useDispatch();

    const groupDetail = useSelector(state => state.groups.selected_group_detail);
    const groupPath = useSelector(state => state.groups.selected_group_hierarchy);
    const groupUserData = useSelector(state => state.groups.selected_group_user_data);
    const selectedGroupCompany = useSelector(state => state.groups.selected_group_company_item);

    const handleDeleteGroup = async () => {
        const { id, parent_id } = groupDetail;
        const request = await axios.delete('/api/group', {
            headers: { Authorization: `Bearer ${fetchToken()}` },
            data: { id },
        });
        const { is_success } = request.data;

        if (is_success) {
            dispatch(fetchGroupData(selectedGroupCompany));

            if (parent_id !== null) {
                handleGroupData(dispatch, parent_id);
            } else {
                handleGroupData(dispatch, null);
            }

            console.log({ message: 'Group item has been deleted' });
        } else {
            console.error({ message: 'Group item cannot be deleted' });
        }
        onClose();
    };

    const renderDeleteGroupModal = () => {
        return (
            <div>
                <div className={styles.TargetGroupInfo}>
                    <div>
                        <span className="ButtonText1">Group Name : </span>
                        <span className="Body_16pt">{groupDetail?.name}</span>
                    </div>
                    <span className="ButtonText1">{`${groupUserData?.length} members`}</span>
                </div>
                <span className={`${styles.DeleteModalMessage} Body_16pt`}>
                    Do you really want to delete this group?
                </span>
            </div>
        );
    };

    const renderDeleteGroupAction = () => {
        return (
            <GroupManagementButton text={'Delete'} color={'#ff6565'} onClick={handleDeleteGroup} />
        );
    };

    return (
        <GroupModalFrame
            title={'Delete Group'}
            isOpen={isDeleteModal}
            contents={renderDeleteGroupModal()}
            action={renderDeleteGroupAction()}
            width={400}
            onClose={onClose}
        />
    );
}

export default DeleteGroupModal;
