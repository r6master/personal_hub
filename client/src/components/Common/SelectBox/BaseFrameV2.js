import * as React from 'react';
import '../Style/Common.css';
import ChevronDownIcon from '../Icon/ChevronDown';
import SearchClearButton from '../Button/SearchClear';

const BaseFrame = props => {
    const { title, item, onChange, borderRadius, color, value } = props;

    const [isContentOption, setIsContentOption] = React.useState(false);
    const [isOpen, setIsOpen] = React.useState(false);
    const [selectionItem, setSelectionItem] = React.useState({});
    const ref = React.useRef(null);

    React.useEffect(() => {
        return () => {
            setSelectionItem({});
        };
    }, []);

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
        if (selectionItem.name && title !== selectionItem.name) {
            result = result + ' Selected';
        }
        return result;
    };

    return (
        <section className="SelectBoxBaseFrame">
            <button
                className={changeButtonCSS()}
                style={borderRadius ? { 'border-radius': borderRadius + 'px' } : null}
                onClick={() => {
                    setIsContentOption(!isContentOption);
                    setIsOpen(!isOpen);
                }}
                ref={ref}
            >
                <label className="ButtonText4" style={color ? { color: color } : null}>
                    {selectionItem.name ? selectionItem.name.toLowerCase() : title}
                </label>
                {!selectionItem.name ? (
                    <div className={isContentOption ? 'DropDownOn' : 'DropDownOff'}>
                        <ChevronDownIcon color={color ? color : null} />
                    </div>
                ) : (
                    <SearchClearButton
                        onClick={e => {
                            e.stopPropagation();
                            setSelectionItem({});

                            if (onChange) onChange({});
                        }}
                    />
                )}
            </button>
            {isOpen && (
                <div className={'DropDownOption'}>
                    {item &&
                        item.map((element,i) => {
                            return (
                                <div
                                    key={i}
                                    className="Item"
                                    style={ref && ref.current && { width: ref.current.clientWidth }}
                                    onClick={() => {
                                        setIsContentOption(!isContentOption);
                                        handleChangeSelect(element);
                                    }}
                                >
                                    <label className="ButtonText4">{element.name.toLowerCase()}</label>
                                </div>
                            );
                        })}
                </div>
            )}
        </section>
    );
};

export default BaseFrame;
