import * as React from 'react';
import BaseFrameModal from './SpacesModalFrame';
import axios from 'axios';
import { checkTokenExpire } from '../../../../utils/auth';
import Notification from '../../../Common/ETC/Notification';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPrivacyLevelData, resetPrivacyLevel } from '../../../../actions';

const CreateModal = props => {
    const { isOpen, onCreate, onClose } = props;
    const dispatch = useDispatch();
    const [values, setValues] = React.useState({
        title: 'default title',
        description: null,
        privacy_level: null,
    });
    const privacyLevel = useSelector(state => state.privacy_level.privacy_level);
    const isCompanyUser = useSelector(state => state.current_user.data.company_id);

    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });

    React.useEffect(() => {
        if (isOpen) {
            dispatch(fetchPrivacyLevelData());
        }
        return () => {
            setValues({
                title: 'default title',
                description: null,
                privacy_level: null,
            });
        };
    }, [isOpen]);

    React.useEffect(() => {
        // returned function will be called on component unmount
        return () => {
            setValues({
                title: 'default title',
                description: null,
                privacy_level: null,
            });
            dispatch(resetPrivacyLevel());
        };
    }, [isOpen]);

    React.useEffect(() => {
        if (privacyLevel.length > 0) {
            const initPrivacyValue = privacyLevel.find(privacy =>
                isCompanyUser ? privacy.level === 'COMPANY' : privacy.level === 'PUBLIC',
            );

            setValues({
                ...values,
                privacy_level: initPrivacyValue.id,
            });
        }
    }, [privacyLevel]);

    const handleClose = () => {
        onClose();
        setValues({
            title: null,
            description: null,
            privacy_level: null,
        });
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

        if (values.time_start === '') {
            setNotification({
                open: true,
                message: 'There is no start time',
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
        const { is_success, message } = request.data;
        if (is_success) {
            setNotification({ open: true, message: message, type: 'success' });
            onCreate();
        } else {
            setNotification({ open: true, message: 'Space could not be created', type: 'error' });
            onClose();
        }
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleChange = prop => path => {
        setValues({ ...values, [prop]: path });
    };

    const renderPrivacySettings = () => {
        let privacyOptions = privacyLevel;
        if (privacyLevel) {
            if (!isCompanyUser) {
                privacyOptions = privacyLevel.filter(privacy => privacy.level !== 'COMPANY');
            }
            return (
                <div className="RadioLayout">
                    <span className="Body2 PrivacyLevelSetingLabel">Space Settings</span>
                    {privacyOptions
                        .map(privacy => {
                            if (privacy.level.toLowerCase() !== 'group') {
                                return (
                                    <div className="PrivacySettings" key={privacy.level}>
                                        <div
                                            className="PriavcyBox"
                                            onClick={e => e.stopPropagation()}
                                        >
                                            <div className="PrivacyInfo">
                                                <label className="PrivacyLabel Body1">
                                                    {privacy.level.toLowerCase()}
                                                </label>
                                                <span className="PrivacyDescription Caption1">
                                                    {privacy.description && privacy.description}
                                                </span>
                                            </div>
                                            <label
                                                htmlFor={privacy.level}
                                                className="PrivacyOption"
                                            >
                                                <input
                                                    type="radio"
                                                    id={privacy.level}
                                                    className="PrivacyRadio"
                                                    value={privacy.level}
                                                    checked={values.privacy_level === privacy.id}
                                                    onClick={e =>
                                                        handleSettingChange(e, privacy.id)
                                                    }
                                                />
                                                <span className="CustomRadio"></span>
                                            </label>
                                        </div>
                                    </div>
                                );
                            }
                        })
                        .reverse()}
                </div>
            );
        }
    };

    const renderContents = (
        <>
            <div className="CreateModal">
                <div className="InputLayout">
                    <div className="CreateName Body2">
                        <label className="Label">Name</label>
                        <input
                            onChange={e => handleChange('title')(e.target.value)}
                            defaultValue={values.title}
                            onFocus={e => e.target.select()}
                        ></input>
                    </div>
                    <div className="CreateDescription">
                        <label className="Label Body2">Description(Optional)</label>
                        <textarea
                            onChange={e => handleChange('description')(e.target.value)}
                        ></textarea>
                    </div>
                </div>
                {renderPrivacySettings()}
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
                width="43.125rem"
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
