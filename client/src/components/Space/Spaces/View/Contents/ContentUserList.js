import * as React from 'react';
import BaseFrameButton from '../../../../Common/Button/BaseFrame';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import { useSelector } from 'react-redux';
import axios from 'axios';
import InviteMember from '../Memebers/InviteMember';
import { authorizeRequest } from '../../../../../utils/token';

const ContentUserList = props => {
    const { isOpen, onSelect, onClose, onNotificationOpen, selectedUser, modelContentId } = props;
    const spaces = useSelector(state => state.spaces);
    const [userList, setUserList] = React.useState([]);
    // const [searchText, setSearchText] = React.useState('');

    React.useEffect(() => {
        if (!isOpen) {
            setUserList([]);
            // setSearchText('');
        }
    }, [isOpen]);

    React.useEffect(() => {
        if (spaces.space.users) {
            setUserList(spaces.space.users);
        }
    }, []);

    const handleClick = async () => {
        const request = await axios.post(
            `/api/space_content_open`,
            {
                space_id: spaces.space.id,
                resource_id: modelContentId,
            },
            authorizeRequest(),
        );
        const { is_success, result } = request.data;

        if (is_success) {
            onNotificationOpen('open content', 'success');
            onClose();
        } else {
            onNotificationOpen('error open content', 'error');
        }
        return is_success;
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
