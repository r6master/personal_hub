import * as React from 'react';
import '../Style/Common.css';
import ChevronDownIcon from '../Icon/ChevronDown';
import OptionDropDown from '../ETC/OptionDropDown';
import StyledTooltipItem from '../ETC/StyledTooltipItem';

const buttonStylesSmall = {
    minWidth:'unset',
    padding:'0 0 0 4px',
    height:'30px'
}

const BaseFrame = props => {
    // size = 'small'
    const { title, item, onChange, color, value, isRefresh, isHideAll, disabled, width, size } = props;

    const [isContentOption, setIsContentOption] = React.useState(false);
    const [isOpen, setIsOpen] = React.useState(false);
    const [selectionItem, setSelectionItem] = React.useState({});
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [isExceptAllType, setIsExceptAllType] = React.useState(false);
    const [isDisabled, setIsDisabled] = React.useState(false);

    React.useEffect(() => {
        if (isHideAll) setIsExceptAllType(true);
        return () => {
            setSelectionItem({});
        };
    }, []);

    React.useEffect(() => {
        if (disabled) setIsDisabled(true)
        else setIsDisabled(false);
    }, [disabled])

    React.useEffect(() => {
        setSelectionItem({});
    }, [isRefresh]);

    React.useEffect(() => {
        if (value) setSelectionItem(value);
    }, [item, value]);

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

        if (!isExceptAllType) {
            result.push(
                {
                    title: <label className="Label_L3 FilterDefaultValue">All {title}</label>,
                    onClick: () => {
                        setSelectionItem({});
                        if (onChange) onChange({});
                    },
                },
            );
        }
        for (let i = 0; i < item.length; i++) {
            result.push({
                title: (
                    <StyledTooltipItem value={item[i].name} className="Body1 SelectBoxItem " width={(width-20) + 'px' }/>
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
                style={size === 'small' ? buttonStylesSmall : null}
                onClick={() => {
                    setIsContentOption(!isContentOption);
                    setIsOpen(!isOpen);
                }}
                disabled={isDisabled}
            >
                <label className={size === "small" ? "ButtonTextSmall" : "ButtonText4"} style={color ? { color: color } : null}>
                    {selectionItem && selectionItem.name ? selectionItem.name : title}
                </label>
                <div className={isContentOption ? 'DropDownOn' : 'DropDownOff'}>
                    <ChevronDownIcon color={isDisabled ? "#B8BEC5" : "#28293D"} />
                </div>
            </button>
            {item && (
                <OptionDropDown
                    isMoreOptions={isOpen}
                    closeMoreOptions={handleClose}
                    anchorEl={anchorEl}
                    childNodes={renderOptions()}
                    width={width ? width : "139px"}
                    margin="8px 0px 0px 0px"
                    horizontalBoxPosition="left"
                />
            )}
        </section>
    );
};

export default BaseFrame;
