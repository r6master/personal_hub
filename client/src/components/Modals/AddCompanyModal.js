import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import AvatarEditor from 'react-avatar-editor';
import { Form, Modal, Input, notification, Typography } from 'antd';
import { fetchCompanyList, resetCompanyData } from '../../actions';
import { authorizeRequest } from '../../utils/token';
import styles from './Modals.module.css';
import IconButton from '@mui/material/IconButton';
import PhotoCamera from '@mui/icons-material/PhotoCamera';
import { styled } from '@mui/material/styles';

const { TextArea } = Input;
const { Text } = Typography;
const InputNone = styled('input')({
    display: 'none',
});

class AddCompanyModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            image: '',
            allowZoomOut: false,
            position: { x: 0.5, y: 0.5 },
            scale: 1,
            rotate: 0,
            borderRadius: 50,
            preview: null,
            width: 330,
            height: 330,
            isSubmitting: false,
            preview: null,
            selectedRoleCompany: null,
        };
        this.onFormSubmit = this.onFormSubmit.bind(this);
        this.onBeforeFileLoad = this.onBeforeFileLoad.bind(this);
        this.onCrop = this.onCrop.bind(this);
        this.onEditorClose = this.onEditorClose.bind(this);
        this.onOk = this.onOk.bind(this);
        this.onSelect = this.onSelect.bind(this);
        this.onFilterSelect = this.onFilterSelect.bind(this);
    }

    componentDidUpdate(prevProps) {
        if (prevProps.visible && !this.props.visible) this.setState({ preview: null });
    }

    onFormSubmit(e) {
        e.preventDefault();
        this.props.form.validateFields(async (err, value) => {
            if (!err) {
                this.setState({ isSubmitting: true });
                let formData;
                if (this.state.image) {
                    const img = this.editor.getImageScaledToCanvas().toDataURL();
                    formData = {
                        ...value,
                        blob: img,
                        selected_role_company: this.state.selectedRoleCompany,
                    };
                } else {
                    formData = {
                        ...value,
                        selected_role_company: this.state.selectedRoleCompany,
                    };
                }
                const request = await axios.post('/api/company', formData, authorizeRequest());

                const { is_success, message } = request.data;

                if (is_success) {
                    if (message.includes('Error')) {
                        this.setState({ isSubmitting: false });
                        return notification.warning({
                            message: 'Company with the same name already exists',
                        });
                    }

                    notification.success({ message: 'New company has been added' });
                    this.props.onOk();
                    this.props.resetCompanyData();
                    this.props.fetchCompanyList();
                } else {
                    notification.error({
                        message: 'Something went wrong!',
                        description: 'Company could not be added',
                    });
                    this.props.onCancel();
                }

                this.setState({ isSubmitting: false });
            }
        });
    }

    onEditorClose() {
        this.setState({ preview: null });
    }

    onCrop(preview) {
        this.setState({ preview });
    }

    onBeforeFileLoad(e) {
        const fileSizeInMb = e.target.files[0].size / 1024 / 1024;
        if (fileSizeInMb > 2) {
            notification.error({
                message: 'Image cannot be selected',
                description: 'Image size must be smaller than 2MB',
            });
            e.target.value = '';
        }
    }

    async onOk(e) {
        await this.onFormSubmit(e);
        this.props.onOk();
    }

    onSelect(id) {
        this.setState({ selectedRoleCompany: id });
    }

    onFilterSelect(value, option) {
        return option.key.toLowerCase().includes(value);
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
        const { getFieldDecorator, isFieldsTouched } = this.props.form;
        return (
            <Modal
                centered
                destroyOnClose
                title="Add Company"
                visible={this.props.visible}
                okButtonProps={{
                    icon: 'plus',
                    disabled: !isFieldsTouched(),
                    loading: this.state.isSubmitting,
                }}
                okText="Add"
                onCancel={this.props.onCancel}
                cancelButtonProps={{ icon: 'close' }}
                onOk={this.onOk}
            >
                <Form.Item label="Logo">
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
                            className="editor-canvas"
                        />
                    </div>
                    <label htmlFor="icon-button-file">
                        <InputNone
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
                </Form.Item>
                <Form.Item label="Name">
                    {getFieldDecorator('name', {
                        rules: [{ required: true, message: 'Company name is required' }],
                    })(
                        <Input
                            autoComplete="off"
                            autoFocus
                            className={styles.AddCompanyInput}
                            type="text"
                        />,
                    )}
                </Form.Item>
                <Form.Item label="Description">
                    {getFieldDecorator('description')(
                        <TextArea
                            autoComplete="off"
                            className={styles.AddCompanyInput}
                            type="text"
                        />,
                    )}
                </Form.Item>
                {/* <Form.Item label='Copy role from'>
          {getFieldDecorator('role', {
            initalValue: null,
          })(
            <Select
              showArrow
              showSearch
              className={styles.AddCompanyInput}
              filterOption={this.onFilterSelect}
              notFoundContent={null}
              placeholder='None'
              onSelect={this.onSelect}
            >
              <Option value={null}>None</Option>
              {this.props.companies.data.map(({ id, name }) => (
                <Option key={name} value={id}>
                  {name}
                </Option>
              ))}
            </Select>
          )}
        </Form.Item> */}
            </Modal>
        );
    }
}

function mapStateToProps({ companies, current_user }) {
    return {
        companies,
        current_user,
    };
}

export default connect(mapStateToProps, { fetchCompanyList, resetCompanyData })(
    Form.create({ name: 'modify-company' })(AddCompanyModal),
);
