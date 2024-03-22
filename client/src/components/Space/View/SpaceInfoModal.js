import React from 'react';
// import BaseFrameModal from './SpaceModalFrame';
import { useSelector } from 'react-redux';
import BaseModalFrame from '../../Common/Modal/BaseModalFrame';
import useDisplay from '../../../utils/CustomHooks/useDisplay';

function SpaceInfoModal({isOpen, onClose, privacyLevel}) {
    const spaceInfo = useSelector(state => state.space.info);
    const {display} = useDisplay()
    const modalContent = (
        <div>
        <div className='Headings_H6' >{spaceInfo.title}</div>
        <div className={`Stylized_Caption1`}>Privacy Level : {privacyLevel}</div>
    </div>
    )

    return (
        <BaseModalFrame
        title={'Space Info'}
        isOpen={isOpen}
        contents={modalContent}
        // action={modalAction}
        width={display === 'mobile' ? "350px" : '450px'}
        height={250}
        onClose={onClose}
        />
    );
}

export default SpaceInfoModal;