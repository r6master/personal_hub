import * as React from 'react';
import { IconButton } from '@mui/material';
import { FilterButtonStyle } from '../Style/CommonComponentStyle';
import Setting from '../../Common/Icon/Setting';
import Sort from '../../Common/Icon/Sort';
import styles from '../Style/Common.module.css';
import '../Style/Common.css';

const Filter = props => {
    const { IconColor, onSortClick, filterColor, activateColor, disabledColor } = props;
    const sortType = {
        ASC: 'ASC',
        DESC: 'DESC',
        DEFAULT: null,
    };
    const [sort, setSort] = React.useState(sortType.DEFAULT);

    const handleClick = event => {};

    const handleSortClick = event => {
        let result = sortType.DEFAULT;

        if (sort === sortType.DEFAULT) result = sortType.ASC;
        else if (sort === sortType.ASC) result = sortType.DESC;

        setSort(result);
        onSortClick(result);
    };

    return (
        <content className={styles.FilterBox}>
                <IconButton style={FilterButtonStyle} onClick={handleClick} component="span">
                    <Setting color={filterColor} size={24} />
                </IconButton>
                <div class='dropdown'>
                <div class='dropdown-content'>
                    <a href="#">Link 1</a>
                    <a href="#">Link 2</a>
                    <a href="#">Link 3</a>
                </div>
            </div>
            <IconButton style={FilterButtonStyle} onClick={handleSortClick} component="span">
                <Sort
                    upColor={sort === sortType.ASC ? activateColor : disabledColor}
                    downColor={sort === sortType.DESC ? activateColor : disabledColor}
                    size={24}
                />
            </IconButton>
        </content>
    );
};

export default Filter;
