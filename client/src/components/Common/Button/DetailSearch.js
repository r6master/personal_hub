import * as React from 'react';
import { IconButton } from '@mui/material';
import Filter2Icon from '../../Common/Icon/Filter2';

const DetailSearch = props => {
    const { IconColor, onClick } = props;

    const handleClick = event => {
        onClick(event);
    };

    return (
        <IconButton  onClick={handleClick} component="span">
            <Filter2Icon color={IconColor} size={16} />
        </IconButton>
    );
};

export default DetailSearch;
