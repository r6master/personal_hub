import * as React from 'react';
import ContentUserList from './ContentUserList';
import Notification from '../../../../Common/ETC/Notification';

function ContentUser(props) {
    const {
        isOpen,
        onSelect,
        onNotificationOpen,
        onClickBack,
        selectedUser,
        onClose,
        onOpenContent,
    } = props;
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
            <ContentUserList
                onClick={handleInviteOpenClick}
                onClose={onClose}
                onSelect={onSelect}
                selectedUser={selectedUser}
                onNotificationOpen={onNotificationOpen}
                onOpenContent={onOpenContent}
                onClickBack={onClickBack}
            />
            <Notification
                visible={notification.open}
                type={notification.type}
                message={notification.message}
                onClose={handleNotificationClose}
            />
        </>
    );
}

export default ContentUser;
