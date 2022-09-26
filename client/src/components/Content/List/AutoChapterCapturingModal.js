import * as React from 'react';
import BaseFrameModal from './ModalFrame';
import { useDispatch, useSelector } from 'react-redux';
import CircleLoader from '../../Common/ETC/CircleLoader';

const AutoChapterCapturingModal = props => {
    const { isOpen, onClose, onNotificationOpen } = props;
    const dispatch = useDispatch();
    const [isAddContentMode, setIsAddContentMode] = React.useState(false);

    React.useEffect(() => {
        
    }, [isOpen]);

    const renderContent = (<div className='ContentFrame'>
        <CircleLoader />
    </div>)

    return (
        <>
            <BaseFrameModal
                title={"Auto Chapter Capturing"}
                confirmButtonText={''}
                contents={renderContent}
                isOpen={isOpen}
                isRightClose={true}
                onClick={null}
                onConfirm={null}
                width={'40.813rem'}
                action={null}
                isDisabled={null}
            />
        </>
    );
};

export default AutoChapterCapturingModal;
