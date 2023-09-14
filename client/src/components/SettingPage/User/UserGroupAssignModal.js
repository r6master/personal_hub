import React from 'react';
import styles from '../Style/UserManagement.module.css'
import BaseFrameModal from '../../Common/Modal/BaseFrame';
import TreeCheckBox from '../../Common/ETC/TreeCheckBox';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGroupData } from '../../../actions';
import { Button } from '@mui/material';
import { checkTokenExpire } from '../../../utils/auth';
import axios from 'axios';

function UserGroupAssignModal(props) {
    const {isOpen, onClose, companyId ,user, setNotificationStatus} = props

    const dispatch = useDispatch()

    const isSystemAdmin = useSelector(state=> state.current_user.data.is_system_admin)
    const isCompanyAdmin = useSelector(state=> state.current_user.data.is_company_admin)
    const groupData = useSelector(state=> state.groups.tree_data)
    const currentUserAssignedGroup = useSelector(state=> state.current_user.data.assigned_groups)
    const currentUser = useSelector(state=> state.current_user.data)

    const [checkedGroupID, setCheckedGroupID] = React.useState([])

    React.useEffect(()=> {
        if(user?.assigned_groups){
            setCheckedGroupID(user?.assigned_groups.map(group=>group.id))
        }
        dispatch(fetchGroupData(companyId))
    },[])
    React.useEffect(()=> {
        // checkedGroupID 초기값 설정
        if(currentUserAssignedGroup){
            const assignedGroupIDs = currentUserAssignedGroup.map((group)=> {
               return group.id
            })
            // setCheckedGroupID(assignedGroupIDs)
        }
    },[])

    const handleChangeSelectTreeItem = (groupIds) =>{
        let result = [];
        for(let value of groupIds){
            let data = currentUser.assigned_groups.find(element=>element.id === value);
            if (data) result.push(value);
        }
        console.log(result)
        setCheckedGroupID(result)
    }

    const handleAssignGroups = async() => {

        const formData = {
            user_id : user.id, 
            group_ids : checkedGroupID
        };

        const request = await axios.post('/api/group_user', formData, await checkTokenExpire());
        const { is_success, message } = request.data;

        if(is_success){
            setNotificationStatus({
                open: true,
                success: true,
                successText: 'User assigned successfully',
                failText: '',
                text: '',
                progress: 0,
            });
            onClose()   
        } else{
            setNotificationStatus({
                open: true,
                success: true,
                successText: '',
                failText: 'Failed to assign user.',
                text: '',
                progress: 0,
            });
            console.log(message)
        }
    }

    const renderGroupTree = (
        <>
         
                <TreeCheckBox data={groupData} 
                onChange={handleChangeSelectTreeItem} 
                checkedGroup={checkedGroupID}
                />
       
        </>
    );

    const renderUserGroupModal = () => {
            return  <div className={styles.UserGroupModal}>
            {renderGroupTree}
            </div>
        
    }

    const renderUserGroupModalAction = () => {
       return <div className='UserRoleModalConfirm'>
        <Button
            variant='text'
            onClick={handleAssignGroups}
        >
            Assign
        </Button>
    </div>
    }

    return (
        <>
       {groupData?.length > 0 ? <BaseFrameModal
            title="User Group"
            contents={renderUserGroupModal()}
            isOpen={isOpen}
            isClose={true}
            onClick={onClose}
            width="25rem"
            height="36.875rem"
            action={renderUserGroupModalAction()}
        /> : null} 
    </>
    );
}

export default UserGroupAssignModal;