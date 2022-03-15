import * as React from 'react';
import BaseFrame from '../../../../Common/Modal/BaseFrame';
import CloudIcon from '../../../../Common/Icon/Cloud';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import '../../../Style/Spaces.css';

import ContentsSearch from './ContentsSearch';
import ContentUser from './ContentUser';
import { useEffect } from 'react';
import ArrowLeft from '../../../../Common/Button/ArrowLeft';

const ContentsSearchModal = props => {
    const { isOpen, onClose, onNotificationOpen, spaceID } = props;
    const [isContentUser, setIsContentUser] = React.useState(false);
    const [selectedUser, setSelectedUser] = React.useState({});

    const handleCloseModal = () => {
        onClose();
    };

    const onClick3dContent = type => {
        if (type === 'model') {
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

    useEffect(() => {
        console.log('user', selectedUser);
    }, [selectedUser]);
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
                        onNotificationOpen={onNotificationOpen}
                    />
                ) : (
                    <ContentsSearch
                        onNotificationOpen={onNotificationOpen}
                        spaceID={spaceID}
                        onClose={onClose}
                        onClick3dContent={onClick3dContent}
                    />
                )
            }
            width={'759px'}
        />
    );
};

export default ContentsSearchModal;
