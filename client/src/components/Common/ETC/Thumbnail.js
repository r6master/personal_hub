import React, { useState } from 'react';
import EmptyImage from '../Icon/EmptyImage.svg';

const Thumbnail = ({ url, blob, type }) => {
    const [src, setSrc] = useState(EmptyImage);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [error, setError] = useState(false);

    React.useEffect(() => {
        if (blob) {
            setSrc(URL.createObjectURL(blob));
        } else if (url) {
            setSrc(url);
        } else {
            setSrc(EmptyImage);
        }
    }, [url, blob]);

    const handleImageLoad = () => {
        setImageLoaded(true);
    };

    const handleImageError = (event) => {
        console.error('Failed to load the image.');
        setError(true);
        setSrc(EmptyImage);
    };

    return (
        <img 
            className={type === 'logo' ? 'Thumbnail Logo' : 'Thumbnail'}
            src={src} 
            alt="Thumbnail" 
            onLoad={handleImageLoad} 
            onError={handleImageError} />
    );
};

export default Thumbnail;
