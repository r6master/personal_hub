import * as React from 'react';
import { IconButton } from '@mui/material';
import Grid from '../../Common/Icon/Grid';
import List from '../../Common/Icon/List';

const TableViewOption = props => {
    const { onClick, isTableView, color, size, isDisabledRipple } = props;

    const handleClick = () => {
        onClick(!isTableView);
    };

    let iconColor = '#4c4c4c';
    let iconSize = '32';
    if (color) iconColor = color;
    if (size) iconSize = size;


    return <IconButton onClick={handleClick} style={{ padding: 0 }} disableRipple={isDisabledRipple ? isDisabledRipple : false}>
        {isTableView ? <Grid color={iconColor} size={iconSize} /> : <List color={iconColor} size={iconSize} />}
    </IconButton>;
};

export default TableViewOption;
