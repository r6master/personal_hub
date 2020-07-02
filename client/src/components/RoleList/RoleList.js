import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Form, Input, Modal, message } from 'antd';
import CompanyFilter from '../CompanyFilter';
import Loader from '../Loader';
import { addCompanyRole, deleteCompanyRole, fetchUserGroupRoles, resetCompanyRoles } from '../../actions';
import requireAdmin from '../../utils/requireAdmin';
import styles from './RoleList.module.css';

class RoleList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      role: null,
      id: null,
      isSubmitting: false,
      visible: false
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleModalClose = this.handleModalClose.bind(this);
  }

  componentDidMount() {
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (company_id) {
      if (is_system_admin) this.props.fetchUserGroupRoles();
      else this.props.fetchUserGroupRoles(company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetCompanyRoles();
  }

  handleModalOpen() {
    this.setState({ visible: true });
  }

  handleModalClose() {
    this.setState({ visible: false });
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      if (!err) {
        this.setState({ isSubmitting: true });
        const { company_id, is_system_admin } = this.props.current_user.data;
        try {
          const formData = {
            ...value,
            company_id: is_system_admin ? this.props.filtered_company : company_id
          };
          await this.props.addCompanyRole(formData);
          this.props.form.resetFields();
          message.success('Role has been added');
        } catch (err) {
          console.log(err);
          message.error('Something went wrong! Role could not be added');
        }

        this.setState({ isSubmitting: false });
      }
    });
  }

  renderLoader() {
    return (
      <Loader
        delay={1000}
        height='60vh'
        tip='Please wait while fetching role list...'
      />
    );
  }

  renderCompanyRoles(data) {
    return data.map(({ id, name }) => (
      <div className={styles.RoleListItem} key={id}>
        <h3>{name}</h3>
        <Button
          ghost
          icon='close'
          shape='circle'
          size='small'
          type='danger'
          onClick={() => {
            this.setState({ id, role: name });
            this.handleModalOpen();
          }}
        />
      </div>
    ));
  }

  render() {
    const { data, is_fetching } = this.props.company_roles;
    const { is_system_admin } = this.props.current_user.data;

    return (
      <div>
        {is_system_admin && <CompanyFilter />}
        <Form.Item label='Role'>
          {this.props.form.getFieldDecorator('role', {
            rules: [{ required: true, message: 'Role is required' }]
          })(
            <Input
              autoComplete='off'
              className={styles.Input}
              onPressEnter={this.handleFormSubmit}
            />
          )}
          <Button
            ghost
            className={styles.AddRoleBtn}
            icon='plus'
            shape='circle'
            size='small'
            type='primary'
            onClick={this.handleFormSubmit}
          />
        </Form.Item>
        {is_fetching && this.renderLoader()}
        {!is_fetching && this.renderCompanyRoles(is_system_admin ? data.filter(({ company_id }) => company_id === this.props.filtered_company) : data)}
        <Modal
          okText='Yes'
          onCancel={this.handleModalClose}
          onOk={() => {
            this.props.deleteCompanyRole(this.state.id);
            this.handleModalClose();
            message.info(`${this.state.role} has been removed successfully`);
            this.setState({ id: null, role: null });
          }}
          visible={this.state.visible}
        >
          <p>Are you sure you want to delete this role?</p>
          <h3>{this.state.role}</h3>
        </Modal>
      </div>
    );
  }
}

function mapStateToProps({ current_user, company_roles, filtered_company }) {
  return {
    current_user,
    company_roles,
    filtered_company
  };
};

export default requireAdmin(connect(mapStateToProps, { addCompanyRole, deleteCompanyRole, fetchUserGroupRoles, resetCompanyRoles })(Form.create({ name: 'add-role' })(RoleList)));