import * as React from 'react';
import BaseFrame from '../../../../Common/Modal/BaseFrame';
import CloudIcon from '../../../../Common/Icon/Cloud';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import '../../../Style/Spaces.css';

import ContentsSearch from './ContentsSearch';

const ContentsSearchModal = props => {
    const { isOpen, onClose, onNotificationOpen, spaceID } = props;

    const handleCloseModal = () => {
        onClose();
    };

    return (
        <BaseFrame
            title={'Contents Search'}
            icon={<CloudIcon size={34} color={ColorTypes.MAINBLUE} />}
            isOpen={isOpen}
            onClick={handleCloseModal}
            contents={
                <ContentsSearch
                    onNotificationOpen={onNotificationOpen}
                    spaceID={spaceID}
                    onClose={onClose}
                />
            }
            width={'759px'}
        />
    );
};

export default ContentsSearchModal;
