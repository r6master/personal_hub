import React from 'react';
import styles from '../Style/UserManagement.module.css'
import BaseFrameModal from '../../Common/Modal/BaseFrame';
import TreeCheckBox from '../../Common/ETC/TreeCheckBox';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGroupData } from '../../../actions';
import { Button } from '@mui/material';
import { checkTokenExpire } from '../../../utils/auth';
import axios from 'axios';
import { createTreeNodes } from '../../../utils/createTreeNodes';

function UserGroupAssignModal(props) {
    const {isOpen, onClose, companyId ,user, setNotificationStatus} = props

    const dispatch = useDispatch()

    const currentUser = useSelector(state=> state.current_user.data)

    const [checkedGroupID, setCheckedGroupID] = React.useState([])
    const [companyGroupData, setCompanyGroupData] = React.useState(null);


    React.useEffect(()=> {

        getUserGroupCompanyGroupData()
        dispatch(fetchGroupData(companyId))
    },[])

    const getUserGroupCompanyGroupData = async()=>{
        const request = await axios.get(
            `/api/user_assign_groups_company?user_id=${user.id}&company_id=${companyId}`,
            await checkTokenExpire(),
        );

        const { is_success, result, message } = request.data;

        if(is_success){
           const companyGroup = createTreeNodes(result.company_groups, null)

            setCompanyGroupData(companyGroup);
            setCheckedGroupID(result.user_groups.map((group)=> group.group_id))
        } else{
            console.log(message)
        }
    }

    const handleChangeSelectTreeItem = (groupIds) =>{
        let result = [];
        for(let value of groupIds){
            let data = currentUser.assigned_groups.find(element=>element.id === value);
            if (data) result.push(value);
        }

        setCheckedGroupID(result)
    }

    const handleAssignGroups = async() => {

        const formData = {
            user_id : user.id, 
            group_ids : checkedGroupID
        };

        const request = await axios.post('/api/user_assign_groups', formData, await checkTokenExpire());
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
         
                <TreeCheckBox data={companyGroupData} 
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
       {companyGroupData?.length > 0 ? <BaseFrameModal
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