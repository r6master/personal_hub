import React from 'react';
import BaseFrameModal from '../../Common/Modal/BaseFrame';
import TreeCheckBox from '../../Common/ETC/TreeCheckBox';
import { useDispatch, useSelector } from 'react-redux';
import { fetchGroupData } from '../../../actions';

function UserGroupAssignModal(props) {
    const {isOpen, companyId ,user} = props

    const dispatch = useDispatch()

    const isSystemAdmin = useSelector(state=> state.current_user.data.is_system_admin)
    const isCompanyAdmin = useSelector(state=> state.current_user.data.is_company_admin)
    const groupData = useSelector(state=> state.groups.tree_data)
    const currentUserAssignedGroup = useSelector(state=> state.current_user.data.assigned_groups)
    const currentUser = useSelector(state=> state.current_user.data)

    const [checkedGroupID, setCheckedGroupID] = React.useState([])

    React.useEffect(()=> {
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

    const renderGroupTree = (
        <>
            <div className="GroupTreeBox BoxStyle">
                <TreeCheckBox data={groupData} 
                onChange={handleChangeSelectTreeItem} 
                checkedGroup={checkedGroupID}
                />
            </div>
            <span className="Caption1 GroupPrivacyText">
                Anyone in this group can find and view
            </span>
        </>
    );

    const renderUserGroupModal = () => {
        if(groupData?.length > 0){
            return  <div>
            {renderGroupTree}
           
            </div>
        } 

        return <h1>!!!</h1>
    
    }

    return (
        <>
       <BaseFrameModal
            title="User Group"
            contents={renderUserGroupModal()}
            isOpen={isOpen}
            width="36.25rem"
            height="36.875rem"
        /> 
    </>
    );
}

export default UserGroupAssignModal;