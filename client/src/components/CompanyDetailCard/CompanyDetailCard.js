import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import {
  Avatar,
  Button,
  Card,
  Form,
  Input,
  Popconfirm,
  Upload,
  notification,
} from 'antd';
import Loader from '../Loader';
import DeleteCompanyModal from '../Modals/DeleteCompanyModal';
import { authorizeRequest, fetchToken } from '../../utils/token';
import { getBase64Async } from '../../utils/getBase64Async';
import {
  changeCompanyLogoUrl,
  deleteCompanyLogoUrl,
  fetchCompanyData,
  fetchCompanyList,
  resetCompanyData,
} from '../../actions';
import styles from './CompanyDetailCard.module.css';

const { TextArea } = Input;

const style = {
  height: '85%',
  overflowY: 'scroll',
  overflowWrap: 'break-word',
};

class CompanyDetailCard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      attach: [],
      deleteModalVisible: false,
      isHovering: false,
      isModifying: false,
      isSubmitting: false,
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
    this.handleUploadChange = this.handleUploadChange.bind(this);
    this.handleEdit = this.handleEdit.bind(this);
    this.handleEditCancel = this.handleEditCancel.bind(this);
    this.handleDeleteModalView = this.handleDeleteModalView.bind(this);
    this.handleMouseEnter = this.handleMouseEnter.bind(this);
    this.handleMouseLeave = this.handleMouseLeave.bind(this);
    this.handlePopconfirm = this.handlePopconfirm.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.company.data.id !== this.props.company.data.id)
      this.setState({ attach: [], isModifying: false });
    if (prevProps.filtered_company_id !== this.props.filtered_company_id)
      this.props.resetCompanyData();
  }

  componentWillUnmount() {
    this.props.resetCompanyData();
  }

  async handleUploadChange({ fileList }) {
    const { id, logo_url } = this.props.company.data;
    const file = fileList.slice(-1);
    try {
      const blob = await getBase64Async(file[0].originFileObj);
      const request = await axios.put(
        '/api/company_logo',
        { id, blob, logo_url, name: file[0].name, type: file[0].type },
        authorizeRequest()
      );
      await this.props.changeCompanyLogoUrl(request.data);
      notification.success({
        message: 'Company logo has been successfully updated',
      });
    } catch (error) {
      notification.error({ message: 'Company logo could not be updated' });
    }

    this.setState({ isModifying: false });
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const { id, name } = this.props.company.data;
        const { company_id, is_system_admin } = this.props.current_user.data;
        const formData = {
          ...value,
          name,
          company_id: id,
        };

        try {
          await axios.put('/api/company', formData, authorizeRequest());
          if (is_system_admin) this.props.fetchCompanyList();
          else this.props.fetchCompanyData(company_id);
          notification.success({ message: 'Company info has been modified' });
        } catch (error) {
          notification.error({ message: 'Company info could not be modified' });
        }

        this.setState({ isModifying: false, isSubmitting: false });
      }
    });
  }

  handleOnOk() {
    this.setState({ deleteModalVisible: false });
  }

  handleOnCancel() {
    this.setState({ deleteModalVisible: false });
  }

  handleEdit() {
    this.setState({ isModifying: true });
  }

  handleEditCancel() {
    this.setState({ isModifying: false });
    this.props.form.resetFields();
  }

  handleDeleteModalView() {
    this.setState({ deleteModalVisible: true });
  }

  handleMouseEnter() {
    this.setState({ isHovering: true });
  }

  handleMouseLeave() {
    this.setState({ isHovering: false });
  }

  async handlePopconfirm() {
    const { data } = this.props.company;
    try {
      await axios.delete('/api/company_logo', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { id: data.id, logo_url: data.logo_url },
      });
      await this.props.deleteCompanyLogoUrl();
      notification.success({
        message: 'Company logo has been successfully removed',
      });
    } catch (err) {
      notification.error({ message: 'Company logo could not be removed' });
    }
    this.setState({ isModifying: false });
  }

  renderLoading() {
    return <Loader delay={1000} height='100%' tip='' />;
  }

  renderDefaultMessage() {
    return <p>Select a row for detail</p>;
  }

  renderCompanyDetail() {
    const { data } = this.props.company;
    const { getFieldDecorator } = this.props.form;
    return (
      <Form onSubmit={this.handleFormSubmit}>
        <div className={styles.LogoContainer}>
          <Avatar
            className={styles.CompanyLogo}
            icon='picture'
            onMouseEnter={this.handleMouseEnter}
            onMouseLeave={this.handleMouseLeave}
            size={180}
            src={`/${data.logo_url}`}
          />
          {this.state.isModifying && (
            <div
              className={`${
                this.state.isHovering ? styles.Dimmer : styles.Hidden
              }`}
              onMouseEnter={this.handleMouseEnter}
              onMouseLeave={this.handleMouseLeave}
            >
              <div className={styles.UploadBtnContainer}>
                <Upload
                  action='/api/company_logo'
                  beforeUpload={() => false}
                  onChange={this.handleUploadChange}
                  showUploadList={false}
                >
                  <Button
                    disabled={!this.state.isModifying}
                    icon='camera'
                    shape='circle'
                    type='primary'
                  />
                </Upload>
                <Popconfirm
                  placement='top'
                  title={`Are you sure you want to remove your company's logo?`}
                  onConfirm={this.handlePopconfirm}
                  okText='Yes'
                  cancelText='No'
                >
                  <Button icon='delete' shape='circle' type='danger' />
                </Popconfirm>
              </div>
            </div>
          )}
        </div>
        <Form.Item label='Name'>
          <Input
            disabled
            autoComplete='off'
            className={styles.Input}
            type='text'
            value={data.name}
          />
        </Form.Item>
        <Form.Item label='Description'>
          {getFieldDecorator('description', {
            initialValue: data.description,
          })(
            <TextArea
              autoSize
              autoComplete='off'
              className={styles.Input}
              disabled={!this.state.isModifying}
              type='text'
            />
          )}
        </Form.Item>
        <Form.Item label='Domain'>
          {data.domain.every(({ name }) => name) ? (
            <ul>
              {data.domain.map(({ name }, index) => (
                <li key={index}>{name}</li>
              ))}
            </ul>
          ) : (
            'N/A'
          )}
        </Form.Item>
      </Form>
    );
  }

  renderBtns() {
    return (
      <div className={styles.BtnsContainer}>
        {this.state.isModifying ? (
          <Button
            block
            className={styles.Button}
            disabled={
              !this.props.form.isFieldsTouched() &&
              !this.state.isResourceGroupChanged
            }
            htmlType='submit'
            icon='save'
            loading={this.state.isSubmitting}
            type='primary'
            onClick={this.handleFormSubmit}
          >
            Save
          </Button>
        ) : (
          <Button
            block
            className={styles.Button}
            icon='edit'
            type='primary'
            onClick={this.handleEdit}
          >
            Edit
          </Button>
        )}
        {(this.props.current_user.data.is_system_admin ||
          this.props.current_user.data.permissions.includes(16)) && (
          <React.Fragment>
            {this.state.isModifying ? (
              <Button
                block
                className={styles.Button}
                icon='close'
                onClick={this.handleEditCancel}
              >
                Cancel
              </Button>
            ) : (
              <Button
                block
                className={styles.Button}
                icon='delete'
                type='danger'
                onClick={this.handleDeleteModalView}
              >
                Delete
              </Button>
            )}
          </React.Fragment>
        )}
      </div>
    );
  }

  render() {
    const { data, is_fetching } = this.props.company;
    return (
      <React.Fragment>
        <Card bodyStyle={style} className={styles.DetailCard} title='Detail'>
          {is_fetching && this.renderLoading()}
          {!is_fetching && !data.id && this.renderDefaultMessage()}
          {!is_fetching && data.id && this.renderCompanyDetail()}
          {!is_fetching && data.id && this.renderBtns()}
        </Card>
        <DeleteCompanyModal
          onCancel={this.handleOnCancel}
          onOk={this.handleOnOk}
          visible={this.state.deleteModalVisible}
        />
      </React.Fragment>
    );
  }
}

function mapStateToProps({ company, current_user, filtered_company_id }) {
  return {
    company,
    current_user,
    filtered_company_id,
  };
}

export default withRouter(
  connect(mapStateToProps, {
    changeCompanyLogoUrl,
    deleteCompanyLogoUrl,
    fetchCompanyData,
    fetchCompanyList,
    resetCompanyData,
  })(Form.create({ name: 'modify-company' })(CompanyDetailCard))
);
