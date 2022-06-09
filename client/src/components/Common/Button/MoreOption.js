import * as React from 'react';
import { IconButton } from '@mui/material';
import { FilterButtonStyle } from '../Style/CommonComponentStyle';
import FilterIcon from '../../Common/Icon/Filter';
import Sort from '../../Common/Icon/Sort';
import '../Style/Common.css';
import MoreVertIcon from '@mui/icons-material/MoreVert';

const MoreOption = props => {
    const {
        isOpenOption,
        onMoreOptionOpenClick,
        onOpenDetail,
        onDelete
    } = props;

    const handleFilterOpenClick = event => {
        let result = isOpenOption;
        if (isOpenOption) result = false;
        else result = true;

        onMoreOptionOpenClick(result);
    };

    return (
        <>
            <div className="MoreOptionBox">
                <IconButton aria-label="more" size="big" onClick={handleFilterOpenClick}>
                    <MoreVertIcon fontSize="inherit" />
                </IconButton>
                <div className={isOpenOption ? 'OptionDropDown' : 'OptionDropDownNone'}>
                    <div className="DropBox">
                        <a
                            key='Detail'
                            data-value='Detail'
                            id='Detail'
                            onClick={onOpenDetail}
                        >
                            Detail
                        </a>
                        <a
                            key='Delete'
                            data-value='Delete'
                            id='Delete'
                            onClick={onDelete}
                        >
                            Delete
                        </a>
                    </div>
                </div>
            </div>
        </>
    );
};

export default MoreOption;
