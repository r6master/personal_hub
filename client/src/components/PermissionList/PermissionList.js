import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Checkbox, Form, Icon, Input, Modal, Table, message } from 'antd';
import { addCompanyRole, fetchPermissions, fetchRolePermissions, resetPermissions, resetRolePermissions } from '../../actions';
import CompanyFilter from '../CompanyFilter';
import styles from './PermissionList.module.css';

class PermissionList extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isSubmitting: false,
      isVisible: false
    };
    this.handleModalOpen = this.handleModalOpen.bind(this);
    this.handleModalClose = this.handleModalClose.bind(this);
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
  }

  componentDidMount() {
    this.props.fetchPermissions();
    const { company_id, is_system_admin } = this.props.current_user.data;
    if (company_id) {
      if (is_system_admin) this.props.fetchRolePermissions(this.props.filtered_company);
      else this.props.fetchRolePermissions(company_id);
    }
  }

  componentWillUnmount() {
    this.props.resetPermissions();
    this.props.resetRolePermissions();
  }

  componentDidUpdate(prevProps) {
    if (prevProps.filtered_company !== this.props.filtered_company) this.props.fetchRolePermissions(this.props.filtered_company);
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
          message.error('Something went wrong! Role could not be added');
        }

        this.setState({ isSubmitting: false, isVisible: false });
      }
    });
  }

  renderPermissionTable() {
    const { data, is_fetching } = this.props.role_permissions;
    const { is_system_admin } = this.props.current_user.data;
    const COLUMNS = [
      { title: 'Name', dataIndex: 'role_name', key: 'role_id', fixed: 'left' },
      ...this.props.permissions.data.map(({ id, name }) => ({
        title: name,
        key: id,
        dataIndex: 'permissions',
        render: (permissions, { role_id }) => (
          <Checkbox
            defaultChecked={permissions.find(permission => permission.id === id)}
            value={id}
            onChange={e => console.log({ role_id, permission_id: e.target.value })}
          />
        )
      }))
    ];
    return (
      <Table
        className={styles.Table}
        columns={COLUMNS}
        dataSource={is_system_admin ? data.filter(({ company_id }) => company_id === this.props.filtered_company) : data}
        loading={{
          indicator: <Icon type='loading' style={{ fontSize: '3em' }} />,
          spinning: is_fetching || this.props.permissions.is_fetching
        }}
        pagination={false}
        rowKey={(data, index) => `${index}-${data.company_id}-${data.role_id}-${data.role_name}`}
        scroll={{ x: true }}
        size='middle'
      />
    );
  }

  render() {
    return (
      <div>
        <CompanyFilter />
        <Button
          className={styles.AddRoleBtn}
          icon='plus'
          shape='circle'
          type='primary'
          onClick={this.handleModalOpen}
        />
        {this.renderPermissionTable()}
        <Modal
          destroyOnClose
          visible={this.state.isVisible}
          onCancel={this.handleModalClose}
          onOk={this.handleFormSubmit}
        >
          <Form.Item label='Role'>
            {this.props.form.getFieldDecorator('role', {
              rules: [{ required: true, message: 'Role is required' }]
            })(
              <Input
                autoComplete='off'
                className={styles.Input}
              />
            )}
          </Form.Item>
        </Modal>
      </div>
    );
  }
}

function mapStateToProps({ current_user, filtered_company, permissions, role_permissions }) {
  return {
    current_user,
    filtered_company,
    permissions,
    role_permissions
  };
};

export default connect(
  mapStateToProps,
  { addCompanyRole, fetchPermissions, fetchRolePermissions, resetPermissions, resetRolePermissions }
)(Form.create({ name: 'add-role' })(PermissionList));