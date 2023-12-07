import React from 'react';
import Alarm from '../Common/Button/Alarm';
import EffectBadge from '../Common/ETC/EffectBadge';

function NotificationIcon(props) {
    const { unreadNotis } = props;

    return (
        <EffectBadge
            color={'#ff6565'}
            positionVertical={'top'}
            positionHorizontal={'right'}
            variant={unreadNotis === true ? 'dot' : null}
            component={<Alarm isDisableRipple={true} />} />
    );
}

export default NotificationIcon;
