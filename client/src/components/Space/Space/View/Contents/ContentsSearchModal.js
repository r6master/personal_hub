import * as React from 'react';
import BaseFrameModal from '../SpaceModalFrame';
import ContentsSearch from './ContentsSearch';
import '../../../Style/Spaces.css';
import axios from 'axios';
import { checkTokenExpire } from '../../../../../utils/auth';
import { fetchPrivacyLevelData, resetPrivacyLevel } from '../../../../../actions';
import { useDispatch } from 'react-redux';
import * as types from '../../type';

const ContentsSearchModal = props => {
    const { isOpen, onClose, onNotificationOpen, spaceID } = props;
    const dispatch = useDispatch();
    const [isContentUser, setIsContentUser] = React.useState(false);
    const [selectedUser, setSelectedUser] = React.useState({});
    const [selectContent, setSelectContent] = React.useState(null);

    React.useEffect(() => {
        dispatch(fetchPrivacyLevelData());
        setIsContentUser(false);
        return () => {
            setIsContentUser(false);
            setSelectedUser({});
            setSelectContent(null);
            dispatch(resetPrivacyLevel());
        };
    }, [isOpen]);

    const handleCloseModal = () => {
        onClose();
        setIsContentUser(false);
        setSelectedUser({});
    };

    const onClickContent = resource => {
        setSelectContent(resource);

        if (resource.type === types.MODEL_TOOL) {
            setIsContentUser(true);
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
        const { is_success, result } = request.data;

        if (is_success) {
            onNotificationOpen('open content', 'success');
            onClose();
        } else {
            onNotificationOpen('error open content', 'error');
        }
        return is_success;
    };

    const handleRequestOpenContent = async () => {
        const request = await axios.put(
            `/api/space_request_content`,
            {
                space_id: spaceID,
                target_user_id: selectedUser.user_id,
                resource_id: selectContent.id,
            },
            await checkTokenExpire(),
        );
        const { is_success } = request.data;

        if (is_success) {
            onNotificationOpen('open content', 'success');
            setIsContentUser(false);
            onClose();
        } else {
            onNotificationOpen('error open content', 'error');
        }
        return is_success;
    };

    //END 3D content open 요청

    return (
        <BaseFrameModal
            title={isContentUser ? 'Select User':'Contents'}
            isOpen={isOpen}
            isClose={true}
            onClick={handleCloseModal}
            contents={
                isContentUser ? (
                    <></>
                ) : (
                    <ContentsSearch
                        spaceID={spaceID}
                        onClose={onClose}
                        onClickContent={onClickContent}
                        onNotificationOpen={onNotificationOpen}
                        selectContent={selectContent}
                    />
                )
            }
            action={
                <>
                    <div className="ContentsSearchButton">
                        <button
                            className="OpenRequestButton DropdownButtonText"
                            disabled={selectContent === null}
                            onClick={handleRequestOpenContent}
                        >
                            Open Request
                        </button>
                        <button
                            className="OpenButton ButtonText"
                            disabled={
                                selectContent === null || selectContent.type === types.MODEL_TOOL
                            }
                            onClick={handleOpenContent}
                        >
                            Open
                        </button>
                    </div>
                </>
            }
            width={'705px'}
            height="936px"
        />
    );
};

export default ContentsSearchModal;
