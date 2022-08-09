import React, { Component } from 'react';
import AvatarEditor from 'react-avatar-editor';
import { Modal, Typography } from 'antd';
import { styled } from '@mui/material/styles';
import IconButton from '@mui/material/IconButton';
import PhotoCamera from '@mui/icons-material/PhotoCamera';

const Input = styled('input')({
    display: 'none',
});
const profileCancelButtonProps = { icon: 'close', type: 'danger' };
const profileOkButtonProps = { icon: 'check' };
const profileHiddenOkButtonProps = { style: { display: 'none' } };

const { Text } = Typography;

class AvatarEditorModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            // image: '',
            image: this.props.imgSrc,
            allowZoomOut: false,
            position: { x: 0.5, y: 0.5 },
            scale: 1,
            rotate: 0,
            borderRadius: 50,
            preview: null,
            width: 330,
            height: 330,
        };
        this.handleCancel = this.handleCancel.bind(this);
        this.handleOk = this.handleOk.bind(this);
    }

    componentDidMount() {
        console.log(this.props.imgSrc);
        this.setState({ image: this.props.imgSrc });
    }

    handleCancel() {
        this.props.onCancel();
        this.setState({ preview: null });
    }

    handleOk() {
        if (this.editor) {
            // This returns a HTMLCanvasElement, it can be made into a data URL or a blob,
            // drawn on another canvas, or added to the DOM.
            // this.editor.crossOrigin = 'anonymous';
            const img = this.editor.getImageScaledToCanvas().toDataURL();
            this.props.onOk(img);
        }
    }

    handleNewImage = e => {
        this.setState({ image: e.target.files[0] });
    };
    handleScale = e => {
        const scale = parseFloat(e.target.value);
        this.setState({ scale });
    };
    handlePositionChange = position => {
        this.setState({ position });
    };
    setEditorRef = editor => (this.editor = editor);

    render() {
        return (
            <Modal
                centered
                destroyOnClose
                closable={false}
                cancelText={this.state.image ? 'Cancel' : 'Close'}
                cancelButtonProps={profileCancelButtonProps}
                onCancel={this.handleCancel}
                okText="Select"
                onOk={this.handleOk}
                okButtonProps={this.state.image ? profileOkButtonProps : profileHiddenOkButtonProps}
                title="Select & Crop Image"
                visible={this.props.visible}
            >
                <div>
                    <div>
                        <AvatarEditor
                            ref={this.setEditorRef}
                            scale={parseFloat(this.state.scale)}
                            width={this.state.width}
                            height={this.state.height}
                            position={this.state.position}
                            onPositionChange={this.handlePositionChange}
                            rotate={parseFloat(this.state.rotate)}
                            borderRadius={this.state.width / (100 / this.state.borderRadius)}
                            image={this.state.image}
                            color={[255, 255, 255, 0.6]}
                            crossOrigin="anonymous"
                            className="editor-canvas"
                        />
                    </div>
                    <label htmlFor="icon-button-file">
                        <Input
                            accept="image/*"
                            id="icon-button-file"
                            type="file"
                            onChange={this.handleNewImage}
                        />
                        <IconButton color="primary" aria-label="upload picture" component="span">
                            <PhotoCamera />
                        </IconButton>
                    </label>
                    <Text>Zoom</Text>
                    <input
                        name="scale"
                        type="range"
                        onChange={this.handleScale}
                        min={this.state.allowZoomOut ? '0.1' : '1'}
                        max="2"
                        step="0.01"
                        defaultValue="1"
                    />
                </div>
            </Modal>
        );
    }
}

export default AvatarEditorModal;
