import * as React from 'react';
import '../Style/Common.css';

const InfoNotification = props => {
    const { value, isOpen } = props;
    const ref = React.useRef(null);

    React.useEffect(() => {
        if (isOpen && ref.current) showNotification();
        return () => {};
    }, [isOpen]);

    const showNotification = () => {
        ref.current.classList.add('Show');
        setTimeout(() => {
            ref.current.classList.remove('Show');
            ref.current.classList.add('Hide');
        }, 3000);
    };
    return (
        <div ref={ref} className="InfoNotification">
            {value}
        </div>
    );
};

export default InfoNotification;
