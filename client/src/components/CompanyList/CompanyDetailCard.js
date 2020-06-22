import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router';
import { Button, Card, Divider, Form, Input, Upload, message } from 'antd';
import Loader from '../Loader';
import DeleteCompanyModal from '../Modals/DeleteCompanyModal';
import { authorizeRequest } from '../../utils/token';
import { getBase64Async } from '../../utils/getBase64Async';
import { deleteCompanyLogo, fetchCompanyData, fetchCompanyList, resetCompanyData } from '../../actions';
import AttachModal from '../Modals/AttachModal';
import styles from './CompanyList.module.css';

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
    this.onFilePreview = this.onFilePreview.bind(this);
    this.onPreviewModalCancel = this.onPreviewModalCancel.bind(this);
  }

  componentDidUpdate(prevProps) {
    if (prevProps.company.data.id !== this.props.company.data.id) this.setState({ isModifying: false });
    if (prevProps.filtered_company !== this.props.filtered_company) {
      this.setState({
        attach: [],
        previewModalVisible: false,
        previewType: null,
        previewUrl: null
      });
      this.props.resetCompanyData();
    }
  }

  componentWillUnmount() {
    this.props.resetCompanyData();
  }

  async onFilePreview(file) {
    const preview = await getBase64Async(file);
    file.thumbUrl = preview;
    return preview;
  }

  onPreviewModalCancel() {
    this.setState({ previewModalVisible: false });
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        let formData;
        const { id, name, logo_url, group_level } = this.props.company.data;
        const { company_id, is_system_admin } = this.props.current_user.data;

        if (this.state.attach[0]) {
          const { name: logo_name, originFileObj, type } = this.state.attach[0];
          formData = {
            ...value,
            group_level,
            logo_url,
            type,
            blob: await getBase64Async(originFileObj),
            company_id: id,
            name,
            logo_name,
            privacy_level: 'COMPANY',
            time_updated: new Date().toUTCString(),
            updator_id: this.props.current_user.data.id
          };
        } else {
          formData = {
            ...value,
            name,
            company_id: id
          };
        }

        try {
          await axios.put('/api/company', formData, authorizeRequest());
          if (is_system_admin) this.props.fetchCompanyList();
          else this.props.fetchCompanyData(company_id);
          message.success('Company info has been modified');
        } catch (error) {
          message.error('Something went wrong! Company info could not be modified');
        }

        this.setState({
          attach: [],
          isModifying: false,
          isSubmitting: false,
          previewModalVisible: false,
          previewType: null,
          previewUrl: null
        });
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
    const { getFieldDecorator, isFieldsTouched } = this.props.form;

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
          <ul>
            {data.domain.map(({ name }, index) => <li key={index}>{name}</li>)}
          </ul>
        </Form.Item>
        <Form.Item label='Logo'>
          {data.logo_url
            ? (
              <div>
                <img
                  alt='company_logo'
                  src={`/${data.logo_url}`}
                  width={80}
                />
                {this.state.isModifying && (
                  <Button
                    ghost
                    icon='close'
                    shape='circle'
                    size='small'
                    type='danger'
                    onClick={() => {
                      this.setState({ isLogoChanged: true });
                      this.props.deleteCompanyLogo();
                    }}
                  />
                )}
              </div>
            )
            : (
              <Upload
                action='/api/company'
                beforeUpload={() => false}
                fileList={this.state.attach}
                listType='picture'
                onChange={({ fileList }) => {
                  const attach = fileList.slice(-1);
                  this.setState({ attach, isLogoChanged: true });
                }}
                onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
                previewFile={file => this.onFilePreview(file)}
              >
                <Button disabled={!this.state.isModifying} icon='upload'>Upload</Button>
              </Upload>
            )}
        </Form.Item>
        {this.state.isModifying && (
          <Form.Item className={styles.SaveForm}>
            <Button
              className={styles.SaveBtn}
              disabled={!isFieldsTouched() && !this.state.isLogoChanged}
              htmlType='submit'
              icon='save'
              loading={this.state.isSubmitting}
              type='primary'
            >
              Save
            </Button>
            <Button
              icon='close'
              onClick={() => {
                this.props.fetchCompanyData(data.id);
                this.setState({ isModifying: false });
              }}
            >
              Cancel
            </Button>
          </Form.Item>
        )}
      </Form>
    );
  }

  renderBtns() {
    return (
      <div>
        {!this.state.isModifying && (
          <>
            <Button
              icon='edit'
              shape='circle'
              size='small'
              type='primary'
              onClick={() => this.setState({ isModifying: true })}
            />
            <Divider type='vertical' />
          </>
        )}
        <Button
          ghost
          icon='delete'
          shape='circle'
          size='small'
          type='danger'
          onClick={() => this.setState({ deleteModalVisible: true })}
        />
      </div>
    );
  }

  render() {
    const { data, is_fetching } = this.props.company;

    return (
      <>
        <Card
          bodyStyle={{ height: '50vh', overflowY: 'scroll' }}
          className={styles.DetailCard}
          extra={(!is_fetching && data.id) && this.renderBtns()}
          title='Detail'
        >
          {is_fetching && this.renderLoading()}
          {(!is_fetching && !data.id) && this.renderDefaultMessage()}
          {(!is_fetching && data.id) && this.renderCompanyDetail(data)}
        </Card>
        <AttachModal
          handleOnCancel={this.onPreviewModalCancel}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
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
    { deleteCompanyLogo, fetchCompanyData, fetchCompanyList, resetCompanyData }
  )(Form.create({ name: 'modify-company' })(CompanyDetailCard)));