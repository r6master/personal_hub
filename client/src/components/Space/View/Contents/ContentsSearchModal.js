import * as React from 'react';
import BaseFrameModal from '../SpaceModalFrame';
import ContentsSearch from './ContentsSearch';
// import ContentOpenRequest from './ContentOpenRequest';
import '../../Style/Space.css';
import { useDispatch, useSelector } from 'react-redux';
import * as types from '../../type';
import { openContent, requestContent } from '../../socket';

const ContentsSearchModal = props => {
    const { isOpen, onClose, onNotificationOpen, spaceID } = props;
    const dispatch = useDispatch();
    const [isContentUser, setIsContentUser] = React.useState(false);
    const [selectedUser, setSelectedUser] = React.useState(null);
    const [selectContent, setSelectContent] = React.useState(null);
    const currentUserID = useSelector(state => state.current_user.data.id);

    React.useEffect(() => {
        setSelectedUser(null);
        setSelectContent(null);
        return () => {
            setIsContentUser(false);
            setSelectedUser(null);
            setSelectContent(null);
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
        openContent(spaceID, resource_id);
        onClose();
    };

    const handleRequestOpenContent = async user => {
        requestContent(spaceID, user.user_id, selectContent.id);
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

                // isContentUser ? (
                //     <ContentOpenRequest
                //         onClick={handleUserSelect}
                //         onDoubleClick={handleRequestOpenContent}
                //         selectUser={selectedUser}
                //     />
                // ) : (
                //     <ContentsSearch
                //         spaceID={spaceID}
                //         onClose={onClose}
                //         onClickContent={onClickContent}
                //         onNotificationOpen={onNotificationOpen}
                //         selectContent={selectContent}
                //         onDoubleClick={handleDoubleClick}
                //     />
                // )
            }
            action={
                <div className="ContentsSearchButton">
                    <button
                        className="OpenButton ButtonText"
                        disabled={selectContent === null || selectContent.type === types.MODEL_TOOL}
                        onClick={() => handleOpenContent(selectContent.id)}
                    >
                        Open
                    </button>
                </div>

                // action={
                //     isContentUser ? (
                //         <>
                //             <div className="ContentsSearchButton">
                //                 <button
                //                     className="OpenButton ButtonText"
                //                     disabled={selectedUser === null}
                //                     onClick={() => handleRequestOpenContent(selectedUser)}
                //                 >
                //                     Send Request
                //                 </button>
                //             </div>
                //         </>
                //     ) : (
                //         <>
                //             <div className="ContentsSearchButton">
                //                 <button
                //                     className="OpenRequestButton DropdownButtonText"
                //                     disabled={selectContent === null}
                //                     onClick={() => {
                //                         setIsContentUser(!isContentUser);
                //                     }}
                //                 >
                //                     Open Request
                //                 </button>
                //                 <button
                //                     className="OpenButton ButtonText"
                //                     disabled={
                //                         selectContent === null ||
                //                         selectContent.type === types.MODEL_TOOL
                //                     }
                //                     onClick={() => handleOpenContent(selectContent.id)}
                //                 >
                //                     Open
                //                 </button>
                //             </div>
                //         </>
                //     )
            }
            width={'705px'}
            height={'auto'}
        />
    );
};

export default ContentsSearchModal;
