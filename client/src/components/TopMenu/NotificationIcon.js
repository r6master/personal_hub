import React from 'react';
import Alarm from '../Common/Button/Alarm';
import EffectBadge from '../Common/ETC/EffectBadge';

function NotificationIcon(props) {
    const { isRemain } = props;

    return (
        <EffectBadge
            color={'#ff6565'}
            positionVertical={'top'}
            positionHorizontal={'right'}
            variant={isRemain === true ? 'dot' : null}
            component={<Alarm isDisableRipple={true} />} />
    );
}

export default NotificationIcon;
