import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Divider, Form, Input, Popconfirm, Upload, message } from 'antd';
import Loader from '../Loader';
import DeleteCompanyModal from '../Modals/DeleteCompanyModal';
import { authorizeRequest, fetchToken } from '../../utils/token';
import { getBase64Async } from '../../utils/getBase64Async';
import { changeCompanyLogoUrl, deleteCompanyLogoUrl, fetchCompanyData, fetchCompanyList, resetCompanyData } from '../../actions';
import styles from './CompanyDetailCard.module.css';

const { TextArea } = Input;

class CompanyDetailCard extends Component {
  constructor(props) {
    super(props);
    this.state = {
      attach: [],
      deleteModalVisible: false,
      isModifying: false,
      isLogoChanged: false,
      isSubmitting: false,
      previewModalVisible: false,
      previewType: null,
      previewUrl: null
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
    this.handleUploadChange = this.handleUploadChange.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.company.data.id !== this.props.company.data.id) this.setState({ attach: [], isModifying: false });
    if (prevProps.filtered_company !== this.props.filtered_company) this.props.resetCompanyData();
  }

  componentWillUnmount() {
    this.props.resetCompanyData();
  }

  async handleUploadChange({ fileList }) {
    const { id, logo_url } = this.props.company.data;
    const file = fileList.slice(-1);
    const blob = await getBase64Async(file[0].originFileObj);
    const request = await axios.put('/api/company_logo', { id, blob, logo_url, name: file[0].name, type: file[0].type }, authorizeRequest());
    await this.props.changeCompanyLogoUrl(request.data);
    this.setState({ isModifying: false });
    return message.success('Company logo has been successfully updated');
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
          company_id: id
        };

        try {
          await axios.put('/api/company', formData, authorizeRequest());
          if (is_system_admin) this.props.fetchCompanyList();
          else this.props.fetchCompanyData(company_id);
          message.success('Company info has been modified');
        } catch (error) {
          message.error('Something went wrong! Company info could not be modified');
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

  renderLoading() {
    return (
      <Loader
        delay={1000}
        height='100%'
        tip=''
      />
    );
  }

  renderDefaultMessage() {
    return <p>Select a row for detail</p>;
  }

  renderCompanyDetail(data) {
    const { getFieldDecorator } = this.props.form;

    return (
      <Form onSubmit={this.handleFormSubmit}>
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
            initialValue: data.description
          })(
            <TextArea
              autoComplete='off'
              className={styles.Input}
              disabled={!this.state.isModifying}
              type='text'
            />
          )}
        </Form.Item>
        <Form.Item label='Domain'>
          {data.domain.every(({ name }) => name) ? <ul>{data.domain.map(({ name }, index) => <li key={index}>{name}</li>)}</ul> : 'N/A'}
        </Form.Item>
        <Form.Item label='Logo'>
          {data.logo_url
            ? (
              <div className={styles.LogoContainer}>
                <img
                  alt='company_logo'
                  src={`/${data.logo_url}`}
                  width={80}
                />
                {this.state.isModifying && (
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
                        size='small'
                        shape='circle'
                        type='primary'
                      />
                    </Upload>
                    <Popconfirm
                      placement='top'
                      title={`Are you sure you want to remove your company's logo?`}
                      onConfirm={async () => {
                        await axios.delete('/api/company_logo', { headers: { Authorization: `Bearer ${fetchToken()}` }, data: { id: data.id, logo_url: data.logo_url } });
                        await this.props.deleteCompanyLogoUrl();
                        this.setState({ isModifying: false });
                        return message.info('Company logo has been successfully removed');
                      }}
                      okText='Yes'
                      cancelText='No'
                    >
                      <Button
                        icon='close'
                        shape='circle'
                        size='small'
                        type='danger'
                      />
                    </Popconfirm>
                  </div>
                )}
              </div>
            )
            : (
              <Upload
                action='/api/company_logo'
                beforeUpload={() => false}
                onChange={this.handleUploadChange}
                showUploadList={false}
              >
                <Button disabled={!this.state.isModifying} icon='upload'>Upload</Button>
              </Upload>
            )}
        </Form.Item>
      </Form>
    );
  }

  renderBtns() {
    return (
      <div className={styles.ActionContainer}>
        {this.state.isModifying
          ? (
            <Button
              block
              className={styles.SaveButton}
              disabled={!this.props.form.isFieldsTouched() && !this.state.isResourceGroupChanged}
              htmlType='submit'
              icon='save'
              loading={this.state.isSubmitting}
              type='primary'
              onClick={e => this.handleFormSubmit(e)}
            >
              Save
            </Button>
          )
          : (
            <Button
              block
              icon='edit'
              type='primary'
              onClick={() => this.setState({ isModifying: true })}
            >
              Edit
            </Button>
          )}
        {(this.props.current_user.data.is_system_admin || this.props.current_user.data.permissions.includes(16)) && (
          <>
            <Divider type='vertical' />
            {this.state.isModifying
              ? (
                <Button
                  block
                  icon='close'
                  onClick={() => {
                    this.setState({ isModifying: false, selectedPrivacyLevel: this.props.resource.data.privacy_level });
                    this.props.form.resetFields();
                  }}
                >
                  Cancel
                </Button>
              )
              : (
                <Button
                  block
                  icon='delete'
                  type='danger'
                  onClick={() => this.setState({ deleteContentModalVisible: true })}
                >
                  Delete
                </Button>
              )}
          </>
        )}
      </div>
    );
  }

  render() {
    const { data, is_fetching } = this.props.company;

    return (
      <>
        <Card
          bodyStyle={{ height: '85%', overflowY: 'scroll' }}
          className={styles.DetailCard}
          title='Detail'
        >
          {is_fetching && this.renderLoading()}
          {(!is_fetching && !data.id) && this.renderDefaultMessage()}
          {(!is_fetching && data.id) && this.renderCompanyDetail(data)}
          {!is_fetching && data.id && this.renderBtns()}
        </Card>
        <DeleteCompanyModal
          onCancel={this.handleOnCancel}
          onOk={this.handleOnOk}
          visible={this.state.deleteModalVisible}
        />
      </>
    );
  }
}

function mapStateToProps({ company, current_user, filtered_company }) {
  return {
    company,
    current_user,
    filtered_company
  };
};

export default withRouter(
  connect(
    mapStateToProps,
    { changeCompanyLogoUrl, deleteCompanyLogoUrl, fetchCompanyData, fetchCompanyList, resetCompanyData }
  )(Form.create({ name: 'modify-company' })(CompanyDetailCard)));