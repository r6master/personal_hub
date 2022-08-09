import * as React from 'react';
import { IconButton } from '@mui/material';
import SearchClearIcon from '../Icon/SearchClear';

const SearchClear = props => {
    const { onClick } = props;

    const handleClick = event => {
        onClick(event);
    };

    return (
        <IconButton onClick={handleClick} component="span">
            <SearchClearIcon />
        </IconButton>
    );
};

export default SearchClear;
