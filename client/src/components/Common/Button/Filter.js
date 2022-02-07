import * as React from 'react';
import { IconButton } from '@mui/material';
import { FilterButtonStyle } from '../Style/CommonComponentStyle';
import Setting from '../../Common/Icon/Setting';
import Sort from '../../Common/Icon/Sort';
import styles from '../Style/Common.module.css';

const Filter = props => {
    const { IconColor, onClick, sortType, filterColor,activateColor, disabledColor } = props;

    const handleClick = event => {
        onClick(event);
    };

    return (
        <content className={styles.FilterBox}>
            <IconButton style={FilterButtonStyle} onClick={handleClick} component="span">
                <Setting color={filterColor} size={24} />
            </IconButton>
            <IconButton style={FilterButtonStyle} onClick={handleClick} component="span">
                <Sort
                    upColor={sortType === 'asc' ? activateColor : disabledColor}
                    downColor={sortType === 'desc' ? activateColor : disabledColor}
                    size={24}
                />
            </IconButton>
        </content>
    );
};

export default Filter;
