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
import { fetchGroupData } from '../../../actions';

const CreateModal = props => {
    const { isOpen, onCreate, onClose } = props;
    const history = useHistory();
    const dispatch = useDispatch();
    const [values, setValues] = React.useState({
        title: '',
        description: '',
        privacy_level: null,
    });
    const privacyLevel = useSelector(state => state.privacy_level.privacy_level);
    const isCompanyUser = useSelector(state => state.current_user.data.company_id);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });
    const [privacyLevelCombo, setPrivacyLevelCombo] = React.useState([]);
    const [comboValue, setComboValue] = React.useState();

    const groupsTreeData = useSelector(state => state.groups.tree_data);

    React.useEffect(() => {
        dispatch(fetchGroupData(isCompanyUser));
    }, []);

    React.useEffect(() => {
        const initPrivacyValue = privacyLevel.find(privacy =>
            isCompanyUser ? privacy.level === 'COMPANY' : privacy.level === 'PUBLIC',
        );

        if (privacyLevel.length > 0) {
            setValues({
                ...values,
                privacy_level: initPrivacyValue.id,
            });
        }
        setValues({
            ...values,
            title: 'SPACE-' + Math.floor(100000 + Math.random() * 9000000000),
            description: '',
        });
    }, [isOpen]);

    React.useEffect(() => {
        if (privacyLevel.length > 0) {
            let result = [];
            let priavateId = privacyLevel.find(element => element.level === 'PRIVATE');
            let groupId = privacyLevel.find(element => element.level === 'GROUP');
            result.push({
                type: priavateId,
                name: 'PRIVATE',
                description: priavateId.description,
            });
            result.push({
                type: groupId,
                name: 'GROUP',
                description: groupId.description,
            });
            setPrivacyLevelCombo(result);
            setComboValue(priavateId);
        }
    }, [privacyLevel]);

    const handleClose = () => {
        onClose();
    };

    const handleSettingChange = (e, privacy_level_id) => {
        setValues({
            ...values,
            privacy_level: privacy_level_id,
        });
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

        const request = await axios.post(
            '/api/space',
            {
                ...values,
                is_public: values.password ? false : true,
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

    const renderPrivacySettings = () => {
        let privacyOptions = privacyLevel;
        if (privacyLevel) {
            if (!isCompanyUser) {
                privacyOptions = privacyLevel.filter(privacy => privacy.level !== 'COMPANY');
            }
            return (
                <div className="RadioLayout">
                    {privacyOptions.map(privacy => {
                        if (privacy.level.toLowerCase() !== 'group') {
                            const selected = values.privacy_level === privacy.id;
                            return (
                                <div
                                    className={'PrivacySettings ' + privacy.level}
                                    key={privacy.level}
                                >
                                    <div className="PrivacyBox" onClick={e => e.stopPropagation()}>
                                        <label className="PrivacyLabel Body1">
                                            {privacy.level.toLowerCase()}
                                        </label>
                                        <span className="PrivacyDescription Caption1">
                                            {privacy.description && privacy.description}
                                        </span>
                                    </div>
                                    <label htmlFor={privacy.level} className="PrivacyOption">
                                        <input
                                            type="radio"
                                            id={privacy.level}
                                            value={privacy.level}
                                            checked={selected}
                                            onChange={e => handleSettingChange(e, privacy.id)}
                                        />
                                        <span
                                            className={
                                                'PrivacyRadio ' + (!selected ? 'EmptyRadio' : '')
                                            }
                                        ></span>
                                    </label>
                                </div>
                            );
                        }
                    })}
                </div>
            );
        }
    };

    const handleChangePrivacyOption = element => {
        setComboValue(element.type);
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
                        value={comboValue}
                    />
                </div>
                <label className="Stylized_Caption1 Description">
                    {comboValue && comboValue.description}
                </label>
                {comboValue && comboValue.level === 'GROUP' && (
                    <>
                        <label className="Body_16pt Title">Access Setting</label>
                        <label className="Stylized_Caption1 Description">
                            Only the One machine per customer.
                        </label>
                        <div className="TreeConatiner">
                            <TreeCheckBox data={groupsTreeData[0]?.children} />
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
                {/* {renderPrivacySettings()} */}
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
