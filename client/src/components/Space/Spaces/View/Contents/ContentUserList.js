import * as React from 'react';
import { useSelector } from 'react-redux';
import ArrowLeft from '../../../../Common/Button/ArrowLeft';
import { Avatar } from '@mui/material';
import MasterBadge from '../../../../Common/ETC/MasterBadge';

const ContentUserList = props => {
    const { isOpen, onSelect, onClickBack, selectedUser, onOpenContent } = props;
    const spaces = useSelector(state => state.spaces);
    const [usersAbleToRequest, setUsersAbleToRequest] = React.useState([]);
    const [usersUnableToRequest, setUsersUnableToRequest] = React.useState([]);
    const [isDisabled, setIsDisabled] = React.useState(true);

    React.useEffect(() => {
        if (selectedUser.user_id) {
            setIsDisabled(false);
        }
    }, [selectedUser.user_id]);

    React.useEffect(() => {
        if (!isOpen) {
            setIsDisabled(true);
            setUsersAbleToRequest([]);
            onSelect({});
        }
    }, [isOpen]);

    React.useEffect(() => {
        if (spaces.space.users) {
            const usersAble = spaces.space.users.filter(
                element =>
                    element.module_name === 'zinnoVIEW_ipad' ||
                    element.module_name === 'zinnoVIEW_pc',
            );
            const usersUnable = spaces.space.users.filter(
                element =>
                    element.module_name !== 'zinnoVIEW_ipad' &&
                    element.module_name !== 'zinnoVIEW_pc',
            );

            if (spaces.space.users.length !== 0) {
                setUsersAbleToRequest(usersAble);
                setUsersUnableToRequest(usersUnable);
            }
        }
    }, [spaces.space.users]);

    const handleClick = () => {
        onOpenContent();
    };

    const renderingAvatar = users => {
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
                            bgcolor: users[i].profile_color,
                        }}
                    >
                        {users[i].first_name[0].toUpperCase()}
                        {users[i].last_name[0].toUpperCase()}
                    </Avatar>
                );
            } else {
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
            }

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
                <div
                    key={users[i].user_id}
                    className={
                        Object.entries(selectedUser).length > 0 &&
                        selectedUser.user_id === users[i].user_id
                            ? `Avatar Active`
                            : 'Avatar'
                    }
                    onClick={() => onSelect(users[i])}
                >
                    {tempAvatar}
                    <label>{`${users[i].first_name}`}</label>
                    <label>{`${users[i].last_name}`}</label>
                </div>
            );

            result.push(tempAvatar);
        }
        return result;
    };

    const renderTitle = (
        <div className="ContentRequestTitle">
            <div className="TitleTop">
                <div className="BackButton">
                    <ArrowLeft size={34} onClick={onClickBack} />
                </div>
                <span className="Title1">Contents</span>
            </div>
            <span className="DropdownButtonText">Select participant to request</span>
            <span className="Caption2">
                If the participant accepts the request, the master control will also be passed.
            </span>
        </div>
    );

    return (
        <>
            <div className="InviteLayout">
                <div className="ContentRequestHeader">
                    <label>{renderTitle}</label>
                </div>

                <div className="InviteContents">
                    <div className="UserListContainer">
                        {usersAbleToRequest.length > 0 && (
                            <div className="AbleToRequest ContentsBox">
                                <span className="AbleToRequestText ">요청 가능한 참여자</span>
                                <div className="ContentRequestUserList">
                                    {renderingAvatar(usersAbleToRequest)}
                                </div>
                            </div>
                        )}
                        {usersUnableToRequest.length > 0 && (
                            <div className="UnableToRequest ContentsBox">
                                <span className="AbleToRequestText ">요청 불가능한 참여자</span>
                                <div className="ContentRequestUserList">
                                    {renderingAvatar(usersUnableToRequest)}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
                <div className="InviteFooter">
                    <div
                        className={
                            isDisabled
                                ? 'OpenRequestButton Caption1 Disabled'
                                : 'OpenRequestButton Caption1'
                        }
                        onClick={handleClick}
                    >
                        Open Request
                    </div>
                </div>
            </div>
        </>
    );
};

export default ContentUserList;
