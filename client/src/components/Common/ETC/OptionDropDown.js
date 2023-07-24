import React from 'react';
import { isMobile } from 'react-device-detect';
import { Menu, MenuItem } from '@mui/material';
import '../Style/Common.css';

const OptionDropDown = props => {
    const {
        isMoreOptions,
        closeMoreOptions,
        childNodes,
        anchorEl,
        anchorMouse,
        subTitles,
        width,
        margin,
        horizontalBoxPosition,
    } = props;
    const [subTitleList, setSubTitleList] = React.useState([]);
    const [size, setSize] = React.useState('auto');
    const [horizontalPosition, setHorizontalPosition] = React.useState('right');

    React.useEffect(() => {
        if (subTitles) setSubTitleList(subTitles);
        if (size) setSize(width);
        if (horizontalBoxPosition) setHorizontalPosition(horizontalBoxPosition);
    }, []);

    const renderAnchor = () => {
        let result = null;
        if (anchorMouse) result = anchorMouse;
        if (anchorEl) result = anchorEl;
        return result;
    };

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
            minWidth: '172px',
        };
        result.margin = margin;
        return result;
    };

    const dropDownListStyle = {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-start',
        padding: '8px',
        width: '100%',
        gap: '8px',
        backgroundColor: '#ffffff',
        borderRadius: '12px',
    };

    const handleOptionsClose = () => {
        closeMoreOptions();
    };

    const handleChildClick = childFunc => {
        closeMoreOptions();
        childFunc();
    };

    const renderItems = (item, i) => {
        if (item.onClick === null) return <div key={i}>{item.title}</div>;
        else
            return (
                <MenuItem
                    onClick={!isMobile ? handleChildClick(item.onClick): () => {}}
                    onTouchEnd={isMobile ? (e) => {e.stopPropagation(); e.preventDefault(); handleChildClick(item.onClick)} : () => {}}
                    key={i}
                    disableRipple
                    className="DropDownItem"
                >
                    {item.title}
                </MenuItem>
            );
    };

    return (
        <Menu
            PaperProps={{
                className: 'DropDownContainer',
                style: dropDownContainerStyle(margin, size),
            }}
            MenuListProps={{ className: 'DropDownList', style: dropDownListStyle }}
            open={isMoreOptions}
            onClose={handleOptionsClose}
            onContextMenu={e => {
                e.preventDefault();
                handleOptionsClose();
            }}
            anchorReference={anchorMouse ? 'anchorPosition' : 'anchorEl'}
            anchorEl={anchorEl ? renderAnchor() : () => {}}
            anchorPosition={anchorMouse ? renderAnchor() : null}
            anchorOrigin={{
                vertical: 'bottom',
                horizontal: horizontalPosition,
            }}
            transformOrigin={{
                vertical: 'top',
                horizontal: horizontalPosition,
            }}
            transitionDuration={{ enter: 300, exit: 0 }}
            autoFocus={false}
        >
            {subTitleList.length > 0
                ? subTitleList.map((subTitle, i) => {
                      return (
                          <div key={i} className="DropDownSubItem">
                              <div className="Caption2 DropDownSubTitle">{subTitle}</div>
                              {childNodes[i].map((childNode, i) => renderItems(childNode, i))}
                              {i === subTitleList.length - 1 ? '' : <hr />}
                          </div>
                      );
                  })
                : childNodes.map((node, i) => renderItems(node, i))}
        </Menu>
    );
};

export default OptionDropDown;
