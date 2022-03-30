import * as React from 'react';
import BaseFrameButton from '../../../../Common/Button/BaseFrame';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import { useSelector } from 'react-redux';
import InviteMember from '../Memebers/InviteMember';

const ContentUserList = props => {
    const { isOpen, onSelect, onClose, onNotificationOpen, selectedUser, modelContentId, onOpenContent } = props;
    const spaces = useSelector(state => state.spaces);
    const [userList, setUserList] = React.useState([]);
    const [isDisabled, setIsDisabled] = React.useState(false);

    React.useEffect(() => {
        if (!isOpen) {
            setUserList([]);
        }
    }, [isOpen]);

    React.useEffect(() => {
        if (spaces.space.users) {
            const users = spaces.space.users.filter(element=>element.module_name === 'zinnoVIEW_ipad' || element.module_name === 'zinnoVIEW_pc');
            if(users.length !== 0){
                setUserList(users);
                setIsDisabled(false);
                return;
            }
            
            setIsDisabled(true);
        }
    }, [spaces.space.users]);

    const handleClick = () => {
        onOpenContent();
    };

    const renderingUser = () => {
        const result = [];
        for (let i = 0; i < userList.length; i++) {
            result.push(<InviteMember onClick={onSelect} user={userList[i]} />);
        }
        return result;
    };

    return (
        <>
            <div className="InviteLayout">
                <div className="InviteContents">
                    <div className="UserListContainer">
                        {userList.length > 0 && (
                            <>
                                <div className="UserListHeader">
                                    <label className="UserName">User Name</label>
                                    <label className="Email">ID</label>
                                </div>
                                <div
                                    className={
                                        selectedUser.length > 0 ? 'UserListActive' : 'UserList'
                                    }
                                >
                                    {renderingUser()}
                                </div>
                                <div className="SelectedUser">
                                    {selectedUser.email ? `${selectedUser.email}` : null}
                                </div>
                            </>
                        )}
                    </div>
                </div>
                <div className="InviteFooter">
                    <BaseFrameButton
                        isDisabled={isDisabled}
                        onClick={handleClick}
                        icon={null}
                        isOutlined={false}
                        loadingPosition="start"
                        width="10.375rem"
                        height="2rem"
                        baseColor={ColorTypes.MAINBLUE}
                        fontColor={ColorTypes.WHITE}
                        title={'Add'}
                    />
                </div>
            </div>
        </>
    );
};

export default ContentUserList;
