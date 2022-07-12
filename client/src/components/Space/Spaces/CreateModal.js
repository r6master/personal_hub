import * as React from 'react';
import * as ColorTypes from '../../Common/Style/ColorType';
import BaseFrame from '../../Common/Modal/BaseFrame';
import BasicSwitch from '../../Common/Button/BasicSwitch';
import PlusRoundIcon from '../../Common/Icon/PlusRound';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import Notification from '../../Common/ETC/Notification';
// import { Checkbox } from '@mui/material';
// import { FormControlLabel } from '@mui/material';

const CreateModal = props => {
    const { isOpen, onCreate, onClose } = props;
    const [thumbnails, setThumbnails] = React.useState([]);
    const [values, setValues] = React.useState({
        title: null,
        description: null,
        password: null,
        is_public: null,
        time_start: null,
        thumbnail_url: null,
    });
    const [isPassword, setIsPassword] = React.useState(false);
    // const [isPublic, setIsPublic] = React.useState(false);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });

    React.useEffect(() => {
        if (isOpen) {
            setIsPassword(false);
        }
    }, [isOpen]);

    React.useEffect(() => {
        fetchThumbnails();

        // returned function will be called on component unmount
        return () => {
            setValues({
                title: null,
                description: null,
                password: null,
                is_public: null,
                time_start: null,
                thumbnail_url: null,
            });
        };
    }, []);

    const initCheckedThumbnail = thumbnails => {
        if (thumbnails.length !== 0) {
            setValues({ ...values, thumbnail_url: thumbnails[0].path });
        }
        return;
    };

    const fetchThumbnails = async () => {
        const request = await axios.get(`/api/space_sample_thumbnail`, await checkTokenExpire());
        const { is_success, thumbnails } = request.data;
        setThumbnails(thumbnails);

        initCheckedThumbnail(thumbnails);

        return is_success;
    };

    // const handleCheckBox = () => {
    //     setIsPublic(!isPublic);
    // };

    const handleCrateSpace = async () => {
        if (values.title === null || values.title === '') {
            setNotification({
                open: true,
                message: 'No Title',
                type: 'error',
            });
            return;
        }

        if (values.thumbnail_url === '' || values.thumbnail_url === null) {
            setNotification({
                open: true,
                message: 'No Thumbnail',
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
            initCheckedThumbnail(thumbnails);
            onCreate();
        } else {
            setNotification({ open: true, message: 'Space could not be created', type: 'error' });
            onClose();
        }
        setIsPassword(false);
    };

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleChange = prop => path => {
        setValues({ ...values, [prop]: path });
    };

    const handleChangeVisiblePassword = () => {
        if (isPassword) {
            setIsPassword(false);
            setValues({ ...values, password: null });
        } else {
            setIsPassword(true);
        }
    };

    const renderContents = (
        <>
            <div className="CreateModal">
                <div className="CreateLeftLayout">
                    <div className="CreateName MediumLabel">
                        <label>Space Name</label>
                        <input onChange={e => handleChange('title')(e.target.value)}></input>
                    </div>
                    {/* <div className="CreatePublicSpace">
                        <FormControlLabel
                            label="Use as a public space"
                        
                            control={
                                <Checkbox
                                    sx={{ color: '#1876D2', padding: 'unset' }}
                                    onChange={handleCheckBox}
                                    checked={isPublic}
                                    size="small"
                                />
                            }
                        />
                    </div> */}
                    <div className="CreateDescription">
                        <label className="MediumLabel">Space Description</label>
                        <textarea
                            onChange={e => handleChange('description')(e.target.value)}
                        ></textarea>
                    </div>
                </div>
                <div className="CreateRightLayout">
                    <div className="CreateThumbnail">
                        <label className="MediumLabel">Thumbnail</label>
                        <div>
                            {thumbnails.length > 0 &&
                                thumbnails.map((element, index) => (
                                    <React.Fragment key={element.id}>
                                        <input
                                            type="radio"
                                            name="thumbnail"
                                            id={element.id}
                                            value={element.path}
                                            defaultChecked={index === 0 ? true : false}
                                            onChange={e =>
                                                handleChange('thumbnail_url')(e.target.value)
                                            }
                                        />
                                        <label htmlFor={element.id}>
                                            <img alt="space-thumbnail" src={element.url} />
                                        </label>
                                    </React.Fragment>
                                ))}
                        </div>
                    </div>
                    <div className="PasswordContainer">
                        {isPassword && (
                            <>
                                <div className="PasswordLabel">
                                    <label>Password</label>
                                </div>
                                <div className="CreatePassword">
                                    <input
                                        type="password"
                                        onChange={e => handleChange('password')(e.target.value)}
                                    ></input>
                                </div>
                            </>
                        )}
                        <div className="PasswordLayout">
                            <div className="PasswordLabel">
                                <label className="MediumLabel">비밀번호 생성</label>
                            </div>

                            <div className="PasswordSwitch">
                                <BasicSwitch onChange={handleChangeVisiblePassword} />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="CreateButtonLayout">
                <button onClick={handleCrateSpace}>Create</button>
            </div>
        </>
    );

    return (
        <>
            <BaseFrame
                icon={<PlusRoundIcon color={ColorTypes.MAINBLUE} size={34} />}
                title="Create Space"
                contents={renderContents}
                isOpen={isOpen}
                isClose={true}
                onClick={onClose}
                width="43.125rem"
                height="33.875rem"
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
