import * as React from 'react';
import BaseFrame from '../../../../Common/Modal/BaseFrameV2';
import ContentsSearch from './ContentsSearch';
import ContentUser from './ContentUser';
import '../../../Style/Spaces.css';
import axios from 'axios';
import { checkTokenExpire } from '../../../../../utils/auth';
import { fetchPrivacyLevelData, resetPrivacyLevel } from '../../../../../actions';
import { useDispatch } from 'react-redux';
import * as types from '../../type'

const ContentsSearchModal = props => {
    const { isOpen, onClose, onNotificationOpen, spaceID } = props;
    const dispatch = useDispatch();
    const [isContentUser, setIsContentUser] = React.useState(false);
    const [selectedUser, setSelectedUser] = React.useState({});
    const [selectContentID, setSelectContentID] = React.useState('');

    React.useEffect(() => {
        dispatch(fetchPrivacyLevelData());
        return () => {
            setIsContentUser(false);
            setSelectedUser({});
            setSelectContentID('');
            dispatch(resetPrivacyLevel());
        };
    }, [isOpen]);

    const handleCloseModal = () => {
        onClose();
        setIsContentUser(false);
        setSelectedUser({});
    };

    const onClickContent = (type, resourceId) => {
        setSelectContentID(resourceId);

        if (type === types.MODEL_TOOL) {
            setIsContentUser(true);
        }
    };

    const handleBackButton = () => {
        if (isContentUser) {
            setIsContentUser(false);
        } else {
            setIsContentUser(true);
        }
    };

    const handleUserSelect = user => {
        setSelectedUser(user);
    };

    const handleRequestOpenContent = async () => {
        const request = await axios.put(
            `/api/space_request_content`,
            {
                space_id: spaceID,
                target_user_id: selectedUser.user_id,
                resource_id: selectContentID,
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
        <BaseFrame
            title={'Contents'}
            isHeader={!isContentUser}
            isOpen={isOpen}
            isClose={true}
            onClick={handleCloseModal}
            contents={
                isContentUser ? (
                    <ContentUser
                        onSelect={handleUserSelect}
                        onClose={onClose}
                        onOpenContent={handleRequestOpenContent}
                        onClickBack={handleBackButton}
                        selectedUser={selectedUser}
                        onNotificationOpen={onNotificationOpen}
                    />
                ) : (
                    <ContentsSearch
                        spaceID={spaceID}
                        onClose={onClose}
                        onClickContent={onClickContent}
                        onNotificationOpen={onNotificationOpen}
                        selectContentID={selectContentID}
                    />
                )
            }
            action={
                <>
                    <div className="ContentsSearchButton">
                        <button className="OpenRequestButton DropdownButtonText">
                            Open Request
                        </button>
                        <button className="OpenButton ButtonText">Open</button>
                    </div>
                </>
            }
            width={'705px'}
            height='936px'
        />
    );
};

export default ContentsSearchModal;
