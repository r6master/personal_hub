import * as React from 'react';
import BaseFrame from '../../Common/Modal/BaseFrame';
import { Avatar, colors, Stack } from '@mui/material';
import axios from 'axios';
import { authorizeRequest } from '../../../utils/token';
import Notification from '../../Common/ETC/Notification';
import MasterBadge from '../../Common/ETC/MasterBadge';
import BaseFrameButton from '../../Common/Button/BaseFrame';
import CrossCircleButton from '../../Common/Button/CrossCircle';
import UserPlus from '../../Common/Icon/UserPlus';
import ArrowLeft from '../../Common/Button/ArrowLeft';
import * as ColorTypes from '../../Common/Style/ColorType';

const MembersModal = props => {
    const { isOpen, users, onCreate, onClose } = props;
    const [isInviteUser, setIsInviteUser] = React.useState(true);
    const [searchText, setSearchText] = React.useState('');
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });

    React.useEffect(() => {
        // returned function will be called on component unmount
        return () => {};
    }, []);

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
    };

    const handleChangeText = event => {
        setSearchText(event.target.value);
    };

    const handleTextClearClick = event => {
        setSearchText('');
    };

    const handleInviteOpenClick = () => {
        if (isInviteUser) {
            setIsInviteUser(false);
        } else {
            setIsInviteUser(true);
        }
    };

    const renderingAvatar = () => {
        if (!users) return;

        const result = [];
        for (let i = 0; i < users.length; i++) {
            let tempAvatar = null;
            if (users[i].profile_url === null) {
                tempAvatar = (
                    <Avatar
                        alt={users[i].first_name[0] + users[i].last_name[0]}
                        sx={{
                            width: '70px',
                            height: '70px',
                            bgcolor: users[0].profile_color,
                        }}
                    >
                        {users[i].first_name[0].toUpperCase()}
                        {users[i].last_name[0].toUpperCase()}
                    </Avatar>
                );
            }
            tempAvatar = (
                <Avatar
                    alt={users[i].first_name[0] + users[i].last_name[0]}
                    src={users[i].profile_url}
                    sx={{
                        width: '70px',
                        height: '70px',
                    }}
                />
            );

            if (users[i].has_control) {
                tempAvatar = (
                    <MasterBadge
                        positionVertical="bottom"
                        positionHorizontal="right"
                        component={tempAvatar}
                    />
                );
            }

            tempAvatar = (
                <div className="Avatar">
                    {tempAvatar}
                    <label>{`${users[i].first_name}`}</label>
                    <label>{`${users[i].last_name}`}</label>
                </div>
            );

            result.push(tempAvatar);
        }
        return result;
    };

    const renderInviteListContents = (
        <div className="InviteLayout">
            <div className="InviteContents">
                <div
                    className={
                        searchText.length > 0
                            ? 'InviteSearchActivateContainer'
                            : 'InviteSearchContainer'
                    }
                >
                    <input
                        placeholder="User Name or ID"
                        value={searchText}
                        onChange={handleChangeText}
                    ></input>
                    {searchText.length > 0 && (
                        <CrossCircleButton
                            size={24}
                            color={ColorTypes.SEARCH_CROSS_GRAY}
                            onClick={handleTextClearClick}
                        />
                    )}
                </div>
                <div></div>
                <div></div>
            </div>
            <div className="InviteFooter">
                <BaseFrameButton
                    onClick={handleInviteOpenClick}
                    icon={null}
                    isOutlined={false}
                    isLoading={false}
                    width="10.375rem"
                    height="2rem"
                    baseColor={searchText.length > 0 ? ColorTypes.MAINBLUE : ColorTypes.DARKGRAY}
                    fontColor={ColorTypes.WHITE}
                    title="Search"
                />
            </div>
        </div>
    );

    const renderMemberListContents = (
        <div className="MemberLayout">
            <div className="MemberContents">{renderingAvatar()}</div>
            <div className="MemberFooter">
                <BaseFrameButton
                    onClick={handleInviteOpenClick}
                    icon={<UserPlus size={15} color={ColorTypes.MAINBLUE} />}
                    isOutlined={true}
                    isLoading={false}
                    width="10.375rem"
                    height="2rem"
                    baseColor={ColorTypes.MAINBLUE}
                    title="Invite User"
                />
            </div>
        </div>
    );

    return (
        <>
            <BaseFrame
                icon={isInviteUser ? <ArrowLeft size={34} onClick={handleInviteOpenClick} /> : null}
                title={isInviteUser ? 'User Search' : 'Members'}
                contents={isInviteUser ? renderInviteListContents : renderMemberListContents}
                isOpen={isOpen}
                onClick={onClose}
                width="759px"
                height="647px"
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

export default MembersModal;
