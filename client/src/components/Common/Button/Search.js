import * as React from 'react';
import { IconButton } from '@mui/material';
import {
    BGIconImageButtonStyle
} from '../Style/CommonComponentStyle';
import SearchIcon from '../../Common/Icon/Search';

const Search = props => {
    const handleClick = event => {
        props.onClick(event);
    };

    return (
        <IconButton
        className={props.ButtonStyle}
            style={
                BGIconImageButtonStyle(props.BGColor, props.iconColor)
            }
            onClick={handleClick}
            component="span"
        >
            <SearchIcon size={13}/>
        </IconButton>
    );
};

export default Search;
