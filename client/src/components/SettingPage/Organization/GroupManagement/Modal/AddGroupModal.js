import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { checkTokenExpire } from '../../../../../utils/auth';
import { fetchGroupData, fetchGroupDetailData, fetchGroupHierarchyData, fetchGroupUserData, setGroupItem } from '../../../../../actions';
import styles from '../../../Style/GroupManagement.module.css'
import axios from 'axios';
import GroupManagementButton from '../GroupManagementButton';
import { handleGroupData } from '../utils';
import GroupModalFrame from './GroupModalFrame';

function AddGroupModal(props) {
    const {isModalOpen, onClose, setNotificationStatus} = props
    const dispatch = useDispatch()

    const groupPath = useSelector
    (state => state.groups.selected_group_hierarchy);
    const groupDetail = useSelector(state => state.groups.selected_group_detail);
    const groupCompanyID = useSelector(state => state.groups.selected_group_company_item)
    const selectedGroupID = useSelector(state => state.groups.selected_group_item)


    const [values ,setValues] = React.useState({
        groupName: '',
        groupDescription: ''
    })
    
    const isSelectedGroupNull = () =>{
        if(selectedGroupID === 'NULL' || selectedGroupID === null)return true
        return false
    }

    const handleModalClose = () => {
        onClose();
        setValues({
            groupName: '',
            groupDescription: ''
        })
    }

    const handleChangeInput = (valueTitle) => (event) => {
        setValues({
            ...values,
            [valueTitle]: event.target.value
        })
    }

    const handleAddGroup =async() => {
        let parent_id = null;
        let level = 1;
        if (
            groupDetail !== null &&
            selectedGroupID !== null &&
            selectedGroupID !== 'NULL'
        ) {
            parent_id = groupDetail.id;
            level = groupDetail.level + 1;
        }

        const request = await axios.post(
            '/api/group',
            {
                name: values.groupName,
                description: values.groupDescription || null,
                parent_id: parent_id,
                level: level,
                group_company_id: groupCompanyID,
            },
            await checkTokenExpire(),
        );

        const { is_success, group } = request.data;
        if (is_success) {
            // 새로 생성된 그룹 노드로 이동후 데이터 불러오기
            handleGroupData(dispatch,group.id)
            console.log( 'message:', 'Group item has been added' );
            dispatch(fetchGroupData(groupCompanyID));
            setNotificationStatus({
                open: true,
                success: true,
                successText: 'Group item has been added',
                failText: '',
                text: '',
                progress: 0,
            });

        } else {
            setNotificationStatus({
                open: true,
                success: false,
                successText: '',
                failText: 'Group item cannot be added',
                text: '',
                progress: 0,
            });

        }
        setValues({
            groupName: '',
            groupDescription: ''
        })
        onClose()
    }

    const renderAddGroupModal = () => {
        return (
            <>
                <div>
                    <span className="SmallTitle">Hierarchy : </span>
                    <span className="Body_16pt">{isSelectedGroupNull() ? 'ALL' : groupPath}</span>
                </div>
                <div className={styles.GroupInputBox}>
                    <label htmlFor='groupName' className='Label'>Name</label>
                    <input
                    type="text"
                    id="groupName"
                    name="groupName"
                    className={`${styles.GroupInput} InputText`}
                    value={values.groupName}
                    onChange={handleChangeInput('groupName')}
                />
                </div>
                <div className={styles.GroupInputBox}>
                    <label htmlFor='groupDescription' className='Label'>Description</label>
                    <input
                    type="text"
                    id="groupDescription"
                    name="groupDescription"
                    className={`${styles.GroupInput} InputText`}
                    value={values.groupDescription}
                    onChange={handleChangeInput('groupDescription')}
                />
                </div>
            </>
        );
    };

    const renderAddGroupAction = () => {
       return <GroupManagementButton text={'Add'} onClick={handleAddGroup}/>
    };

    return (
        <>
        {isModalOpen ?<GroupModalFrame
            title={'Add Group'}
            isOpen={isModalOpen}
            contents={renderAddGroupModal()}
            action={renderAddGroupAction()}
            width={500}
            onClose={handleModalClose}
        /> : null}
        </>
    );
}

export default AddGroupModal;