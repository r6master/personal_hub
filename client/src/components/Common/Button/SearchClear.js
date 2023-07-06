import * as React from 'react';
import { IconButton } from '@mui/material';
import FilledCrossCircle from '../Icon/FilledCrossCircle';

const SearchClear = props => {
    const { onClick, size } = props;

    const handleClick = event => {
        if (onClick) onClick(event);
    };

    let iconSize = 16;
    if (size) iconSize = size

    return (
        <IconButton onClick={handleClick} component="span" style={{ padding: 0 }}>
            <FilledCrossCircle size={iconSize} />
        </IconButton>
    );
};

export default SearchClear;
