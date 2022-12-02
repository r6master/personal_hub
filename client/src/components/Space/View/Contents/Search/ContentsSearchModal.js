/* eslint-disable */
import * as React from 'react';
import BaseFrameModal from '../../SpaceModalFrame';
import ContentsSearch from './ContentsSearch';
import ContentOpenRequest from './ContentOpenRequest';
import '../../../Style/Spaces.css';
import axios from 'axios';
import { checkTokenExpire } from '../../../../../utils/auth';
import { fetchPrivacyLevelData, resetPrivacyLevel } from '../../../../../actions';
import { useDispatch } from 'react-redux';
import * as types from '../../../type';

const ContentsSearchModal = props => {
    const { isOpen, onClose, onNotificationOpen, spaceID } = props;
    const dispatch = useDispatch();
    const [isContentUser, setIsContentUser] = React.useState(false);
    const [selectedUser, setSelectedUser] = React.useState(null);
    const [selectContent, setSelectContent] = React.useState(null);

    React.useEffect(() => {
        dispatch(fetchPrivacyLevelData());
        setSelectedUser(null);
        setSelectContent(null);
        return () => {
            setIsContentUser(false);
            setSelectedUser(null);
            setSelectContent(null);
            dispatch(resetPrivacyLevel());
        };
    }, [isOpen]);

    const handleCloseModal = () => {
        setSelectedUser(null);
        setSelectContent(null);

        if (isContentUser) {
            setIsContentUser(false);
        } else {
            onClose();
        }
    };

    const onClickContent = resource => {
        setSelectContent(resource);
    };

    const handleDoubleClick = resource => {
        if (resource.type === types.AR_CAM_TOOL || resource.type === types.MODEL_TOOL) {
            setSelectContent(resource);
            setIsContentUser(true);
        } else {
            handleOpenContent(resource.id);
        }
    };

    const handleUserSelect = user => {
        setSelectedUser(user);
    };

    const handleOpenContent = async resource_id => {
        const request = await axios.post(
            `/api/space_content_open`,
            {
                space_id: spaceID,
                resource_id,
            },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;

        if (is_success) {
            onNotificationOpen('open content', 'success');
            onClose();
        } else {
            onNotificationOpen('error open content', 'error');
        }
        return is_success;
    };

    const handleRequestOpenContent = async user => {
        const request = await axios.put(
            `/api/space_request_content`,
            {
                space_id: spaceID,
                target_user_id: user.user_id,
                resource_id: selectContent.id,
            },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;

        if (is_success) {
            onNotificationOpen('Open request has been sent', 'success');
            setIsContentUser(false);
            onClose();
        } else {
            setIsContentUser(false);
            onNotificationOpen('error request open content', 'error');
        }
        return is_success;
    };

    //END 3D content open 요청

    return (
        <BaseFrameModal
            title={isContentUser ? 'Select User' : 'Contents'}
            isOpen={isOpen}
            isLeftClose={true}
            isBack={isContentUser}
            onClick={handleCloseModal}
            contents={
                isContentUser ? (
                    <ContentOpenRequest
                        onClick={handleUserSelect}
                        onDoubleClick={handleRequestOpenContent}
                        selectUser={selectedUser}
                    />
                ) : (
                    <ContentsSearch
                        spaceID={spaceID}
                        onClose={onClose}
                        onClickContent={onClickContent}
                        onNotificationOpen={onNotificationOpen}
                        selectContent={selectContent}
                        onDoubleClick={handleDoubleClick}
                    />
                )
            }
            action={
                isContentUser ? (
                    <>
                        <div className="ContentsSearchButton">
                            <button
                                className="OpenButton ButtonText"
                                disabled={selectedUser === null}
                                onClick={() => handleRequestOpenContent(selectedUser)}
                            >
                                Send Request
                            </button>
                        </div>
                    </>
                ) : (
                    <>
                        <div className="ContentsSearchButton">
                            <button
                                className="OpenRequestButton DropdownButtonText"
                                disabled={selectContent === null}
                                onClick={() => {
                                    setIsContentUser(!isContentUser);
                                }}
                            >
                                Open Request
                            </button>
                            <button
                                className="OpenButton ButtonText"
                                disabled={
                                    selectContent === null ||
                                    selectContent.type === types.MODEL_TOOL
                                }
                                onClick={()=>handleOpenContent(selectContent.id)}
                            >
                                Open
                            </button>
                        </div>
                    </>
                )
            }
            width={'705px'}
            height={'auto'}
        />
    );
};

export default ContentsSearchModal;
