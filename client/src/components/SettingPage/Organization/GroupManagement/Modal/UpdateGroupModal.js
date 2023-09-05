import React from 'react';
import GroupModalFrame from './GroupModalFrame';
import { useDispatch, useSelector } from 'react-redux';
import styles from '../../../Style/GroupManagement.module.css';
import GroupManagementButton from '../GroupManagementButton';
import { checkTokenExpire } from '../../../../../utils/auth';
import {
    fetchGroupData,
    fetchGroupDetailData,
    fetchGroupHierarchyData,
} from '../../../../../actions';
import axios from 'axios';
import { TextareaAutosize } from '@mui/material';

function UpdateGroupModal(props) {
    const { isUpdateModal, onClose } = props;

    const dispatch = useDispatch();

    const groupDetail = useSelector(state => state.groups.selected_group_detail);
    const groupPath = useSelector(state => state.groups.selected_group_hierarchy);
    const groupCompanyID = useSelector(state => state.groups.selected_group_company_item);

    const [values, setValues] = React.useState({
        groupName: '',
        groupDescription: '',
    });

    React.useEffect(() => {
        if (groupDetail) {
            setValues({
                groupName: groupDetail.name,
                groupDescription: groupDetail.description || '' ,
            });
        }

    
    }, [groupDetail]);

    const handleChangeInput = valueTitle => event => {
        setValues({
            ...values,
            [valueTitle]: event.target.value,
        });
    };

    const handleUpdateGroup = async () => {
        const groupID = groupDetail.id;
        const newGroupData = {
            id: groupID,
            name: values.groupName,
            description: values.groupDescription,
        };

        const request = await axios.put('/api/group', newGroupData, await checkTokenExpire());
        const { is_success } = request.data;
        if (is_success) {
            dispatch(fetchGroupDetailData(groupID));
            dispatch(fetchGroupData(groupCompanyID));
            dispatch(fetchGroupHierarchyData(groupID));
            console.log({ message: 'Group info has been modified' });
        } else {
            console.error({ message: 'Group info could not be modified' });
        }
        onClose();
    };

    const renderUpdateGroupModal = () => {
        return (
            <>
                <div>
                    <span className="SmallTitle">Hierarchy : </span>
                    <span className="Body_16pt">{groupPath}</span>
                </div>
                <div className={styles.GroupInputBox}>
                    <label htmlFor="groupName" className="Label">
                        Name
                    </label>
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
                    <label htmlFor="groupDescription" className="Label">
                        Description
                    </label>
                    {/* <input
                        type="text"
                        id="groupDescription"
                        name="groupDescription"
                        className={`${styles.GroupInput} InputText`}
                        value={values.groupDescription}
                        onChange={handleChangeInput('groupDescription')}
                    /> */}
                    <TextareaAutosize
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

    const renderUpdateGroupAction = () => {
        return <GroupManagementButton text={'Update'} onClick={handleUpdateGroup} />;
    };

    return (
        <GroupModalFrame
            title={'Update Group'}
            isOpen={isUpdateModal}
            contents={renderUpdateGroupModal()}
            action={renderUpdateGroupAction()}
            width={500}
            onClose={onClose}
        />
    );
}

export default UpdateGroupModal;
