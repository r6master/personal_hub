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
  notification,
} from 'antd';
import Loader from '../Loader';
import AvatarEditorModal from '../Modals/AvatarEditorModal';
import DeleteCompanyModal from '../Modals/DeleteCompanyModal';
import { authorizeRequest, fetchToken } from '../../utils/token';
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
      isAvatarEditorModalVisible: false,
      isDeleteModalVisible: false,
      isHovering: false,
      isModifying: false,
      isSubmitting: false,
    };
    this.onSubmit = this.onSubmit.bind(this);
    this.onDeleteModalOk = this.onDeleteModalOk.bind(this);
    this.onDeleteModalCancel = this.onDeleteModalCancel.bind(this);
    this.onDeleteModalOpen = this.onDeleteModalOpen.bind(this);
    this.onImageUpload = this.onImageUpload.bind(this);
    this.onEdit = this.onEdit.bind(this);
    this.onEditCancel = this.onEditCancel.bind(this);
    this.onMouseEnter = this.onMouseEnter.bind(this);
    this.onMouseLeave = this.onMouseLeave.bind(this);
    this.onConfirm = this.onConfirm.bind(this);
    this.onLogoModalOpen = this.onLogoModalOpen.bind(this);
    this.onLogoModalClose = this.onLogoModalClose.bind(this);
    this.onLogoModalOk = this.onLogoModalOk.bind(this);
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

  async onImageUpload(blob) {
    const { id, logo_url } = this.props.company.data;
    try {
      const request = await axios.put(
        '/api/company_logo',
        { id, blob, logo_url },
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

  onSubmit(e) {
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

  onDeleteModalOk() {
    this.setState({ isDeleteModalVisible: false });
  }

  onDeleteModalCancel() {
    this.setState({ isDeleteModalVisible: false });
  }

  onEdit() {
    this.setState({ isModifying: true });
  }

  onEditCancel() {
    this.setState({ isModifying: false });
    this.props.form.resetFields();
  }

  onDeleteModalOpen() {
    this.setState({ isDeleteModalVisible: true });
  }

  onMouseEnter() {
    this.setState({ isHovering: true });
  }

  onMouseLeave() {
    this.setState({ isHovering: false });
  }

  async onConfirm() {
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

  onLogoModalOpen() {
    this.setState({ isAvatarEditorModalVisible: true });
  }

  onLogoModalClose() {
    this.setState({ isAvatarEditorModalVisible: false });
  }

  onLogoModalOk(blob) {
    this.onImageUpload(blob);
    this.onLogoModalClose();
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
      <Form onSubmit={this.onSubmit}>
        <div className={styles.LogoContainer}>
          <Avatar
            className={styles.CompanyLogo}
            icon='picture'
            onMouseEnter={this.onMouseEnter}
            onMouseLeave={this.onMouseLeave}
            size={180}
            src={`/${data.logo_url}`}
          />
          {this.state.isModifying && (
            <div
              className={`${
                this.state.isHovering ? styles.Dimmer : styles.Hidden
              }`}
              onMouseEnter={this.onMouseEnter}
              onMouseLeave={this.onMouseLeave}
            >
              <div className={styles.UploadBtnContainer}>
                <Button
                  disabled={!this.state.isModifying}
                  icon='camera'
                  shape='circle'
                  type='primary'
                  onClick={this.onLogoModalOpen}
                />
                <Popconfirm
                  placement='top'
                  title={`Are you sure you want to remove your company's logo?`}
                  onConfirm={this.onConfirm}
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
            onClick={this.onSubmit}
          >
            Save
          </Button>
        ) : (
          <Button
            block
            className={styles.Button}
            icon='edit'
            type='primary'
            onClick={this.onEdit}
          >
            Edit
          </Button>
        )}
        {(this.props.current_user.data.is_system_admin ||
          this.props.current_user.data.permissions.includes(
            '88be7a95-d7f0-4d0c-a1c8-2b4c30504f22'
          )) && (
          <React.Fragment>
            {this.state.isModifying ? (
              <Button
                block
                className={styles.Button}
                icon='close'
                onClick={this.onEditCancel}
              >
                Cancel
              </Button>
            ) : (
              <Button
                block
                className={styles.Button}
                icon='delete'
                type='danger'
                onClick={this.onDeleteModalOpen}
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
        <AvatarEditorModal
          onCancel={this.onLogoModalClose}
          onOk={this.onLogoModalOk}
          visible={this.state.isAvatarEditorModalVisible}
        />
        <DeleteCompanyModal
          onCancel={this.onDeleteModalCancel}
          onOk={this.onDeleteModalOk}
          visible={this.state.isDeleteModalVisible}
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
