import React from 'react';
import BaseFrameModal from '../../Common/Modal/BaseFrame';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import Cropper from 'react-cropper';
import 'cropperjs/dist/cropper.css';

const LogoEditorModal = props => {
    const { isOpen, onClose, onChangeThumbnail, currentLogo } = props;
    const [logo, setLogo] = React.useState();
    const [cropper, setCropper] = React.useState();

    React.useEffect(() => {
        setLogo(currentLogo);
    }, [currentLogo]);

    const handleLogoChange = e => {
        e.preventDefault();
        let files;
        if (e.dataTransfer) {
            files = e.dataTransfer.files;
        } else if (e.target) {
            files = e.target.files;
        }
        const reader = new FileReader();
        reader.onload = () => {
            setLogo(reader.result);
        };
        reader.readAsDataURL(files[0]);
    };

    const getCropData = () => {
        if (typeof cropper !== 'undefined') {
            // cropper.image.setAttribute('crossorigin', 'anonymous');
            // cropper.image.crossOrigin = 'anonymous';
            cropper.getCroppedCanvas().toBlob(blob => {
                onChangeThumbnail(blob);
            });

            onClose();
        }
    };

    const renderContents = (
        <div className="EditorContainer">
            <div className="leftSide" style={{ width: '55%' }}>
                <label className="Body_16pt">Origin Image</label>
                <Cropper
                    style={{ height: 400, width: '100%', border: '1px solid darkgrey' }}
                    preview=".imgPreview"
                    src={logo}
                    viewMode={1}
                    minCropBoxHeight={10}
                    minCropBoxWidth={10}
                    aspectRatio={3.3 / 1}
                    background={false}
                    responsive={true}
                    checkCrossOrigin={false}
                    autoCropArea={1}
                    crossOrigin="anonymous"
                    onInitialized={instance => {
                        setCropper(instance);
                    }}
                    guides={true}
                    checkOrientation={false}
                />
            </div>
            <div className="rightSide" style={{ width: '45%' }}>
                <label className="Body_16pt">Preview</label>
                <div className="imgPreview" />
            </div>
        </div>
    );

    const renderAction = (
        <div className="EditorModalAction">
            <label className="inputFileButton" htmlFor="input-file">
                Change
            </label>
            <input
                type="file"
                id="input-file"
                style={{ display: 'none' }}
                onChange={handleLogoChange}
                accept="image/*"
            />
            <div style={{ gap: '0.3rem', display: 'flex' }}>
                <ButtonBaseFrame
                    title="Confirm"
                    isLoading={false}
                    onClick={getCropData}
                    baseColor="#3E7BFA"
                    width="1rem"
                    height="30px"
                    fontSize="0.8rem"
                />
                <ButtonBaseFrame
                    title="Cancel"
                    isLoading={false}
                    onClick={onClose}
                    baseColor="#8F90A6"
                    width="1rem"
                    height="30px"
                    fontSize="0.8rem"
                />
            </div>
        </div>
    );

    return (
        <BaseFrameModal
            isClose={true}
            title="Edit Company Logo"
            isOpen={isOpen}
            onClick={onClose}
            contents={renderContents}
            action={renderAction}
            width="650px"
        />
    );
};

export default LogoEditorModal;
