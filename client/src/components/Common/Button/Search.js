import * as React from 'react';
import { IconButton } from '@mui/material';
import { BGIconImageButtonStyle } from '../Style/CommonComponentStyle';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';

const Search = props => {
    const { isSearchMode, onClick } = props;
    const handleClick = event => {
        let result = isSearchMode;
        if (isSearchMode) {
            result = false;
        } else {
            result = true;
        }
        onClick(result);
    };

    return (
        <IconButton
            className={props.ButtonStyle}
            style={BGIconImageButtonStyle(props.BGColor, props.iconColor)}
            onClick={handleClick}
            component="span"
        >
            {<SearchIcon />}
            {/* {isSearchMode ? <CloseIcon /> : <SearchIcon />} */}
        </IconButton>
    );
};

export default Search;
