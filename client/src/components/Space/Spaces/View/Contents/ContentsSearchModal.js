import * as React from 'react';
import BaseFrame from '../../../../Common/Modal/BaseFrame';
import CloudIcon from '../../../../Common/Icon/Cloud';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import ContentsSearch from './ContentsSearch';
import ContentUser from './ContentUser';
import ArrowLeft from '../../../../Common/Button/ArrowLeft';
import '../../../Style/Spaces.css';
import axios from 'axios';
import { authorizeRequest } from '../../../../../utils/token';

const ContentsSearchModal = props => {
    const { isOpen, onClose, onNotificationOpen, spaceID } = props;

    //3D content open 요청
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

    const handleRequestOpenContent = async() =>{
        const request = await axios.put(
            `/api/space_request_content`,
            {
                target_user_id: selectedUser.user_id,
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
    }
    //END 3D content open 요청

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
                        onOpenContent={handleRequestOpenContent}
                        selectedUser={selectedUser}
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
