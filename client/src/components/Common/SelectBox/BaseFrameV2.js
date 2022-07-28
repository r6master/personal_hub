import * as React from 'react';
import '../Style/Common.css';
import * as ColorTypes from '../Style/ColorType';
import ChevronDownIcon from '../Icon/ChevronDown';

const BaseFrame = props => {
    const { title, item, icon, activateOption, onClick, optionType, width, height, disabled } =
        props;

    const [isContentOption, setIsContentOption] = React.useState(false);
    const [isOpen, setIsOpen] = React.useState(false);
    const [label, setLabel] = React.useState(false);
    const ref = React.useRef(null);

    React.useEffect(() => {
        setLabel(title);
    }, []);

    const handleChangeSelect = value => {
        setLabel(value);
        setIsOpen(!isOpen);
    };

    const changeButtonCSS = () =>{
        let result = 'SelectBox';
        if(isOpen){
            result = result + ' On'
        }
        if(title !== label){
            result = result + ' Selected'
        }
        return result
    }

    return (
        <section className="SelectBoxBaseFrame">
            <button
                className={changeButtonCSS()}
                onClick={() => {
                    setIsContentOption(!isContentOption);
                    setIsOpen(!isOpen);
                }}
                ref={ref}
            >
                <label>{label}</label>
                <div className={isContentOption ? 'DropDownOn' : 'DropDownOff'}>
                    <ChevronDownIcon size={6} />
                </div>
            </button>
            {isOpen && (
                <div className={'DropDownOption'}>
                    {item &&
                        item.map(element => {
                            return (
                                <div
                                    className="Item"
                                    style={ref && ref.current && { width: ref.current.clientWidth }}
                                    onClick={() => handleChangeSelect(element.name)}
                                >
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
