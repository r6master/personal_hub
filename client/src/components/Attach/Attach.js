import React, { useState, useEffect } from 'react';
import styles from './Attach.module.css';
import AttachModal from './AttachModal';

function Attach(props) {
    const { thumbnail_url, title, url, children } = props;

    const [isVisible, setIsVisible] = useState(false);
    const [src, setSrc] = useState('');
    const [type, setType] = useState('');

    useEffect(() => {
        if (url && props.type) {
            const src = url.includes('data:') ? url : `${url}`;

            const getFileType = fileType => {
                if (fileType.includes('image')) return 'image';
                if (fileType.includes('pdf')) return 'pdf';
                if (fileType.includes('GUIDE')) return 'model';
                if (fileType.includes('model')) return 'model';
                if (fileType.includes('ar')) return 'model';
                if (fileType.includes('video')) return 'video';
                if (fileType.includes('audio')) return 'audio';
                return 'etc';
            };

            setSrc(src);
            setType(getFileType(props.type));
        }
    }, []);

    const handleOnCancel = () => {
        setIsVisible(false);
    };

    const renderAttachPreview = () => {
        const props = {
            className: styles.Attach,
            onClick: () => setIsVisible(true),
        };

        if (thumbnail_url) {
            return <img {...props} alt="attachment" src={`${thumbnail_url}`} />;
        }

        if (type === 'image') {
            return <img {...props} alt="attachment" src={src} />;
        }

        return <img {...props} alt="attachment" src={`/icon/${type}.png`} />;
    };

    return (
        <div className={styles.AttachCard}>
            <div className="PreviewContainer">{renderAttachPreview()}</div>
            {children}
            <AttachModal
                handleOnCancel={handleOnCancel}
                isVisible={isVisible}
                thumbnail_url={thumbnail_url}
                type={type}
                url={url}
            />
        </div>
    );
}

export default Attach;
