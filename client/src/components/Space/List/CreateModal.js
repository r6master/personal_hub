import * as React from 'react';
import { useHistory } from 'react-router-dom';
import BaseFrameModal from './SpacesModalFrame';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import Notification from '../../Common/ETC/Notification';
import { useDispatch, useSelector } from 'react-redux';
import { TextareaAutosize } from '@mui/material';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import TreeCheckBox from '../../Common/ETC/TreeCheckBox';

const CreateModal = props => {
    const { isOpen, onCreate, onClose, privacy_level } = props;
    const history = useHistory();
    const dispatch = useDispatch();
    const [values, setValues] = React.useState({
        title: '',
        description: '',
        privacy_level: null,
        groups: [],
    });
    const currentUser = useSelector(state => state.current_user.data);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const [privacyLevelCombo, setPrivacyLevelCombo] = React.useState([]);
    const [comboValue, setComboValue] = React.useState();

    const [groupsTreeData, setGroupsTreeData] = React.useState([]);

    React.useEffect(async () => {
        if (currentUser && currentUser.space_privacy_levels.length > 0) {
            let privateLevel = currentUser.space_privacy_levels.find(
                element => element.privacy_level.toUpperCase() === 'PRIVATE',
            );
            let result = [];
            for (let element of currentUser.space_privacy_levels) {
                result.push({
                    type: element.id,
                    name: element.privacy_level.toLowerCase(),
                    description: element.description,
                });
            }
            setPrivacyLevelCombo(result);
            setComboValue({
                type: privateLevel.id,
                name: privateLevel.privacy_level.toLowerCase(),
                description: privateLevel.description,
            });
            setValues({
                ...values,
                title: 'SPACE-' + Math.floor(100000 + Math.random() * 9000000000),
                privacy_level: privateLevel.id,
                description: '',
            });
        } else {
            let privateLevel = privacy_level.find(
                element => element.level.toUpperCase() === 'PRIVATE',
            );
            let publicLevel = privacy_level.find(
                element => element.level.toUpperCase() === 'PUBLIC',
            );
            let result = [];
            result.push({
                type: privateLevel.id,
                name: privateLevel.level.toLowerCase(),
                description: privateLevel.description,
            });
            result.push({
                type: publicLevel.id,
                name: publicLevel.level.toLowerCase(),
                description: publicLevel.description,
            });

            setPrivacyLevelCombo(result);
            setComboValue({
                type: privateLevel.id,
                name: privateLevel.level.toLowerCase(),
                description: privateLevel.description,
            });
            setValues({
                ...values,
                title: 'SPACE-' + Math.floor(100000 + Math.random() * 9000000000),
                privacy_level: privateLevel.id,
                description: '',
            });
        }

        if (currentUser && currentUser.assigned_groups.length > 0) {
            let result = await getGroupData(currentUser.company_id);
            setGroupsTreeData(result);
        }
    }, [isOpen]);

    const getGroupData = async id => {
        const request = await axios.get(`/api/groups?company_id=${id}`, await checkTokenExpire());
        const { is_success, groups } = request.data;
        if (is_success) {
            let result = [];
            for (let element of currentUser.assigned_groups) {
                result = [...result, ...groups.filter(item => item.id === element.id)];
                let parent = groups.find(item => item.id === element.parent_id);
                if (!parent) continue;
                for (let i = parent.level; i >= 1; i--) {
                    let findData = result.find(item => item.id === parent.id);
                    if (!findData) {
                        result = [...result, parent];
                    }
                    parent = groups.find(item => item.id === parent.parent_id);
                }
            }

            return createTreeNodes(result, null);
        }
    };

    const createTreeNodes = (data, parent_id) => {
        if (data == null) {
            return;
        }

        let parentGroup = data.filter(element => element.parent_id === parent_id);
        let result = [];
        for (let element of parentGroup) {
            result.push({
                title: element.name,
                key: element.id,
                children: createTreeNodes(data, element.id),
            });
        }
        return result;
    };

    const handleClose = () => {
        onClose();
    };

    const handleCrateSpace = async () => {
        if (values.title === null || values.title === '') {
            setNotification({
                open: true,
                message: 'No Title',
                type: 'error',
            });
            return;
        }

        let group = currentUser.space_privacy_levels.find(
            element => element.privacy_level.toUpperCase() === 'GROUP',
        );

        if (!values.privacy_level || values.privacy_level === null || values.privacy_level === '') {
            setNotification({
                open: true,
                message: 'No privacy_level',
                type: 'error',
            });
            return;
        } else if (group && group.id === values.privacy_level) {
            if (values.groups === null || values.groups.length <= 0) {
                setNotification({
                    open: true,
                    message: 'No groups',
                    type: 'error',
                });
                return;
            }
        }

        const request = await axios.post(
            '/api/space',
            {
                ...values,
            },
            await checkTokenExpire(),
        );
        const { is_success, message, result } = request.data;
        if (is_success) {
            setNotification({ open: true, message: message, type: 'success' });
            onCreate();
            history.push({
                pathname: `/space/view`,
                search: `?space_id=${result}`,
            });
        } else {
            setNotification({ open: true, message: 'Space could not be created', type: 'error' });
            onClose();
        }
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleChange = prop => path => {
        let val = path;
        if (prop === 'description') {
            val = val.replace(/\n/g, ' ');
            if (val.length > 150) {
                val = val.slice(0, 150);
            }
        }
        setValues({ ...values, [prop]: val });
    };

    const handleChangePrivacyOption = element => {
        if (element === {}) {
            setValues({
                ...values,
                privacy_level: null,
            });
            return;
        }
        setComboValue(element);
        setValues({
            ...values,
            privacy_level: element.type,
        });
    };

    const handleChangeSelectTreeItem = groupIds => {
        let result = [];
        for (let value of groupIds) {
            let data = currentUser.assigned_groups.find(element => element.id === value);
            if (data) result.push(value);
        }
        setValues({
            ...values,
            groups: result,
        });
    };

    const customPrivacyLevelSetting = () => {
        return (
            <div className="CustomPrivacyLevel">
                <label className="Body_16pt Title">Privacy Level</label>
                <div className="ComboFrame">
                    <BaseSelectBox
                        title="Privacy level"
                        item={privacyLevelCombo}
                        onChange={handleChangePrivacyOption}
                        value={comboValue ? comboValue.type : undefined}
                        isHideAll={true}
                    />
                </div>
                <label className="Stylized_Caption1 Description">
                    {comboValue && comboValue.description}
                </label>
                {comboValue && comboValue.name && comboValue.name.toUpperCase() === 'GROUP' && (
                    <>
                        <label className="Body_16pt Title">Access Setting</label>
                        <label className="Stylized_Caption1 Description">
                            Only the One machine per customer.
                        </label>
                        <div className="TreeConatiner">
                            <TreeCheckBox
                                data={groupsTreeData}
                                onChange={handleChangeSelectTreeItem}
                                isCheckSiblingMode={true}
                            />
                        </div>
                        <label className="Stylized_Caption2 Description">
                            Anyone in this group can find and view
                        </label>
                    </>
                )}
            </div>
        );
    };

    const renderContents = (
        <>
            <div className="CreateModal">
                <div className="InputLayout">
                    <div className="CreateName Body2" style={{ color: '#7F7F7F' }}>
                        <label className="Label">Title</label>
                        <input
                            onChange={e => handleChange('title')(e.target.value)}
                            value={values.title}
                            onFocus={e => e.target.select()}
                        ></input>
                    </div>
                    <div className="CreateDescription">
                        <label className="Label Body2" style={{ color: '#7F7F7F' }}>
                            Description(Optional)
                        </label>
                        <TextareaAutosize
                            onChange={e => handleChange('description')(e.target.value)}
                            maxLength="150"
                            className="Body2"
                        ></TextareaAutosize>
                    </div>
                    <div
                        className="DescriptionLen Caption1"
                        style={{ color: '#B2B2B2', marginTop: '0.5rem', textAlign: 'right' }}
                    >
                        {values.description.length} / 150
                    </div>
                </div>
                <span className="Body2 PrivacyLevelSettingLabel" style={{ color: '#7F7F7F' }}>
                    Space Setting
                </span>
                {customPrivacyLevelSetting()}
            </div>
        </>
    );

    return (
        <>
            <BaseFrameModal
                title="New Space"
                confirmButtonText={'Create'}
                contents={renderContents}
                isOpen={isOpen}
                isClose={true}
                onClick={handleClose}
                onConfirm={handleCrateSpace}
                width="42.438rem"
                action={null}
                isDisabled={values.title ? false : true}
            />
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </>
    );
};

export default CreateModal;
