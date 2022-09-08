import React from 'react';
import ReactAudioPlayer from 'react-audio-player';
// import WarningIcon from '../Common/Icon/Warning';
import WarningIcon from '@mui/icons-material/Warning';
const style = { width: '100%', height: '100%', objectFit: 'contain' };

const warningStyle = {
    display: 'flex',
    alighnItems: 'center',
    margin: '2rem',
};

const handleImageError = e => {
    // 원본 이미지 파일이 없을시 디폴트 이미지 로고 출력
    e.target.onerror = null;
    e.target.src = '/icon/image.png';
};

const Preview = ({ type, url, width }) => {
    const src = url.includes('data:') ? url : `${url}`;
    if (type.includes('image')) {
        return <img alt="attachment" onError={handleImageError} src={src} style={style} />;
    }

    if (type.includes('video')) {
        return (
            <video controls autoPlay={false} style={{ width }}>
                <source src={src} type="video/mp4" />
            </video>
        );
    }

    if (type.includes('audio')) {
        return <ReactAudioPlayer controls src={src} />;
    }

    return (
        <span style={warningStyle}>
            <WarningIcon /> &nbsp; Preview is not supported for this type of file
        </span>
    );
};

export default Preview;
