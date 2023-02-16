import React from 'react';
import { Menu, MenuItem } from '@mui/material';
import '../Style/Common.css';

const OptionDropDown = props => {
    const { isMoreOptions, closeMoreOptions, childNodes, anchorEl, subTitles, width, margin, horizontalBoxPosition } = props;
    const [subTitleList, setSubTitleList] = React.useState([]);
    const [size, setSize] = React.useState('auto')
    const [horizontalPosition, setHorizontalPosition] = React.useState('right');

    React.useEffect(() => {
        if (subTitles) setSubTitleList(subTitles);
        if (size) setSize(width);
        if (horizontalBoxPosition) setHorizontalPosition(horizontalBoxPosition);
    }, [])

    const dropDownContainerStyle = (margin, size) => {
        let result = {
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            alignItems: 'flex-start',
            height: 'auto',
            background: '#ffffff',
            boxShadow: '0px 1px 8px rgba(0, 0, 0, 0.13)',
            borderRadius: '12px',
            width: size,
        }
        result.margin = margin;
        return result
    }

    const dropDownListStyle = {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        padding: '8px',
        width: '100%',
        gap: '8px',
        backgroundColor: '#ffffff',
        borderRadius: '12px'
    }

    const handleOptionsClose = () => {
        closeMoreOptions();
    }

    const handleChildClick = (childFunc) => {
        closeMoreOptions();
        childFunc();
    }

    const renderItems = (item, i) => (
        <MenuItem onClick={() => handleChildClick(item.onClick)} key={i} disableRipple
            className="DropDownItem">
            {item.title}
        </MenuItem>
    )

    return (
        <Menu
            PaperProps={{ className: 'DropDownContainer', sx: dropDownContainerStyle(margin, size) }}
            MenuListProps={{ className: 'DropDownList', sx: dropDownListStyle }}
            open={isMoreOptions}
            onClose={handleOptionsClose}

            anchorEl={anchorEl}
            anchorOrigin={{
                vertical: 'bottom',
                horizontal: horizontalPosition
            }}
            transformOrigin={{
                vertical: 'top',
                horizontal: horizontalPosition
            }}
            transitionDuration={{ enter: 300, exit: 0 }}
        >
            {subTitleList.length > 0 ?
                subTitleList.map((subTitle, i) => {
                    return (
                        <div key={i} className="DropDownSubItem">
                            <div className="Caption2 DropDownSubTitle">
                                {subTitle}
                            </div>
                            {childNodes[i].map((childNode, i) => (renderItems(childNode, i)))}
                            {i === subTitleList.length - 1 ? '' : <hr />}
                        </div>

                    )
                })
                : childNodes.map((node, i) => (renderItems(node, i)))
            }
        </Menu>
    );
};

export default OptionDropDown;
