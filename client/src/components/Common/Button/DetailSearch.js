import * as React from 'react';
import { IconButton } from '@mui/material';
import { DetailSearchButtonStyle } from '../Style/CommonComponentStyle';
import Filter2Icon from '../../Common/Icon/Filter2';

const DetailSearch = props => {
    const { BGColor, IconColor, onClick } = props;

    const handleClick = event => {
        onClick(event);
    };

    return (
        <IconButton style={DetailSearchButtonStyle} onClick={handleClick} component="span">
            <Filter2Icon color={IconColor} size={15} />
        </IconButton>
    );
};

export default DetailSearch;
