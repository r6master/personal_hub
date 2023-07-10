import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { TextareaAutosize } from '@mui/material';

import { setContentData } from '../../../actions';
import { getLocalTime } from '../../../utils/getLocalTime';
import { checkTokenExpire } from '../../../utils/auth';
import { formatDiskSize } from '../../../utils/numberFormatter';

import Cross from '../../Common/Button/Cross';
import CrossBold from '../../Common/Button/CrossBold';
import CompanyLevel from '../../Common/Icon/CompanyLevel';
import UserAvatar from '../../Common/ETC/UserAvatar';
import UserAvatarGroup from '../../Common/ETC/UserAvatarGroup';
import ContentIcon from '../../Common/ETC/ContentIcon';
import UsersMore from '../../Common/Icon/UsersMore2';
import ModalFrame from './ModalFrame';
import BaseSelectBox from '../../Common/SelectBox/BaseFrameV2';
import axios from 'axios';
import PrivateLevel from '../../Common/Icon/PrivateLevel';
import GroupLevel from '../../Common/Icon/GroupLevel';
import PublicLevel from '../../Common/Icon/PublicLevel';
import StyledTooltipItem from '../../Common/ETC/StyledTooltipItem';

function ContentDetailDrawer(props) {
    const {
        isOpen,
        onClose,
        onSearchContents,
        getPrivacyLevelUUID,
        privacyLevelItem,
        fetchContentAccess,
        setNotificationStatus,
    } = props;
    const dispatch = useDispatch();

    const currentUser = useSelector(state => state.current_user);
    const content = useSelector(state => state.contents.content);
    const accessList = useSelector(state => state.users.users);
    const privacyLevelList = useSelector(state => state.privacy_level.privacy_level);
    const resourceGroup = useSelector(state => state.resource_group.data);
    const [isEditing, setIsEditing] = React.useState(false);
    const [descriptionData, setDescriptionData] = React.useState('');
    const [isAccessSettingOpen, setIsAccessSettingOpen] = React.useState(false);
    const [isEditPossible, setIsEditPossible] = React.useState(false);
    const [privacyLevel, setPrivacyLevel] = React.useState({
        id: '',
        level: '',
        description: '',
    });
    const [searchList, setSearchList] = React.useState([]);
    const [searchValue, setSearchValue] = React.useState('');
    const [selectedUserList, setSelectedUserList] = React.useState([]);
    const [isActive, setIsActive] = React.useState(false);
    const [isAccessEdit, setIsAccessEdit] = React.useState(false);
    const searchRef = React.useRef(null);
    // const [isAccessOptionOpen, setIsAccessOptionOpen] = React.useState(false);
    // const [accessAnchorEl, setAccessAnchorEl] = React.useState(null);
    const [isImgError, setIsImgError] = React.useState(false);

    const renderThumbnail = () => {
        let thumbnail = '';

        if (content.thumbnail_url) {
            thumbnail = content.thumbnail_url;
        } else {
            if (content.type === 'quick_capture' || content.type === 'image' || content.type === 'note') {
                thumbnail = content.url;
            }
        }
        if (thumbnail && isImgError === false) {
            return (
                <img src={thumbnail} alt="thumbnail_image" onError={() => setIsImgError(true)} />
            );
        } else {
            return (
                <div className="ContentDefaultThumbnail">
                    <ContentIcon type={content.type} size={40} />
                </div>
            );
        }
    };

    React.useEffect(() => {
        setDescriptionData(content.description);
        setIsEditPossible(
            currentUser.data.id === content.creator_id || currentUser.data.is_system_admin,
        );
        let tmp = privacyLevelList.find(level => level.level === content.privacy_level);
        if (content.type === 'bundle') {
            tmp = privacyLevelList.find(level => level.id === content.privacy_level);
        }
        if (tmp) {
            setPrivacyLevel({
                id: tmp.id,
                level: tmp.level.toLowerCase(),
                description: tmp.description,
            });
        }
    }, [content]);

    const initAccessSettingModal = () => {
        setIsAccessEdit(false);
        setSearchValue('');
        setSelectedUserList([]);
    };

    const handleAccessSettingOpen = () => {
        initAccessSettingModal();
        setIsAccessSettingOpen(true);
    };

    const handleAccessSettingClose = () => {
        if (
            content.privacy_level.toLowerCase() !==
            (content.type === 'bundle' ? privacyLevel.id : privacyLevel.level)
        ) {
            handleSave({
                changeType: 'privacy_level',
                successText: 'Access setting changed',
                failText: 'Access setting change Failed!',
            });
        } else if (isAccessEdit === true) {
            setNotificationStatus({ open: true, success: true, text: 'Access setting changed' });
        }
        setIsAccessSettingOpen(false);
        initAccessSettingModal();
    };

    const renderUserInfo = user => (
        <div className="AccessUserInfoBox">
            <UserAvatar user={user} size={50} isAvatarTooltip={false} />
            <div className="AccessUserInfo">
                <div className="Body1">
                    {user.first_name} {user.last_name}
                    {user.id === currentUser.data.id ? (
                        <span style={{ color: '#7F7F7F', marginLeft: '5px' }}>(You)</span>
                    ) : null}
                </div>
                <div className="Caption1" style={{ color: '#7F7F7F' }}>
                    {user.email}
                </div>
            </div>
        </div>
    );

    // const handleAccessOptionClose = () => {
    //     setIsAccessOptionOpen(false);
    //     setAccessAnchorEl(null);
    // }

    // const handleOptionClick = (e) => {
    //     setIsAccessOptionOpen(true);
    //     setAccessAnchorEl(e.currentTarget);
    // }

    // const handleAccessOptionChange = (value) => {
    //     console.log(value);
    // }

    // const renderAccessOptions = () => {
    //     let result = [];
    //     result.push({
    //         title: <div>Can view</div>,
    //         onClick: () => handleAccessOptionChange('view')
    //     },
    //         {
    //             title: <div>Can edit</div>,
    //             onClick: () => handleAccessOptionChange('edit')
    //         }
    //     );
    //     return result;
    // }

    const handleAccessSearch = async e => {
        let value = e.target.value;
        setSearchList([]);
        setSearchValue(value);
        if (value === '') return;

        let resultList = [];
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
            result.users.forEach(user => {
                if (selectedUserList.some(el => el.id === user.id)) return;
                else if (accessList.some(el => el.id === user.id)) return;
                else {
                    resultList.push(
                        <div
                            onClick={() => handleSelectUser(user)}
                            key={user.id}
                            className="SearchListItem"
                        >
                            {renderUserInfo(user)}
                        </div>,
                    );
                }
            });
        }
        setSearchList(resultList);
    };

    const handleChangePrivacyLevel = prop => {
        if (Object.keys(prop).length === 0) return;
        setPrivacyLevel({
            id: prop.type,
            level: prop.name,
            description: prop.description,
        });
    };

    const renderPrivacyLevelIcon = (level, size) => {
        let iconSize = 40;
        if (size) iconSize = size;
        switch (level) {
            case 'company':
                return <CompanyLevel size={iconSize} />;
            case 'private':
                return <PrivateLevel size={iconSize} />;
            case 'group':
                return <GroupLevel size={iconSize} />;
            case 'public':
                return <PublicLevel size={iconSize} />;
        }
    };

    const handleSelectUser = user => {
        setSelectedUserList([...selectedUserList, user]);
        setSearchValue('');
        setSearchList([]);
    };

    const grantAccess = async ({ user, flag }) => {
        const request = await axios.put(
            '/api/contents_additional_access',
            { type: content.type, content_id: content.id, user_id: user.id },
            await checkTokenExpire(),
        );
        const { is_success, message } = request.data;
        if (is_success) {
            setIsAccessEdit(true);
            fetchContentAccess(content.type, content.id);
        } else {
            console.log(message);
        }
        flag = is_success;
    };

    const handleAddUsers = () => {
        if (!selectedUserList || selectedUserList.length === 0) return;
        let flag = true;
        for (let i = 0; i < selectedUserList.length; i++) {
            grantAccess({ user: selectedUserList[i], flag });
            if (flag === false) break;
        }
        if (flag === true) {
            setSearchValue('');
            setSelectedUserList([]);
        }
    };

    const handleSelectCancel = user => {
        let list = selectedUserList.filter(el => el.id !== user.id);
        setSelectedUserList(list);
    };

    const handleSearchBoxClick = () => {
        if (!searchRef.current) return;
        setIsActive(true);
        searchRef.current.focus();
    };

    const renderAccessContents = (
        <div className="ContentAccessSetting">
            {content.type === 'bundle' ? null : (
                <div className="SettingInput" onClick={handleSearchBoxClick}>
                    <div
                        className={
                            'AccessSearchBox ' +
                            (isActive || selectedUserList.length > 0 ? 'Focus' : '')
                        }
                    >
                        {selectedUserList && selectedUserList.length > 0 && (
                            <>
                                {selectedUserList.map(user => (
                                    <div className="AccessSelectedChip" key={user.id}>
                                        <div className="Caption2">
                                            {user.first_name} {user.last_name}
                                        </div>
                                        <CrossBold
                                            size={10}
                                            onClick={() => handleSelectCancel(user)}
                                        />
                                    </div>
                                ))}
                            </>
                        )}
                        <input
                            onChange={e => handleAccessSearch(e)}
                            value={searchValue}
                            ref={searchRef}
                            className="AccessSearchInput"
                            onClick={() => setIsActive(true)}
                            onBlur={() => setIsActive(false)}
                        />
                    </div>
                    <button
                        className="AddBtn ButtonText4"
                        disabled={selectedUserList && selectedUserList.length > 0 ? false : true}
                        onClick={handleAddUsers}
                    >
                        Add
                    </button>
                </div>
            )}
            <div className="SettingContent">
                <div className="AccessSettingList">
                    <div style={{ position: 'relative', width: '100%' }}>
                        {searchList && searchList.length > 0 && (
                            <div className="SearchDropBox">
                                <div
                                    className="SearchListContainer"
                                    style={{
                                        maxHeight: `${Math.min(66 * (accessList + 2), 350)}px `,
                                    }}
                                >
                                    {searchList}
                                </div>
                            </div>
                        )}
                    </div>
                    {accessList && accessList.length > 0 && (
                        <>
                            <span className="Body1">Accessible User</span>
                            <div className="AccessUserList">
                                {/* <div className='AccessUserItem'>
                                    {renderUserInfo(currentUser.data)}
                            <div className="AccessUserStatus ButtonText4">
                                <div>Owner</div>
                            </div>
                                    <div style={{ width: '116px', padding: '8px 16px' }}>
                            {renderStatusSelect()}
                            </div>
                                </div> */}
                                {accessList &&
                                    accessList.map(user => (
                                        <div className="AccessUserItem" key={user.id}>
                                            {renderUserInfo(user)}
                                        </div>
                                    ))}
                            </div>
                        </>
                    )}
                </div>
                {privacyLevel && (
                    <div
                        className="AccessSettingList"
                        style={{ marginTop: accessList && accessList.length > 0 ? '24px' : '0px' }}
                    >
                        <span className="Body1">Privacy level</span>
                        <div className="AccessPrivacySetting">
                            <div style={{ width: '50px', height: '50px' }}>
                                {renderPrivacyLevelIcon(privacyLevel.level, 50)}
                            </div>
                            {privacyLevel.level && (
                                <div className="AccessPrivacyInfo">
                                    <BaseSelectBox
                                        title={'Privacy level'}
                                        item={privacyLevelItem}
                                        value={privacyLevelItem ? privacyLevelItem.find(el => el.type == privacyLevel.id) : null}
                                        onChange={handleChangePrivacyLevel}
                                    />
                                    {privacyLevel.description ? (
                                        <span className="Caption1 PrivacyLevelDescription">
                                            {privacyLevel.description}
                                        </span>
                                    ) : null}
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );

    const handleChangeInput = e => {
        setIsEditing(true);
        let val = e.target.value;
        if (val.length > 150) {
            val = val.slice(0, 150);
        }
        setDescriptionData(val);
    };

    const handleSave = async ({ changeType, successText, failText }) => {
        if (content.type === 'bundle') {
            const { id, sub_resource, title, privacy_level, version, thumbnail_url } = content;
            const thumbnailBase64 = await fetch(thumbnail_url);
            const thumbnailBlob = await thumbnailBase64.blob();
            const data = {
                id,
                sub_resource,
                title,
                description: descriptionData,
                privacy_level:
                    changeType === 'privacy_level'
                        ? getPrivacyLevelUUID(privacyLevel.level.toLowerCase())
                        : privacy_level,
                version,
                thumbnail: thumbnailBlob,
                is_edit_thumbnail: false,
                is_edit_sub_content: false,
            };
            const request = await axios.put('/api/bundle_resource', data, await checkTokenExpire());
            const { is_success } = request.data;
            if (is_success) {
                setNotificationStatus({ open: true, success: true, text: successText });
                dispatch(setContentData({...content, description : data.description, privacy_level : data.privacy_level}))
                onSearchContents();
            } else {
                setNotificationStatus({ open: true, success: false, text: failText });
                setDescriptionData(content.description);
            }
        } else {
            const { title, id, thumbnail_url, type } = content;
            const thumbnailBase64 = await fetch(thumbnail_url);
            const thumbnailBlob = await thumbnailBase64.blob();

            let data = {
                title,
                id,
                type,
                description: descriptionData,
                thumbnail: thumbnailBlob,
                time_updated: new Date().toUTCString(),
            };
            if (changeType === 'description') {
                data = {
                    ...data,
                    privacy_level: getPrivacyLevelUUID(content.privacy_level.toLowerCase()),
                };
            } else if (changeType === 'privacy_level') {
                data = {
                    ...data,
                    privacy_level: getPrivacyLevelUUID(privacyLevel.level.toLowerCase()),
                };
            }
            const request = await axios.put('/api/resource', data, await checkTokenExpire());

            const { is_success, result } = request.data;

            if (is_success) {
                setNotificationStatus({ open: true, success: true, text: successText });
                dispatch(setContentData({...content, description : data.description, privacy_level : data.privacy_leve, time_updated: data.time_updated}))
                onSearchContents();
            } else {
                setNotificationStatus({ open: true, success: false, text: failText });
                setDescriptionData(content.description);
            }
        }
    };

    const handleFocusEvent = e => {
        let desc = e.target.value;
        if (isEditing === true && desc !== content.description) {
            handleSave({
                changeType: 'description',
                successText: 'Description updated!',
                failText: 'Description update Failed!',
            });
        }
    };

    const renderBundleList = content => (
        <div className="BundleFileListItem">
            <ContentIcon type={content.type} size={24} />
            <StyledTooltipItem value={content.title} className="Body1 FileTitle" />
        </div>
    );

    const renderAttributes = () => {
        let parent = [];
        let child = [];
        let result = []
        for (let attribute of content.attributes) {
            if(parent.length !== 0 && parent.find(element=>element !== attribute.split('|')[0])){
                result.push(<div>{parent[0]} | {child.join(',')}</div>);
                parent = [];
                child = [];
            }
            parent.push(attribute.split('|')[0]);
            if(attribute.split('|')[1])
            child.push(attribute.split('|')[1]);
        }
        result.push(<div>{parent[0]} | {child.join(',')}</div>);

        return (
            <div>
                {result}
            </div>
        );
    };

    return (
        <>
            {content && (
                <>
                    <div className="ContentDetailHeader">
                        <div className="ContentDetailIconBox">
                            <ContentIcon type={content.type} size={24} />
                        </div>
                        <div className="ContentDetailTitle SmallTitle">{content.title}</div>
                        <Cross onClick={onClose} size={24} color="#4C4C4C" />
                    </div>
                    <div className="ContentDetailList">
                        <div className="ContentThumbnail">{renderThumbnail()}</div>
                        <div className="ContentDetailItem ContentUsers">
                            <div className="Body2" style={{ color: '#4C4C4C' }}>
                                Accessible user
                            </div>
                            <div
                                style={{
                                    display: 'flex',
                                    gap: '8px',
                                    flexDirection: 'column',
                                    width: '100%',
                                }}
                            >
                                <div className="AccessUser">
                                    {/* content creator Avatar 기능 */}
                                    {/* <UserAvatar
                                    user={{
                                        first_name: content.first_name,
                                        last_name: content.last_name,
                                        profile_url: content.profile_url,
                                    }}
                                    size={40}
                                    />
                                <span style={{ borderLeft: '1px solid #E6E6E6', height: '40px' }}></span> */}
                                    {accessList && accessList.length > 0 ? (
                                        <div
                                            style={{
                                                width: `${Math.min(
                                                    40 + 32 * (accessList.length - 1),
                                                    168,
                                                )}px`,
                                            }}
                                        >
                                            <UserAvatarGroup
                                                users={accessList}
                                                size={40}
                                                maxCnt={5}
                                            />
                                        </div>
                                    ) : null}
                                    {renderPrivacyLevelIcon(privacyLevel.level)}
                                </div>
                                {privacyLevel.description ? (
                                    <div className="Caption1 PrivacyLevelDescription">
                                        {privacyLevel.description}
                                    </div>
                                ) : null}
                            </div>
                            {/* {isEditPossible ? (
                                <div className="SettingButton" onClick={handleAccessSettingOpen}>
                                    <UsersMore size={16} />
                                    <span className="ButtonText4" style={{ color: '#000000' }}>
                                        Access Setting
                                    </span>
                                </div>
                            ) : null} */}
                        </div>
                        <hr className="Divider" />
                        <div className="FileContainer">
                            {content.type === 'bundle' &&
                                content.sub_resource.map(element => (
                                    <div key={element.id}>{renderBundleList(element)}</div>
                                ))}
                            <div
                                className={
                                    'ContentDetailItem ' +
                                    (content.type === 'bundle' ? '' : 'FileDetail')
                                }
                            >
                                <div className="Body_14pt FileDetailTitle">File details</div>
                                <div className="FileDetailContent">
                                    <div className="FileLabel">
                                        <span className="Body_14pt">Type:</span>
                                        <span className="Body_14pt">Size:</span>
                                        <span className="Body_14pt">Uploaded at:</span>
                                        <span className="Body_14pt">Download:</span>
                                    </div>
                                    <div className="FileValue">
                                        <span className="Body_14pt">{content.type}</span>
                                        <span className="Body_14pt">
                                            {content.type === 'bundle'
                                                ? 'N/A'
                                                : formatDiskSize(content.size, 1)}
                                        </span>
                                        <span className="Body_14pt">
                                            {getLocalTime(content.time_created).fullDate}
                                        </span>
                                        <span className="Body_14pt">
                                            {content.type === 'bundle'
                                                ? 'N/A'
                                                : content.download_count}
                                        </span>
                                    </div>
                                </div>
                                {content.attributes ? (
                                    <>
                                        <div className="Body_14pt FileDetailTitle">Attribute</div>
                                        <div className="Body_14pt FileAttribute">
                                            {renderAttributes()}
                                        </div>
                                    </>
                                ) : null}
                            </div>
                            <div className="ContentDetailItem ContentDescription">
                                <div className="Body_14pt" style={{ color: '#4C4C4C' }}>
                                    Description
                                </div>
                                <TextareaAutosize
                                    className="DescriptionInput InputText"
                                    maxLength={150}
                                    minRows={1}
                                    value={descriptionData ? descriptionData : ''}
                                    onChange={handleChangeInput}
                                    placeholder={isEditPossible ? 'Add description...' : ''}
                                    onBlur={handleFocusEvent}
                                    disabled={isEditPossible ? false : true}
                                />
                                {isEditPossible ? (
                                    <span className="Caption1 WordCount">{`${
                                        descriptionData ? descriptionData.length : 0
                                    } / 150`}</span>
                                ) : (
                                    ''
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}
            <ModalFrame
                isOpen={isAccessSettingOpen}
                title={'Access Setting'}
                isRightClose={true}
                isClose={false}
                contents={renderAccessContents}
                onClick={handleAccessSettingClose}
                confirmButtonText={''}
                onConfirm={null}
                action={null}
                isDisabled={null}
                width={'692px'}
                isHeightLimit={false}
            />
            {/* 추후 상세 권한 설정 구현 때 사용 */}
            {/* <OptionDropDown isMoreOptions={isAccessOptionOpen} closeMoreOptions={handleAccessOptionClose}
                childNodes={renderAccessOptions()} anchorEl={accessAnchorEl} horizontalBoxPosition="right" width="120px"
                margin="8px 0px 0px 0px"
            /> */}
        </>
    );
}

export default ContentDetailDrawer;
