import * as React from 'react';
import { IconButton } from '@mui/material';
import { FilterButtonStyle } from '../Style/CommonComponentStyle';
import FilterIcon from '../../Common/Icon/Filter';
import Sort from '../../Common/Icon/Sort';
import '../Style/Common.css';
import { useEffect } from 'react';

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
        sortKey,
        sortOrder,
    } = props;

    const sortType = {
        ASC: 'ASC',
        DESC: 'DESC',
        DEFAULT: null,
    };

    const handleSortClick = event => {
        let result = sortType.DEFAULT;

        if (sortOrder === sortType.DEFAULT) result = sortType.ASC;
        else if (sortOrder === sortType.ASC) result = sortType.DESC;

        onSortClick(result);
    };

    const handleFilterOpenClick = event => {
        let result = isOpenFilter;
        if (isOpenFilter) result = false;
        else result = true;

        onFilterOpenClick(result);
    };

    const handleFilterClick = event => {
        if (sortKey === event.target.dataset.value) {
            onFilterClick(false, null, null);
            return;
        }

        onFilterClick(false, event.target.dataset.value, sortType.ASC);
    };

    return (
        <>
            <content className="FilterBox">
                <IconButton
                    style={FilterButtonStyle}
                    onClick={handleFilterOpenClick}
                    component="span"
                >
                    <FilterIcon color={filterColor} size={24} />
                </IconButton>
                <IconButton style={FilterButtonStyle} onClick={handleSortClick} component="span">
                    <Sort
                        upColor={sortOrder === sortType.ASC ? activateColor : disabledColor}
                        downColor={sortOrder === sortType.DESC ? activateColor : disabledColor}
                        size={24}
                    />
                </IconButton>
                <div className={isOpenFilter ? 'FilterDropDown' : 'FilterDropDownNone'}>
                    <div className="DropBox">
                        {contents &&
                            contents.map(element => {
                                return (
                                    <a
                                        key={element.id}
                                        onClick={handleFilterClick}
                                        data-value={element.id}
                                        id={sortKey === element.id && 'SortKeyActivate'}
                                    >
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
