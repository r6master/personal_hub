import * as React from 'react';
import { IconButton } from '@mui/material';
import { FilterButtonStyle } from '../Style/CommonComponentStyle';
import Setting from '../../Common/Icon/Setting';
import Sort from '../../Common/Icon/Sort';
import '../Style/Common.css';

const Filter = props => {
    const {
        isOpenFilter,
        onFilterClick,
        onFilterOpenClick,
        onSortClick,
        filterColor,
        activateColor,
        disabledColor,
        contents,
    } = props;
    const sortType = {
        ASC: 'ASC',
        DESC: 'DESC',
        DEFAULT: null,
    };
    const [sort, setSort] = React.useState(sortType.DEFAULT);

    const handleSortClick = event => {
        let result = sortType.DEFAULT;

        if (sort === sortType.DEFAULT) result = sortType.ASC;
        else if (sort === sortType.ASC) result = sortType.DESC;

        setSort(result);
        onSortClick(result);
    };

    const handleFilterOpenClick = event => {
        let result = isOpenFilter;
        if (isOpenFilter) result = false;
        else result = true;

        onFilterOpenClick(result);
    };

    const handleFilterClick = event => {
        onFilterClick(false, event.target.dataset.value);
    };

    return (
        <>
            <content className="FilterBox">
                <IconButton
                    style={FilterButtonStyle}
                    onClick={handleFilterOpenClick}
                    component="span"
                >
                    <Setting color={filterColor} size={24} />
                </IconButton>
                <IconButton style={FilterButtonStyle} onClick={handleSortClick} component="span">
                    <Sort
                        upColor={sort === sortType.ASC ? activateColor : disabledColor}
                        downColor={sort === sortType.DESC ? activateColor : disabledColor}
                        size={24}
                    />
                </IconButton>
                <div class={isOpenFilter ? 'FilterDropDown' : 'FilterDropDownNone'}>
                    <div class="DropBox">
                        {contents &&
                            contents.map(element => {
                                return (
                                    <a onClick={handleFilterClick} data-value={element.id}>
                                        {element.name}
                                    </a>
                                );
                            })}
                    </div>
                </div>
            </content>
        </>
    );
};

export default Filter;
