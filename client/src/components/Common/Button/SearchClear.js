import * as React from 'react';
import { IconButton } from '@mui/material';
import SearchClearIcon from '../Icon/SearchClear';

const SearchClear = props => {
    const { onClick, size } = props;

    const handleClick = event => {
        onClick(event);
    };

    let iconSize = 16;
    React.useEffect(() => {
        if (size) iconSize = size
    })

    return (
        <IconButton onClick={handleClick} component="span" style={{ padding: 0 }}>
            <SearchClearIcon size={iconSize} />
        </IconButton>
    );
};

export default SearchClear;
