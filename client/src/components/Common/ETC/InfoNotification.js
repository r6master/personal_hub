import * as React from 'react';
import '../Style/Common.css';

const InfoNotification = props => {
    const { value, isOpen } = props;
    const ref = React.useRef(null);
    const [isShow, setIsShow] = React.useState(false);

    React.useEffect(() => {
        setIsShow(isOpen);
    }, [isOpen]);

    return (
        <div
            ref={ref}
            className={
                isShow
                    ? 'InfoNotification Body1 Show'
                    : value
                    ? 'InfoNotification Body1 Hide'
                    : 'InfoNotification Body1'
            }
        >
            {value}
        </div>
    );
};

export default InfoNotification;
