import React from 'react';
import BaseFrameModal from '../../Common/Modal/BaseFrame';
import ButtonBaseFrame from '../../Common/Button/BaseFrame';
import 'cropperjs/dist/cropper.css';
import Cropper from 'react-cropper';
import { useSelector } from 'react-redux';

const LogoEditorModal = props => {
    const { isOpen, onClose, onChangeThumbnail, currentLogo } = props;
    const [logo, setLogo] = React.useState();
    const [cropData, setCropData] = React.useState('#');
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
            cropper.getCroppedCanvas().toBlob(blob => {
                onChangeThumbnail(blob);
            });

            onClose();
        }
    };

    const renderContents = (
        <div className="EditorContainer">
            <div className="leftSide" style={{ width: '55%' }}>
                <Cropper
                    style={{ height: 400, width: '100%' }}
                    zoomTo={0.1}
                    initialAspectRatio={1}
                    preview=".imgPreview"
                    src={logo}
                    viewMode={1}
                    minCropBoxHeight={10}
                    minCropBoxWidth={10}
                    background={false}
                    responsive={true}
                    checkCrossOrigin={false}
                    autoCropArea={1}
                    // checkOrientation={false} // https://github.com/fengyuanchen/cropperjs/issues/671
                    onInitialized={instance => {
                        setCropper(instance);
                    }}
                    guides={true}
                />
            </div>
            <div className="rightSide" style={{ width: '45%' }}>
                <div
                    className="previewContainer"
                    style={{ width: '100%', float: 'right', height: '300px' }}
                >
                    <div
                        className="imgPreview"
                        style={{ width: '100%', float: 'left', height: '300px' }}
                    />
                </div>

                {/* <ButtonBaseFrame
                    title="Confirm"
                    isLoading={false}
                    onClick={getCropData}
                    baseColor="#3E7BFA"
                    width="1rem"
                    height="30px"
                    fontSize="0.8rem"
                /> */}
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
