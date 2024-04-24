import * as React from 'react';
import BaseFrameModal from '../SpaceModalFrame';
import ContentsSearch from './ContentsSearch';
import '../../Style/Space.css';
import '../../../../zinnoSPACE.css';
import { useSelector } from 'react-redux';
import * as types from '../../type';
import { notifyOpenContent, notifyOpenRequestContent } from '../../socket';

const ContentsSearchModal = props => {
    const { isOpen, onClose, onNotificationOpen, spaceID } = props;
    const [isContentUser, setIsContentUser] = React.useState(false);
    const [selectContent, setSelectContent] = React.useState(null);
    const windowInfo = useSelector(state => state.space?.space_option?.window_info);

    React.useEffect(() => {
        setSelectContent(null);
        console.log('space id ', spaceID);
        return () => {
            setIsContentUser(false);
            setSelectContent(null);
        };
    }, [isOpen]);

    const handleCloseModal = () => {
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

    const handleOpenContent = async resource_id => {
        notifyOpenContent(windowInfo.active_window, resource_id);
        onClose();
    };

    const handleRequestOpenContent = async user => {
        notifyOpenRequestContent(selectContent.id, user.user_id);
        setIsContentUser(false);
        onClose();
    };

    //END 3D content open 요청

    return (
        <BaseFrameModal
            title={isContentUser ? 'Select User' : 'Open Content'}
            isOpen={isOpen}
            isRightClose={true}
            isBack={isContentUser}
            onClick={handleCloseModal}
            contents={
                <ContentsSearch
                    spaceID={spaceID}
                    onClose={onClose}
                    onClickContent={onClickContent}
                    onNotificationOpen={onNotificationOpen}
                    selectContent={selectContent}
                    onDoubleClick={handleDoubleClick}
                />
            }
            action={
                <div className="ContentsSearchButton">
                    <button
                        className='MediumButton White'
                        disabled={selectContent === null || selectContent.type === types.MODEL_TOOL}
                        onClick={() => handleOpenContent(selectContent.id)}
                    >Open</button>
                </div>
            }
            width={'705px'}
            height={'auto'}
        />
    );
};

export default ContentsSearchModal;
