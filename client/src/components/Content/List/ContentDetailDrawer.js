import React, { useState, } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { AvatarGroup, TextareaAutosize, Menu, MenuItem } from '@mui/material';

import { getLocalTime } from '../../../utils/getLocalTime';
import { getBase64Async } from '../../../utils/getBase64Async';
import { checkTokenExpire } from '../../../utils/auth';
import numberFormatter from '../../../utils/numberFormatter';

import Cross from '../../Common/Button/Cross';
import UserAvatar from '../../Common/ETC/UserAvatar';
import UserAvatarGroup from '../../Common/ETC/UserAvatarGroup';
import ContentIcon from '../../Common/ETC/ContentIcon';
import UsersMore from '../../Common/Icon/UsersMore2';
import ModalFrame from './ModalFrame';

import InfoNotification from '../../Common/ETC/InfoNotification';

import axios from 'axios';

function ContentDetailDrawer(props) {
    const { isOpen, onClose, onItemClick, getPrivacyLevelUUID } = props;
    const dispatch = useDispatch();

    const currentUser = useSelector(state => state.current_user);
    const content = useSelector(state => state.contents.content)
    const accessList = useSelector(state => state.users.users);
    const privacyLevelList = useSelector(state => state.privacy_level.privacy_level);
    const resourceGroup = useSelector(state => state.resource_group.data);
    const [isEditing, setIsEditing] = React.useState(false);
    const [notification, setNotification] = React.useState({
        open: false,
        success: undefined,
        text: ''
    })
    const [values, setValues] = React.useState({
        description: '',
    });
    const [isAccessSetting, setIsAccessSetting] = React.useState(false);
    const [isEditPossible, setIsEditPossible] = React.useState(false);
    const [privacyLevel, setPrivacyLevel] = React.useState({});
    const [searchList, setSearchList] = React.useState([]);
    const [selectedUserList, setSelectedUserList] = React.useState([]);
    const [searchAnchorEl, setSearchAnchorEl] = useState(null);

    React.useEffect(() => {
        setValues({ ...values, description: content.description })
        setIsEditPossible(currentUser.data.id === content.creator_id || currentUser.data.is_system_admin)
        let tmp = privacyLevelList.find(level => level.level === content.privacy_level)
        setPrivacyLevel(tmp)
    }, [content])

    const handleAccessSettingOpen = () => {
        setIsAccessSetting(true);
    }

    const handleAccessSettingClose = () => {
        setIsAccessSetting(false);
    }

    const renderUserInfo = (user) => (

        <div className="AccessUserInfoBox">
            <UserAvatar user={user} size={50} isAvatarTooltip={false} />
            <div className='AccessUserInfo'>
                <div className="Body1">
                    {user.first_name} {user.last_name} <span style={{ color: '#7F7F7F' }}>(You)</span>
                </div>
                <div className="Caption1" style={{ color: '#7F7F7F' }}>
                    {user.email}
                </div>
            </div>
        </div>

    )

    const handleAccessSearch = async (e) => {
        let value = e.target.value;
        setSearchList([]);
        if (value === '') return;
        const { headers } = await checkTokenExpire();

        let request = await axios.get(`/api/content_assginable_users`, {
            params: {
                privacy_level: content.privacy_level,
                group_id: resourceGroup,
                keyword: value,
                limit: 5,
            },
            headers,
        });

        const { is_success, result } = request.data;

        if (is_success) {
            setSearchList(result.users);
        }
    }

    const handleChangePrivacyLevel = prop => {
        setPrivacyLevel(prop);
    };

    const handleSearchPress = (e) => {
        setSearchAnchorEl(e.currentTarget);
    }

    const handleSearchListClose = () => {
        setSearchAnchorEl(null);
    }

    const handleSelectUser = (user) => {
        setSelectedUserList([...selectedUserList, user])
    }

    const renderSearchList = (list) => (
        <>
            {(list && list.length > 0) ?
                <Menu open={Boolean(searchAnchorEl)} anchorEl={searchAnchorEl} onClose={handleSearchListClose}>
                    {list.map(user => (
                        <MenuItem key={user.id} onClick={() => handleSelectUser(user)}>{renderUserInfo(user)}</MenuItem>
                    ))}
                </Menu>
                : null}
        </>
    )

    const renderAccessContents = (
        <div className="ContentAccessSetting">
            <div className="SettingHeader">
                <input onChange={(e) => handleAccessSearch(e)} onKeyDown={(e) => handleSearchPress(e)} />
                <button className="AddBtn ButtonText4">Add</button>
            </div>

            <div className="SettingContent">
                <div className="AccessSettingList">
                    <span className="Body1">Accessible User</span>
                    <div className='AccessUserItem'>
                        {renderUserInfo(currentUser.data)}
                        <div className="AccessUserStatus ButtonText4">
                            <div>Owner</div>
                        </div>

                    </div>
                    {accessList && accessList.map((user) => (
                        <div className='AccessUserItem'>
                            {renderUserInfo(user)}
                            <div>
                                <div className="AccessUserStatus ButtonText4">
                                    Can view (tmp)
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                {privacyLevel &&
                    <div className="AccessSettingList">
                        <span className="Body1">Privacy level</span>
                        <div style={{ textTransform: 'capitalize' }}>{privacyLevel.level && privacyLevel.level.toLowerCase()}</div>
                    </div>
                }
            </div>
            {searchList && renderSearchList(searchList)}
        </div>
    )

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
            thumbnail: thumbnailBlob,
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
                                {accessList &&
                                    <UserAvatarGroup users={accessList} size={40} maxCnt={5} />
                                }
                            </div>
                            {isEditPossible ?
                                <div className="SettingButton" onClick={handleAccessSettingOpen}>
                                    <UsersMore size={16} />
                                    <span className="ButtonText4" style={{ color: '#000000' }}>Access Setting</span>
                                </div>
                                : null}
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
                                placeholder={isEditPossible ? "Add description..." : ''} onBlur={handleFocusEvent}
                                disabled={isEditPossible ? false : true}
                            />
                            {isEditPossible ?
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
            <ModalFrame
                isOpen={isAccessSetting} title={"Access Setting"} isRightClose={true} isClose={false} contents={renderAccessContents}
                onClick={handleAccessSettingClose} confirmButtonText={''} onConfirm={null} action={null}
                isDisabled={null} width={'692px'}
            />
        </>
    );
}

export default ContentDetailDrawer;
