import * as React from 'react';
import '../Style/Common.css';
import * as ColorTypes from '../Style/ColorType';
import ChevronDownIcon from '../Icon/ChevronDown';

const BaseFrame = props => {
    const {
        isTitle,
        title,
        item,
        icon,
        activateOption,
        onClick,
        optionType,
        width,
        height,
        disabled,
    } = props;

    const [isContentOption, setIsContentOption] = React.useState(false);
    const [isOpen, setIsOpen] = React.useState(false);

    return (
        <section className="SelectBoxBaseFrame">
            <button
                className="SelectBox"
                onClick={() => {
                    setIsContentOption(!isContentOption);
                    setIsOpen(!isOpen)
                }}
            >
                <label>{title}</label>
                <div className={isContentOption ? 'DropDownOn' : 'DropDownOff'}>
                    <ChevronDownIcon size={6} />
                </div>
            </button>
            {isOpen && (
                <div className={'DropDownOption'}>
                    {item &&
                        item.map(element => {
                            return (
                                <div className="Item">
                                    <label className="Body2">{element.name}</label>
                                </div>
                            );
                        })}
                </div>
            )}
        </section>
    );
};

export default BaseFrame;
