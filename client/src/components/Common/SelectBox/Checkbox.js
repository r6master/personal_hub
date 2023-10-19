import * as React from 'react';
import '../Style/Checkbox.css';

const Checkbox = props => {
    const {id, children, disabled, checked, onChange, optionType } = props;

    const handleChange = prop => event => {
        onChange(prop, event.target.getAttribute('id'));
    };

    return (
        <label>
            <input
                id={id}
                className="Checkbox"
                type="checkbox"
                disabled={disabled}
                checked={checked}
                onChange={handleChange(optionType)}
            />
            {children}
        </label>
    );
}

export default Checkbox;
