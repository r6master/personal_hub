import * as React from 'react';
import BaseFrame from '../../../../Common/Modal/BaseFrame';
import CloudIcon from '../../../../Common/Icon/Cloud';
import * as ColorTypes from '../../../../Common/Style/ColorType';
import '../../../Style/Spaces.css';

import ContentsSearch from './ContentsSearch';

const ContentsSearchModal = props => {
    const { isOpen, onClose, onNotificationOpen, spaceID } = props;
    const [page, setPage] = React.useState(0);
    const loader = React.useRef(null);

    const handleCloseModal = () => {
        onClose();
    };

    const handleObserver = React.useCallback((entries, observer) => {
        const target = entries[0];
        if (target.isIntersecting) {
            setPage(prev => prev + 1);
            observer.observe(target.target);
        }
    }, []);

    React.useEffect(() => {
        let observer;
        let options = {
            root: null,
            rootMargin: '10px',
            threshold: 1.0,
        };
        if (loader.current) {
            observer = new IntersectionObserver(handleObserver, options);
            observer.observe(loader.current);
        }
        return () => observer && observer.disconnect();
    }, [loader]);

    return (
        <BaseFrame
            title={'Contents Search'}
            icon={<CloudIcon size={34} color={ColorTypes.MAINBLUE} />}
            isOpen={isOpen}
            onClick={handleCloseModal}
            contents={
                <>
                    <ContentsSearch
                        onNotificationOpen={onNotificationOpen}
                        spaceID={spaceID}
                        onClose={onClose}
                        page={page}
                    />
                    <div style={{ height: '10px' }} ref={loader} />
                </>
            }
            width={'759px'}
        />
    );
};

export default ContentsSearchModal;
