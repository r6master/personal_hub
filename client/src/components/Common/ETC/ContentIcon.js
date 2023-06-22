import React from 'react';
import '../Style/Common.css';
import ImageIcon from '../Icon/Image';
import Model3DIcon from '../Icon/Model3D';
import PdfIcon from '../Icon/Pdf';
import VideoIcon from '../Icon/Video';
import DocumentIcon from '../Icon/Document';
import BundleIcon from '../Icon/Bundle';
import CameraRedIcon from '../Icon/CameraRed';
import QuickCaptureIcon from '../Icon/QuickCaptureContent'
import * as types from '../../Space/type';

const ContentIcon = ({ type, size }) => {
    switch (type) {
        case types.MODEL_TOOL:
            return <Model3DIcon size={size} />;
        case types.PDF_TOOL:
            return <PdfIcon size={size} />;
        case types.IMAGE_TOOL:
            return <ImageIcon size={size} />;
        case types.VIDEO_TOOL:
            return <VideoIcon size={size} />;
        case types.PROCEDURE_TOOL:
            return <DocumentIcon size={size} />;
        case types.BUNDLE_TOOL:
            return <BundleIcon size={size} />;
        case types.AR_CAM_TOOL:
            return <CameraRedIcon size={size} />;
        case types.SCREEN_SHARE_TOOL:
            return <CameraRedIcon size={size} />;
        case types.QUICK_CAPTURE_TOOL:
            return <QuickCaptureIcon size={size} />;
        case types.QUICK_NOTE_TOOL:
            return <QuickCaptureIcon size={size} />;    
        default:
            return <div style={{ width: '36px', height: '36px' }}></div>;
    }
};

export default ContentIcon;
