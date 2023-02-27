import * as React from 'react';
import { IconButton } from '@mui/material';
import Grid from '../../Common/Icon/Grid';
import List from '../../Common/Icon/List';

const TableViewOption = props => {
    const { onClick, isTableView} = props;

    const handleClick = () => {
        onClick(!isTableView);
    };

    return <IconButton onClick={handleClick}>{isTableView ? <Grid /> : <List />}</IconButton>;
};

export default TableViewOption;
