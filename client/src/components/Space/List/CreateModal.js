import * as React from 'react';
import { useHistory } from 'react-router-dom';
import BaseFrameModal from './SpacesModalFrame';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import { makePrivacyLevelItems } from '../../../utils/filter';
import Notification from '../../Common/ETC/Notification';
import { useSelector } from 'react-redux';
import { TextareaAutosize } from '@mui/material';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import TreeCheckBox from '../../Common/ETC/TreeCheckBox';
import { createTreeNodes } from '../../../utils/createTreeNodes';
import useDisplay from '../../../utils/CustomHooks/useDisplay';

const CreateModal = props => {
    const { isOpen, onCreate, onClose } = props;
    const {display} = useDisplay();
    const history = useHistory();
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
    const [privacyLevels, setPrivacyLevels] = React.useState([]);
    const [defaultPrivacyLevel, setDefaultPrivacyLevel] = React.useState();
    const [checkedGroupID, setCheckedGroupID] = React.useState([]);
    const [groupsTreeData, setGroupsTreeData] = React.useState([]);

    React.useEffect(() => {
        const privacyLevelItems = makePrivacyLevelItems(currentUser?.space_privacy_levels);
        if(!privacyLevelItems?.levels || !privacyLevelItems?.defaultLevel)return
        const { levels, defaultLevel } = privacyLevelItems
        
        //privacy_level 콤보 설정
        setPrivacyLevels(levels);

        //디폴트 privacy_level 설정
        setDefaultPrivacyLevel(defaultLevel);

        setValues({
            ...values,
            title: `${currentUser.first_name} ${currentUser.last_name}'s space ${(new Date()).toLocaleString()}`,
            privacy_level: defaultLevel.type,
            description: '',
        });

        //그룹 트리 
        if (currentUser && currentUser.assigned_groups.length > 0) {
            let result = createTreeNodes(currentUser.assigned_groups, null);
            setGroupsTreeData(result);
        }
    }, [isOpen]);
    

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
        setDefaultPrivacyLevel(element);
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
        setCheckedGroupID(result)
    };

    const customPrivacyLevelSetting = () => {
        return (
            <div className="CustomPrivacyLevel">
                <label className="Body_16pt Title">Privacy Level</label>
                <div className="ComboFrame">
                    <BaseSelectBox
                        title="Privacy level"
                        item={privacyLevels}
                        onChange={handleChangePrivacyOption}
                        value={defaultPrivacyLevel}
                        isHideAll={true}
                    />
                </div>
                <label className="Stylized_Caption1 Description">
                    {defaultPrivacyLevel && defaultPrivacyLevel.description}
                </label>
                {defaultPrivacyLevel && defaultPrivacyLevel.name && defaultPrivacyLevel.name.toUpperCase() === 'GROUP' && (
                    <>
                        <label className="Body_16pt Title">Access Setting</label>
                        <div className="TreeConatiner">
                            <TreeCheckBox
                                data={groupsTreeData}
                                onChange={handleChangeSelectTreeItem}
                                isCheckSiblingMode={true}
                                checkedGroup={checkedGroupID}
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
                width={display === 'mobile' ? '100%' : '42.438rem'}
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
