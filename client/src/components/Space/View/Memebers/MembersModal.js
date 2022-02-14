import * as React from 'react';
import BaseFrame from '../../../Common/Modal/BaseFrame';
import { Avatar, colors, Stack } from '@mui/material';
import axios from 'axios';
import { authorizeRequest } from '../../../../utils/token';
import Notification from '../../../Common/ETC/Notification';
import MasterBadge from '../../../Common/ETC/MasterBadge';
import BaseFrameButton from '../../../Common/Button/BaseFrame';
import CrossCircleButton from '../../../Common/Button/CrossCircle';
import UserPlus from '../../../Common/Icon/UserPlus';
import ArrowLeft from '../../../Common/Button/ArrowLeft';
import * as ColorTypes from '../../../Common/Style/ColorType';
import MemberList from './MemeberList';
import InviteMember from './InviteMember';

const MembersModal = props => {
    const { isOpen, users, companyID, onClose } = props;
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

    return (
        <>
            <BaseFrame
                icon={isInviteUser ? <ArrowLeft size={34} onClick={handleInviteOpenClick} /> : null}
                title={isInviteUser ? 'User Search' : 'Members'}
                contents={isInviteUser ? <InviteMember onClick={handleInviteOpenClick} companyID={companyID} /> : <MemberList users={users} onClick={handleInviteOpenClick} />}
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
