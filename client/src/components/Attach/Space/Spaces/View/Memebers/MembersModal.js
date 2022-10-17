import * as React from 'react';
import BaseFrame from '../../../../Common/Modal/BaseFrame';
import Notification from '../../../../Common/ETC/Notification';
import ArrowLeft from '../../../../Common/Button/ArrowLeft';
import MemberList from './MemeberList';
import InviteMemberList from './InviteMemberList';

const MembersModal = props => {
    const { isOpen, users, companyID, onClose, address, onOpenNotification, space_id } = props;
    const [isInviteUser, setIsInviteUser] = React.useState(true);
    const [notification, setNotification] = React.useState({
        open: false,
        message: null,
        type: null,
    });

    React.useEffect(() => {
        if (!isOpen) {
            setIsInviteUser(false);
        }
    }, [isOpen]);

    const handleNotificationClose = () => {
        setNotification({ ...notification, open: false });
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
                contents={
                    isInviteUser ? (
                        <InviteMemberList
                            onClick={handleInviteOpenClick}
                            companyID={companyID}
                            address={address}
                            onClose={onClose}
                            onOpenNotification={onOpenNotification}
                            space_id={space_id}
                        />
                    ) : (
                        <MemberList
                            isOpen={isInviteUser}
                            users={users}
                            onClick={handleInviteOpenClick}
                        />
                    )
                }
                isOpen={isOpen}
                isClose={true}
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
