import * as React from 'react';
import { Badge } from '@mui/material';
import { styled } from '@mui/material/styles';
import Master from '../Icon/Master';

const MasterBadge = props => {
    const { positionVertical, positionHorizontal, component } = props;

    return (
        <Badge
            overlap="circular"
            anchorOrigin={{ vertical: positionVertical, horizontal: positionHorizontal }}
            badgeContent={<Master size={16} />}
        >
            {component}
        </Badge>
    );
};

export default MasterBadge;
