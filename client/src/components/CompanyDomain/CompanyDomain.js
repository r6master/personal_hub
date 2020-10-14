import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Input, Modal, notification } from 'antd';
import CompanyFilterDropdown from '../CompanyFilterDropdown';
import Loader from '../Loader';
import {
  addDomain,
  deleteDomain,
  fetchCompanyDomains,
  resetDomainList,
} from '../../actions';
import withAdmin from '../../hocs/withAdmin';
import styles from './CompanyDomain.module.css';

const cancelButtonProps = { icon: 'close' };

class CompanyDomain extends Component {
  constructor(props) {
    super(props);
    this.state = {
      domain: null,
      id: null,
      isSubmitting: false,
      isVisible: false,
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleModalClose = this.handleModalClose.bind(this);
    this.handleModalOk = this.handleModalOk.bind(this);
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (company_id) {
      if (is_system_admin) this.props.fetchCompanyDomains();
      else this.props.fetchCompanyDomains(company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetDomainList();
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
        const { company_id, is_system_admin } = this.props.current_user.data;
        try {
          const formData = {
            ...value,
            company_id: is_system_admin
              ? this.props.filtered_company_id
              : company_id,
          };
          const request = await this.props.addDomain(formData);
          if (request.payload.message) {
            notification.error({
              message: 'Domain could not be added',
              description: request.payload.message,
            });
          } else {
            this.props.form.resetFields();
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
    await this.props.deleteDomain(this.state.id);
    this.setState({ id: null, isSubmitting: false, domain: null });
    this.handleModalClose();
    notification.success({
      message: `The domain ${this.state.domain} has been removed successfully`,
    });
  }

  renderLoader() {
    return (
      <Loader
        delay={1000}
        height='60vh'
        tip='Please wait while fetching domain list...'
      />
    );
  }

  renderDomainList(data) {
    return data.map(({ id, domain }) => (
      <div className={styles.DomainListItem} key={id}>
        <h3>{domain}</h3>
        <Button
          icon='delete'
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
        <CompanyFilterDropdown />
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
            icon='plus'
            loading={this.state.isSubmitting}
            shape='circle'
            size='small'
            type='primary'
            onClick={this.handleFormSubmit}
          />
        </Form.Item>
        {this.props.is_fetching && this.renderLoader()}
        {!this.props.is_fetching && this.renderDomainList(this.props.data)}
        <Modal
          title='Delete Domain'
          okText='Yes'
          onCancel={this.handleModalClose}
          onOk={this.handleModalOk}
          okButtonProps={{
            icon: 'delete',
            loading: this.state.isSubmitting,
            type: 'danger',
          }}
          cancelButtonProps={cancelButtonProps}
          visible={this.state.isVisible}
        >
          <p>The following domain will be deleted:</p>
          <h1>{this.state.domain}</h1>
          <p>Are you sure you want to delete this domain?</p>
        </Modal>
      </div>
    );
  }
}

function mapStateToProps({
  company_domains,
  current_user,
  filtered_company_id,
}) {
  return {
    current_user,
    filtered_company_id,
    data: current_user.data.is_system_admin
      ? company_domains.data.filter(
          ({ company_id }) => company_id === filtered_company_id
        )
      : company_domains.data,
    is_fetching: company_domains.is_fetching,
  };
}

export default withAdmin(
  connect(mapStateToProps, {
    addDomain,
    deleteDomain,
    fetchCompanyDomains,
    resetDomainList,
  })(Form.create({ name: 'add-domain' })(CompanyDomain))
);
