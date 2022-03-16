import * as React from 'react';
import BaseFrameButton from '../../../../Common/Button/BaseFrame';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import { useSelector } from 'react-redux';
import InviteMember from '../Memebers/InviteMember';

const ContentUserList = props => {
    const { isOpen, onSelect, onClose, onOpenNotification, selectedUser } = props;
    const spaces = useSelector(state => state.spaces);
    const [searchText, setSearchText] = React.useState('');
    const [userList, setUserList] = React.useState([]);
    // const [selectedUser, setSelectedUser] = React.useState({});

    const [isSaving, setIsSaving] = React.useState(false);

    React.useEffect(() => {
        if (!isOpen) {
            setUserList([]);
            // setSelectedUser({});
            setSearchText('');
        }
    }, [isOpen]);

    React.useEffect(() => {
        if (spaces.space.users) {
            setUserList(spaces.space.users);
        }
    }, []);

    const handleClick = async () => {};

    // const handleTextKeyPress = e => {
    //     if (searchText === '' || searchText === null) return;

    //     if (e.key === 'Enter') {
    //         // fetchUserList(companyID, searchText);
    //         // setSearchText('');
    //     }
    // };

    // const handleInviteUserClick = user => {
    //     setSelectedUser(user);
    // };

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
                        onClick={handleClick}
                        icon={null}
                        isOutlined={false}
                        isLoading={isSaving}
                        loadingPosition="start"
                        width="10.375rem"
                        height="2rem"
                        baseColor={ColorTypes.MAINBLUE}
                        fontColor={ColorTypes.WHITE}
                        title={'Select'}
                    />
                </div>
            </div>
        </>
    );
};

export default ContentUserList;
