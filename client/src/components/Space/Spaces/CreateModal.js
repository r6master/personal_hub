import * as React from 'react';
import * as ColorTypes from '../../Common/Style/ColorType';
import BaseFrame from '../../Common/Modal/BaseFrameV2';
import BasicSwitch from '../../Common/Button/BasicSwitch';
import PlusRoundIcon from '../../Common/Icon/PlusRound';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import Notification from '../../Common/ETC/Notification';
import { useDispatch, useSelector } from 'react-redux';
import { fetchPrivacyLevelData } from '../../../actions';
// import { Checkbox } from '@mui/material';
// import { FormControlLabel } from '@mui/material';

const CreateModal = props => {
    const { isOpen, onCreate, onClose } = props;
    const dispatch = useDispatch();
    const [spaceSetting, setSpaceSetting] = React.useState('COMPANY');
    const [values, setValues] = React.useState({
        title: null,
        description: null,
        privacy_level: null,
    });
    const [privacyLevel, setPrivacyLevel] = React.useState();
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });

    React.useEffect(() => {
        if (isOpen) {
            fetchPrivacyLevel();
        }
    }, [isOpen]);

    React.useEffect(() => {
        console.log(values.privacy_level);
    }, [values]);

    React.useEffect(() => {
        // returned function will be called on component unmount
        return () => {
            setValues({
                title: null,
                description: null,
                privacy_level: null,
            });
            setSpaceSetting('COMPANY');
        };
    }, []);

    const handleClose = () => {
        onClose();
        setValues({
            title: null,
            description: null,
            privacy_level: null,
        });
        setSpaceSetting('COMPANY');
    };

    const fetchPrivacyLevel = async () => {
        const privacyData = await dispatch(fetchPrivacyLevelData());
        if (privacyData) {
            setPrivacyLevel(privacyData);
            setValues({
                ...values,
                privacy_level: privacyData[3].id,
            });
        }
    };

    const handleSettingChange = (e, privacy_level_id) => {
        setSpaceSetting(e.target.value);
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

        console.log(values.privacy_level);
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleChange = prop => path => {
        setValues({ ...values, [prop]: path });
    };

    const renderContents = (
        <>
            <div className="CreateModal">
                <div className="CreateLayout">
                    <div className="CreateName MediumLabel">
                        <label>Name</label>
                        <input onChange={e => handleChange('title')(e.target.value)}></input>
                    </div>
                    <div className="CreateDescription">
                        <label className="MediumLabel">Description(Optional)</label>
                        <textarea
                            onChange={e => handleChange('description')(e.target.value)}
                        ></textarea>
                    </div>
                </div>
            </div>
        </>
    );

    const renderAction = () => {
        if (privacyLevel) {
            return (
                <div className="CreateModalAction">
                    <span className="Body2 ActionLabel">Space Settings</span>
                    {privacyLevel
                        .map(privacy => {
                            return (
                                privacy.description && (
                                    <div className="PrivacySettings">
                                        <div
                                            className="PriavcyBox"
                                            onClick={e => e.stopPropagation()}
                                        >
                                            <div className="PrivacyInfo">
                                                <label className="PrivacyLabel Body1">
                                                    {privacy.level.toLowerCase()}
                                                </label>
                                                <span className="PrivacyDescription Caption1">
                                                    {privacy.description}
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
                                                    checked={spaceSetting === privacy.level}
                                                    onClick={e =>
                                                        handleSettingChange(e, privacy.id)
                                                    }
                                                />
                                                <span className="CustomRadio"></span>
                                            </label>
                                        </div>
                                    </div>
                                )
                            );
                        })
                        .reverse()}
                </div>
            );
        }
    };

    return (
        <>
            <BaseFrame
                title="New Space"
                confirmButtonText={'Create'}
                contents={renderContents}
                isOpen={isOpen}
                isClose={true}
                onClick={handleClose}
                onConfirm={handleCrateSpace}
                width="43.125rem"
                height="33.875rem"
                action={renderAction()}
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
