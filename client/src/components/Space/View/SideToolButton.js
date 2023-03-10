import React from 'react';

function SideToolButton(props) {
    const { onClick, icon, isActive, activeColor, disabled } = props;
    React.useEffect(() => {
        console.log(disabled);
    }, [disabled]);

    return (
        <div
            className={'ControlButton'}
            style={{
                backgroundColor: isActive ? activeColor : null,
                pointerEvents: disabled ? 'none' : 'unset',
            }}
            onClick={onClick}
        >
            {icon}
        </div>
    );
}

export default SideToolButton;
