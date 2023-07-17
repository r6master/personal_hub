import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import BaseModalFrame from '../../Common/Modal/BaseFrameV2';
import CrossBold from '../../Common/Button/CrossBold';
import SearchIcon from '../../Common/Icon/Search';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import { resetUsers, setUsers } from '../../../actions';
import '../Style/User.css';
import axios from 'axios';
import { checkTokenExpire } from '../../../utils/auth';
import UserAvatar from '../../Common/ETC/UserAvatar';

function InviteUserModal(props) {
    const { companyId, companyName, isOpen, onClose, setNotificationStatus } = props;
    const dispatch = useDispatch();
    const [inviteList, setInviteList] = React.useState([]);
    const [isActivateSearch, setIsActivateSearch] = React.useState(false);
    const [isMultiUserMode, setIsMultiUserMode] = React.useState(false);
    const [ErrorMessage, setErrorMessage] = React.useState('');
    const [keyword, setKeyword] = React.useState('');

    React.useEffect(() => {
        setIsMultiUserMode(false);
        resetData();
        setKeyword('');
    }, [isOpen]);

    const resetData = () => {
        setErrorMessage(``);
        setInviteList([]);
    };

    const handleCancelInvite = email => {
        setInviteList(prevList => {
            return prevList.filter(user => user !== email);
        });
    };

    const handleChange = event => {
        setKeyword(event.target.value);
    };

    const handleAddInviteList = e => {
        let regex = new RegExp( /^(([^<>()\[\]\.,;:\s@\"]+(\.[^<>()\[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i);
        if (!isMultiUserMode && e.type === 'blur') {
            return;
        }

        if (!isMultiUserMode && e.key === 'Enter') {
            handleSendMail();
            return;
        }

        if ((e.type === 'blur' || e.key === 'Enter') && e.target.value !== '') {
            let emailList = e.target.value.split(/,| |\n/);
            let result = [];
            let failResult = [];
            for (let email of emailList) {
                if (regex.test(email)) {
                    result.push(email);
                } else {
                    failResult.push(email);
                }
            }
            setInviteList([...inviteList, ...result]);
            let outputText = [];
            if (failResult.length > 0) {
                for (let data of failResult) {
                    outputText.push(<div>{data}</div>);
                }
                outputText.push(
                    <div>{`Some email addresses are incorrect,
                only correct addresses will be invited`}</div>,
                );
                setErrorMessage(outputText);
            }
            setKeyword('');
        }
    };

    const handleSendMail = async () => {
        let result = [];
        let regex = new RegExp( /^(([^<>()\[\]\.,;:\s@\"]+(\.[^<>()\[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i);
        if (!isMultiUserMode) {
            let emailList = keyword.split(/,| |\n/);
            if (emailList.length === 1 && regex.test(keyword)) {
                result.push(keyword);
            } else {
                setErrorMessage(`Can not invite with wrong email address,
                Please input correct email address`);
                return;
            }
        } else {
            result = inviteList;
        }

        const request = await axios.put(
            '/api/invite_user',
            {
                company_id: companyId,
                receiver: result,
            },
            await checkTokenExpire(),
        );
        const { is_success, message } = request.data;
        if (is_success) {
            setNotificationStatus({
                open: true,
                success: true,
                text: 'Invitation sent successfully',
            });
        } else {
            setNotificationStatus({ open: true, success: false, text: 'fail to send invitation' });
        }

        resetData();
        onClose();
    };

    const renderInputPrefix = () => {
        return (
            <div className="InviteListBox">
                {inviteList.map(user => {
                    return (
                        <div className="InvitingUser">
                            <span className="Caption2">{`${user}`}</span>
                            <CrossBold size={10} onClick={() => handleCancelInvite(user)} />
                        </div>
                    );
                })}
            </div>
        );
    };

    const renderContent = () => {
        return (
            <div className="UserInviteation">
                <label className="Body2 EmailTitle">Email address</label>
                <div className="InviteModalContent">
                    <div
                        className={
                            isActivateSearch
                                ? 'UserSearchInputBox ActiveUserSearch'
                                : 'UserSearchInputBox'
                        }
                    >
                        {inviteList.length !== 0 ? (
                            renderInputPrefix()
                        ) : (
                            <SearchIcon size={24} color={'#7F7F7F'} />
                        )}
                        <input
                            className="UserSearchInput"
                            placeholder={inviteList.length === 0 ? 'Search' : ''}
                            value={keyword}
                            onChange={e => {
                                handleChange(e);
                            }}
                            onFocus={() => {
                                setIsActivateSearch(true);
                            }}
                            onBlur={e => {
                                handleAddInviteList(e);
                                setIsActivateSearch(false);
                            }}
                            onKeyDown={e => handleAddInviteList(e)}
                        />
                    </div>
                </div>
                <button
                    className="ButtonText InviteModeButton"
                    onClick={() => {
                        setIsMultiUserMode(!isMultiUserMode);
                        resetData();
                    }}
                >
                    {!isMultiUserMode ? `Invite multiple users` : `Invite single user`}
                </button>
                <div className="Footer">
                    <div className="ErrorBox">{ErrorMessage}</div>
                    <ButtonBaseFrame
                        title="Send"
                        isOutlined={true}
                        isLoading={false}
                        onClick={handleSendMail}
                        baseColor={'#8F90A6'}
                        width="2rem"
                        height="1.875rem"
                        fontSize="0.7rem"
                    />
                </div>
            </div>
        );
    };

    return (
        <BaseModalFrame
            contents={renderContent()}
            width="36.25rem"
            title={`Invite to ${companyName}`}
            isOpen={isOpen}
            isRightClose={true}
            onClick={onClose}
        ></BaseModalFrame>
    );
}

export default InviteUserModal;
