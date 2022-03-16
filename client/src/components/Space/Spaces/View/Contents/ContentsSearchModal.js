import * as React from 'react';
import BaseFrame from '../../../../Common/Modal/BaseFrame';
import CloudIcon from '../../../../Common/Icon/Cloud';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import ContentsSearch from './ContentsSearch';
import ContentUser from './ContentUser';
import ArrowLeft from '../../../../Common/Button/ArrowLeft';
import '../../../Style/Spaces.css';

const ContentsSearchModal = props => {
    const { isOpen, onClose, onNotificationOpen, spaceID } = props;
    const [isContentUser, setIsContentUser] = React.useState(false);
    const [selectedUser, setSelectedUser] = React.useState({});
    const [modelContentId, setModelContentId] = React.useState('');

    const handleCloseModal = () => {
        onClose();
        setIsContentUser(false);
        setSelectedUser({});
    };

    const onClick3dContent = (type, resourceId) => {
        if (type === 'model') {
            setModelContentId(resourceId);
            setIsContentUser(true);
        }
    };

    const handleUserListOpen = () => {
        if (isContentUser) {
            setIsContentUser(false);
        } else {
            setIsContentUser(true);
        }
    };

    const handleUserSelect = user => {
        setSelectedUser(user);
    };

    return (
        <BaseFrame
            title={'Contents Search'}
            icon={
                isContentUser ? (
                    <ArrowLeft size={34} onClick={handleUserListOpen} />
                ) : (
                    <CloudIcon size={34} color={ColorTypes.MAINBLUE} />
                )
            }
            isOpen={isOpen}
            onClick={handleCloseModal}
            contents={
                isContentUser ? (
                    <ContentUser
                        onSelect={handleUserSelect}
                        onClose={onClose}
                        selectedUser={selectedUser}
                        modelContentId={modelContentId}
                        onNotificationOpen={onNotificationOpen}
                    />
                ) : (
                    <ContentsSearch
                        spaceID={spaceID}
                        onClose={onClose}
                        onClick3dContent={onClick3dContent}
                        onNotificationOpen={onNotificationOpen}
                    />
                )
            }
            width={'759px'}
        />
    );
};

export default ContentsSearchModal;
