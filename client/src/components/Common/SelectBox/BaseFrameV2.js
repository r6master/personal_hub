import * as React from 'react';
import '../Style/Common.css';
import ChevronDownIcon from '../Icon/ChevronDown';
import SearchClearButton from '../Button/SearchClear';
import OptionDropDown from '../ETC/OptionDropDown';

const BaseFrame = props => {
    const {
        title,
        item,
        onChange,
        borderRadius,
        color,
        value,
        arrowColor,
        arrowClickColor,
        clear,
        isRefresh
    } = props;

    const [isContentOption, setIsContentOption] = React.useState(false);
    const [isOpen, setIsOpen] = React.useState(false);
    const [selectionItem, setSelectionItem] = React.useState({});
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [isClear, setIsClear] = React.useState(true);

    let arrowDefaultColor = '#9E9EA7';
    let arrowClickDefaultColor = '#FFFFFF';

    React.useEffect(() => {
        if (arrowColor) arrowDefaultColor = arrowColor;
        if (arrowClickColor) arrowClickDefaultColor = arrowClickColor;
        return () => {
            setSelectionItem({});
        };
    }, []);

    React.useEffect(() => {
        setSelectionItem({});
    }, [isRefresh]);

    React.useEffect(() => {
        setIsClear(clear);
    }, [clear]);

    React.useEffect(() => {
        if (value) setSelectionItem(item.find(element => element.type === value));
    }, [value]);

    const handleChangeSelect = value => {
        setSelectionItem(value);
        setIsOpen(!isOpen);
        if (onChange) onChange(value);
    };

    const changeButtonCSS = () => {
        let result = 'SelectBox';
        if (isOpen) {
            result = result + ' On';
        }
        if (selectionItem.name && title !== selectionItem.name && isClear !== false) {
            result = result + ' Selected';
        }
        return result;
    };

    const handleClick = element => {
        setIsContentOption(!isContentOption);
        handleChangeSelect(element);
    };

    const handleClose = () => {
        setIsOpen(!isOpen);
        setIsContentOption(!isContentOption);
    };

    const renderOptions = () => {
        if (!item) return;

        let result = [];
        for (let i = 0; i < item.length; i++) {
            result.push({
                title: (
                    <div key={i}>
                        <label className="Body1">{item[i].name}</label>
                    </div>
                ),
                onClick: () => handleClick(item[i]),
            });
        }
        return result;
    };

    return (
        <section
            className="SelectBoxBaseFrame"
            onClick={e => {
                setAnchorEl(e.currentTarget);
            }}
        >
            <button
                className={changeButtonCSS()}
                style={{ borderRadius: borderRadius ? borderRadius : '' }}
                onClick={() => {
                    setIsContentOption(!isContentOption);
                    setIsOpen(!isOpen);
                }}
            >
                <label className="ButtonText4" style={color ? { color: color } : null}>
                    {selectionItem.name ? selectionItem.name : title}
                </label>
                {!selectionItem.name ? (
                    <div className={isContentOption ? 'DropDownOn' : 'DropDownOff'}>
                        <ChevronDownIcon
                            color={isContentOption ? arrowClickDefaultColor : arrowDefaultColor}
                        />
                    </div>
                ) : isClear === false ? (
                    <div className={isContentOption ? 'DropDownOn' : 'DropDownOff'}>
                        <ChevronDownIcon
                            color={isContentOption ? arrowClickDefaultColor : arrowDefaultColor}
                        />
                    </div>
                ) : (
                    <SearchClearButton
                        size={16}
                        onClick={e => {
                            e.stopPropagation();
                            setSelectionItem({});

                            if (onChange) onChange({});
                        }}
                    />
                )}
            </button>
            {item && (
                <OptionDropDown
                    isMoreOptions={isOpen}
                    closeMoreOptions={handleClose}
                    anchorEl={anchorEl}
                    childNodes={renderOptions()}
                    width="139px"
                    margin="8px 0px 0px 0px"
                    horizontalBoxPosition="left"
                />
            )}
        </section>
    );
};

export default BaseFrame;
