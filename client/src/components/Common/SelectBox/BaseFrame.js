/* eslint-disable */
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
    const [isOption, setIsOption] = React.useState(false);
    const [defaultWidth, setDefaultWidth] = React.useState('auto');
    const [defaultHeight, setDefaultHeight] = React.useState('2rem');
    const ref = React.useRef(null);

    React.useEffect(() => {
        if (width) {
            setDefaultWidth(width);
        }

        if (height) {
            setDefaultHeight(height);
        }
        const body = document.querySelector('body');
        body.addEventListener('click', e => {
            try {
                if (
                    e.target.className !== 'ComboTouchFrame' &&
                    ref.current?.className === 'selectActivate'
                ) {
                    setIsOption(false);
                }
            } catch (ex) {
                if (process.env.REACT_APP_START_TYPE === 'development') {
                    console.log('[ERROR]' + ex.message);
                }
            }
        });
        return () => {};
    }, []);

    const handleClick = () => {
        let result = isOption;
        if (isOption) {
            result = false;
        } else {
            result = true;
        }
        setIsOption(result);
    };

    const handleClickOption = prop => event => {
        onClick(prop, event.target.getAttribute('value'));
        setIsOption(false);
    };

    const isActivated = () => {
        if (isOption) return 'selectActivate';

        return 'select';
    };

    const isDisabled = () => {
        if (disabled) return 'SelectDisabled';
        return '';
    };

    return (
        <section className="ComboBaseFrame">
            <div
                disabled={disabled}
                className={`${isActivated()} ${isDisabled()}`}
                style={{ width: defaultWidth, height: defaultHeight }}
                ref={ref}
            >
                <div className="ComboTouchFrame" onClick={handleClick}></div>
                {icon}
                <div disabled={disabled} className="text">
                    {isTitle ? title : item.find(element => element.type === activateOption)?.name}
                </div>
                <ul className="option-list">
                    {item.map(element => (
                        <li
                            key={element.type}
                            className={
                                activateOption === element.type ? 'optionActivate' : 'option'
                            }
                            value={element.type}
                            name={element.name}
                            onClick={handleClickOption(optionType)}
                        >
                            {element.name}
                        </li>
                    ))}
                </ul>
                <div className="ExpandButton">
                    <ChevronDownIcon
                        size={15}
                        color={isOption ? ColorTypes.MAINBLUE : ColorTypes.SELECT_GRAY}
                    />
                </div>
            </div>
        </section>
    );
};

export default BaseFrame;
