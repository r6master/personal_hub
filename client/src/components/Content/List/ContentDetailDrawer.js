import React, { useState, } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { TextareaAutosize } from '@mui/material';

import { getLocalTime } from '../../../utils/getLocalTime';
import { getBase64Async } from '../../../utils/getBase64Async';
import { checkTokenExpire } from '../../../utils/auth';
import numberFormatter from '../../../utils/numberFormatter';

import Cross from '../../Common/Button/Cross';
import UserAvatar from '../../Common/ETC/UserAvatar';
import UserAvatarGroup from '../../Common/ETC/UserAvatarGroup';
import ContentIcon from '../../Common/ETC/ContentIcon';
import UsersMore from '../../Common/Icon/UsersMore2';

import InfoNotification from '../../Common/ETC/InfoNotification';

import axios from 'axios';

function ContentDetailDrawer(props) {
    const { isOpen, onClose, onItemClick, getPrivacyLevelUUID } = props;
    const dispatch = useDispatch();

    const currentUser = useSelector(state => state.current_user);
    const content = useSelector(state => state.contents.content)
    const accesList = useSelector(state => state.users.users);
    const [isEditing, setIsEditing] = React.useState(false);
    const [notification, setNotification] = React.useState({
        open: false,
        success: undefined,
        text: ''
    })
    const [values, setValues] = React.useState({
        description: '',
    });

    React.useEffect(() => {
        setValues({ ...values, description: content.description })
    }, [content])

    const handleAccessSettingOpen = () => {
        console.log('open')
    }

    const handleChangeInput = (e) => {
        setIsEditing(true);
        let val = e.target.value;
        if (val.length > 150) {
            val = val.slice(0, 150)
        }
        setValues({ ...values, description: val })
    }

    const handleSave = async () => {
        const { description } = values;
        const { title, id, thumbnail_url, type, privacy_level } = content;
        const thumbnailBase64 = await fetch(thumbnail_url);
        const thumbnailBlob = await thumbnailBase64.blob();

        const data = {
            title,
            description,
            privacy_level: getPrivacyLevelUUID(privacy_level.toLowerCase()),
            id,
            type,
            thumbnail: await getBase64Async(thumbnailBlob),
            time_updated: new Date().toUTCString(),
        };
        const request = await axios.put('/api/resource', data, await checkTokenExpire());
        const { is_success, result } = request.data;

        if (is_success) {
            onItemClick(result)
            setNotification({ open: true, success: true, text: 'Description updated!' });

        } else {
            setNotification({ open: true, success: false, text: 'Description update Failed!' });
            setValues({ ...values, description: content.description })
        }
    }

    const handleNotificationOpen = (value) => {
        setNotification({ ...notification, open: value });
    }

    const handleFocusEvent = (e) => {
        let desc = e.target.value;
        if (isEditing === true && desc !== content.description) {
            handleSave()
        }
    }

    return (
        <>
            {content && (
                <div className={"ContentDetail " + (isOpen ? "DetailShow" : "DetailHide")}>
                    <div className="ContentDetailHeader">
                        <div className="ContentDetailIconBox">
                            <ContentIcon type={content.type} size={24} />
                        </div>
                        <div className="ContentDetailTitle SmallTitle">{content.title}</div>
                        <Cross onClick={onClose} size={24} color="#4C4C4C" />
                    </div>
                    <div className="ContentDetailList">
                        <div className="ContentThumbnail">
                            {(content.thumbnail_url || (content.type === 'image' && content.url)) ?
                                <img src={content.type === 'image' ? content.url : content.thumbnail_url} alt="thumbnail_image" cross-origin="use-credentials" />
                                :
                                <div className="ContentDefaultThumbnail">
                                    <ContentIcon type={content.type} size={40} />
                                </div>
                            }
                        </div>
                        <div className="ContentDetailItem ContentUsers">
                            <div className="Body2">Accessible user</div>
                            <div className="AccessUser">
                                <UserAvatar
                                    user={{
                                        first_name: content.first_name,
                                        last_name: content.last_name,
                                        profile_url: content.profile_url,
                                    }}
                                    size={40}
                                />
                                <span style={{ borderLeft: '1px solid #E6E6E6', height: '40px' }}></span>
                                {accesList &&
                                    <UserAvatarGroup users={accesList} size={40} maxCnt={5} />
                                }
                            </div>
                            <div className="SettingButton" onClick={handleAccessSettingOpen}>
                                <UsersMore size={16} />
                                <span className="ButtonText4" style={{ color: '#000000' }}>Access Setting</span>
                            </div>
                        </div>
                        <hr className="Divider" />
                        <div className="ContentDetailItem FileDetail">
                            <div className="Body2" style={{ color: '#4C4C4C' }}>
                                File details
                            </div>
                            <div className="FileDetailContent Body2">
                                <div className="FileLabel">
                                    <span>Type:</span>
                                    <span>Size:</span>
                                    <span>Uploaded at:</span>
                                    <span>Download:</span>
                                </div>
                                <div className="FileValue">
                                    <span>{content.type}</span>
                                    <span>{numberFormatter(content.size)}</span>
                                    <span>{getLocalTime(content.time_created).fullDate}</span>
                                    <span>{content.download_count}</span>
                                </div>
                            </div>
                        </div>
                        <div className="ContentDetailItem ContentDescription">
                            <div className="Body2">Description</div>
                            <TextareaAutosize className="DescriptionInput InputText" maxLength={150} minRows={1} value={values.description} onChange={handleChangeInput}
                                placeholder={currentUser.data.id === content.creator_id ? "Add description..." : ''} onBlur={handleFocusEvent}
                                disabled={currentUser.data.id === content.creator_id ? false : true}
                            />
                            {currentUser.data.id === content.creator_id ?
                                <span className="Caption1 WordCount">{`${values.description ? values.description.length : 0} / 150`}</span>
                                : ''}
                        </div>

                    </div>
                </div>)
            }
            <InfoNotification text={notification.text}
                isOpen={notification.open}
                isSuccess={notification.success}
                onOpen={handleNotificationOpen} />
        </>
    );
}

export default ContentDetailDrawer;
