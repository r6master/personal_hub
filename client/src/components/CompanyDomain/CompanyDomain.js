import React, { Component } from 'react';
import { connect } from 'react-redux';
import {
  Button,
  Form,
  Icon,
  Input,
  Modal,
  Typography,
  notification,
} from 'antd';
import axios from 'axios';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import Loader from '../Loader';
import {
  addDomain,
  deleteDomain,
  fetchCompanyDomains,
  fetchCompanyList,
  resetDomainList,
} from '../../actions';
import { authorizeRequest, fetchToken } from '../../utils/token';
import styles from './CompanyDomain.module.css';

const { Text } = Typography;
const cancelButtonProps = { icon: 'close' };

class CompanyDomain extends Component {
  constructor(props) {
    super(props);
    this.state = {
      domain: null,
      id: null,
      isSubmitting: false,
      isVisible: false,
      selectedCompanyId: null,
    };
    this.handleSelect = this.handleSelect.bind(this);
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleModalClose = this.handleModalClose.bind(this);
    this.handleModalOk = this.handleModalOk.bind(this);
  }

  async componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (is_system_admin) {
      const request = await this.props.fetchCompanyList();
      if (request.length > 0) {
        this.props.fetchCompanyDomains(request[0].id);
        this.setState({ selectedCompanyId: request[0].id });
      }
    } else {
      this.props.fetchCompanyDomains(company_id);
      this.setState({ selectedCompanyId: company_id });
    }
  }

  componentWillUnmount() {
    this.props.resetDomainList();
  }

  handleSelect(id) {
    this.props.fetchCompanyDomains(id);
    this.setState({ selectedCompanyId: id });
  }

  handleModalOpen() {
    this.setState({ isVisible: true });
  }

  handleModalClose() {
    this.setState({ isVisible: false });
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      this.setState({ isSubmitting: true });
      if (!err) {
        try {
          const formData = {
            ...value,
            company_id: this.state.selectedCompanyId,
          };
          const request = await axios.post(
            '/api/company_domain',
            formData,
            authorizeRequest()
          );
          if (request.data.message) {
            notification.error({
              message: 'Domain could not be added',
              description: request.data.message,
            });
          } else {
            this.props.form.resetFields();
            this.props.addDomain({ ...formData, id: request.data.id });
            notification.success({ message: 'Domain has been added' });
          }
        } catch (err) {
          notification.error({ message: 'Domain could not be added' });
        }
      }
      this.setState({ isSubmitting: false });
    });
  }

  async handleModalOk() {
    this.setState({ isSubmitting: true });
    try {
      await axios.delete('/api/company_domain', {
        headers: { Authorization: `Bearer ${fetchToken()}` },
        data: { id: this.state.id },
      });
      this.props.deleteDomain(this.state.id);
      notification.success({
        message: 'Selected domain has been successfully deleted',
      });
    } catch (err) {
      notification.error({
        message: 'Domain delete error',
        description:
          'There was an error while trying to delete the selected domain',
      });
    }
    this.handleModalClose();
    this.setState({ id: null, isSubmitting: false, domain: null });
  }

  renderDomainList(data) {
    return data.map(({ id, domain }) => (
      <div className={styles.DomainListItem} key={id}>
        <Text strong>{domain}</Text>
        <Button
          ghost
          disabled={
            this.props.buttons.find(({ feature_id }) => feature_id === 6213)
              ? false
              : true
          }
          icon='close'
          shape='circle'
          size='small'
          type='danger'
          onClick={() => {
            this.setState({ id, domain });
            this.handleModalOpen();
          }}
        />
      </div>
    ));
  }

  render() {
    return (
      <div className={styles.Container}>
        {this.props.current_user.data.is_system_admin &&
        !this.props.companies.data.length ? (
          <Loader delay={1000} height='100%' tip='' />
        ) : (
          <React.Fragment>
            <CompanyFilterDropdown
              companyList={this.props.companies.data}
              onSelect={this.handleSelect}
            />
            <Form.Item label='Domain'>
              {this.props.form.getFieldDecorator('domain', {
                rules: [{ required: true, message: 'Domain is required' }],
              })(
                <Input
                  autoComplete='off'
                  className={styles.Input}
                  onPressEnter={this.handleFormSubmit}
                />
              )}
              <Button
                className={styles.AddDomainBtn}
                disabled={
                  this.props.buttons.find(
                    ({ feature_id }) => feature_id === 6212
                  )
                    ? false
                    : true
                }
                icon='plus'
                loading={this.state.isSubmitting}
                shape='circle'
                size='small'
                type='primary'
                onClick={this.handleFormSubmit}
              />
            </Form.Item>
            {this.renderDomainList(this.props.data)}
            <Modal
              title='Delete Domain'
              okText='Yes'
              onCancel={this.handleModalClose}
              onOk={this.handleModalOk}
              okButtonProps={{
                ghost: true,
                icon: 'check',
                loading: this.state.isSubmitting,
                type: 'danger',
              }}
              cancelText='No'
              cancelButtonProps={cancelButtonProps}
              visible={this.state.isVisible}
            >
              <Text>
                <Icon theme='twoTone' twoToneColor='red' type='warning' /> Are
                you sure you want to delete the following domain?{' '}
              </Text>
              <Text strong>{this.state.domain}</Text>
            </Modal>
          </React.Fragment>
        )}
      </div>
    );
  }
}

function mapStateToProps({ companies, company_domains, current_user }) {
  return {
    companies,
    current_user,
    buttons: current_user.data.menu.buttons,
    data: company_domains.data,
  };
}

export default connect(mapStateToProps, {
  addDomain,
  deleteDomain,
  fetchCompanyDomains,
  fetchCompanyList,
  resetDomainList,
})(Form.create({ name: 'add-domain' })(CompanyDomain));
