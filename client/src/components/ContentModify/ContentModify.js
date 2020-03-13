import axios from 'axios';
import React, { Component } from 'react';
import { compose } from 'redux';
import { connect } from 'react-redux';
import { Link } from 'react-router-dom';
import { Breadcrumb, Button, Icon, Input, Form, message, Result, Row, Col } from 'antd';
import MaterialTable from 'material-table';
import { fetchCompanyGroup, fetchFileList, fetchFileData, fetchUsersList } from '../../actions';
import checkModules from '../../utils/checkModules';
import requireAuth from '../../utils/requireAuth';
import Loader from '../Loader';
import styles from './ContentModify.module.css';
import CustomAuthTable from './CustomAuthTable';
import GroupTable from './GroupTable';

const TOKEN = localStorage.getItem('token');
const AUTHORIZATION = { headers: { Authorization: `Bearer ${TOKEN}` } };
const { TextArea } = Input;

class ContentModify extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isFetching: false,
      isSubmitting: false,
      scenarioAuth: [],
      scenarioAuthChanged: false,
      selectedRowKeys: []
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleOnChange = this.handleOnChange.bind(this);
    this.handleOnSelect = this.handleOnSelect.bind(this);
  }

  async componentDidMount() {
    const { id, type } = this.props.match.params;
    this.setState({ isFetching: true });

    try {
      if (type === 'scenario') {
        this.props.fetchUsersList();
        const currentScenarioData = await this.props.fetchFileData(type, id);
        await this.props.fetchCompanyGroup(currentScenarioData.payload.company_id);
        const scenarioAuth = await axios.get(`/api/scenario_auth?id=${currentScenarioData.payload.id}`, AUTHORIZATION);
        this.setState({
          isFetching: false,
          scenarioAuth: scenarioAuth.data,
          selectedRowKeys: scenarioAuth.data.map(({ l1_id, l2_id, l3_id, l4_id }) => `${l1_id}${l2_id}${l3_id}${l4_id}`)
        });
      } else {
        this.props.fetchFileData(type, id);
        this.setState({ isFetching: false });
      }
    } catch (err) {
      this.setState({ isFetching: false });
      return err;
    }
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      const { file_data: { data }, file_list: { type_id } } = this.props;
      const { id } = data;
      const type = data.type_name === 'Element.Guide' ? 'scenario' : 'resource';
      const formData = { company_id: data.company_id, scenario_id: id };

      if (!err) {
        try {
          console.log(value, this.state.scenarioAuth)
          // if (type === 'scenario') {
          //   if (value.privacy_level === 'GROUP') {
          //     if (this.state.scenarioAuth.length === 0 || this.state.scenarioAuth.every(({ l1_id }) => !l1_id)) {
          //       return message.error('You must select at least one group for this scenario');
          //     }
          //   }

          //   await axios.delete('/api/scenario_auth', { headers: { Authorization: `Bearer ${TOKEN}` }, data: { formData } });

          //   if (value.privacy_level === 'COMPANY') {
          //     await axios.post('/api/scenario_auth', formData, AUTHORIZATION);
          //   }

          //   if (value.privacy_level === 'GROUP') {
          //     this.state.scenarioAuth.forEach(async ({ l1_id, l2_id, l3_id, l4_id }) => {
          //       await axios.post('/api/scenario_auth', { ...formData, l1_id, l2_id, l3_id, l4_id }, AUTHORIZATION);
          //     });
          //   }
          // }

          // this.setState({ isSubmitting: true });
          // await axios.put('/api/files', { ...value, id, type }, AUTHORIZATION);
          // await this.props.fetchFileList(type_id);
          // this.setState({ isSubmitting: false });
          // this.props.history.push('/contents/list');
          // message.success('Content successfully updated');
        } catch (err) {
          this.setState({ isSubmitting: false });
          message.error('Something went wrong! Content could not be modified');
        }
      }
    });
  }

  handleOnChange(selectedRowKeys) {
    this.setState({ selectedRowKeys, scenarioAuthChanged: true });
  }

  handleOnSelect(selectedRows) {
    this.setState({ scenarioAuth: selectedRows });
  }

  renderFieldsForScenario(getFieldDecorator, resetFields, type) {
    if (type === 'scenario') {
      return (
        <Row className={styles.GroupCustomAuthTable} gutter={24}>
          <Col xs={24} sm={24} md={24} lg={10} xl={10}>
            <GroupTable
              getFieldDecorator={getFieldDecorator}
              handleOnCancel={this.handleOnCancel}
              handleOnChange={this.handleOnChange}
              handleOnOk={this.handleOnOk}
              handleOnSelect={this.handleOnSelect}
              selectedRowKeys={this.state.selectedRowKeys}
            />
          </Col>
          <Col xs={24} sm={24} md={24} lg={10} xl={10}>
            <CustomAuthTable
              getFieldDecorator={getFieldDecorator}
              resetFields={resetFields}
            />
          </Col>
        </Row >
      );
    }
  }

  renderTable(columns, data) {
    return (
      <MaterialTable
        columns={columns}
        data={data}
        options={{
          draggable: false,
          headerStyle: { backgroundColor: '#3f51b5', color: '#ffffff' },
          minBodyHeight: '20vh',
          maxBodyHeight: '20vh',
          search: false,
          showTitle: false,
          toolbar: false,
          padding: 'dense',
          paginationType: 'stepped'
        }}
      />
    );
  }

  renderModifyContent(getFieldDecorator, isFieldsTouched, resetFields, data, id, type) {
    return (
      <div>
        <Breadcrumb className={styles.Breadcrumb}>
          <Breadcrumb.Item>
            <Link to='/contents/list'><Icon type='arrow-left' /> List</Link>
          </Breadcrumb.Item>
          <Breadcrumb.Item><Icon type='file' /> {id}</Breadcrumb.Item>
        </Breadcrumb>
        <Form onSubmit={this.handleFormSubmit}>
          <Form.Item label='Name'>
            {getFieldDecorator('name', {
              initialValue: data.name,
              rules: [{ required: true, message: 'Content name cannot be blank' }]
            })(
              <Input
                autoComplete='off'
                autoFocus
                className={styles.Input}
                type='text'
              />
            )}
          </Form.Item>
          <Form.Item label='Description'>
            {getFieldDecorator('description', {
              initialValue: data.description
            })(
              <TextArea
                autoComplete='off'
                className={styles.Input}
                type='text'
              />
            )}
          </Form.Item>
          {this.renderFieldsForScenario(getFieldDecorator, resetFields, type)}
          {!this.state.scenarioAuthChanged && !isFieldsTouched(['name', 'description', 'privacy_level'])
            ? null
            : (
              <Form.Item className={styles.SaveForm}>
                <Button
                  className={styles.SaveButton}
                  htmlType='submit'
                  icon='save'
                  loading={this.state.isSubmitting}
                  type='primary'
                >
                  Save
                </Button>
                <Button icon='close' onClick={() => this.props.history.push('/contents/list')}>Cancel</Button>
              </Form.Item>
            )}
        </Form>
      </div>
    );
  }

  renderNotAllowedContent() {
    return (
      <Result
        status='error'
        title='Access Denied'
        subTitle='You do not have access to modify this content. Please go back to the list'
        extra={
          <Button
            type='primary'
            icon='arrow-left'
            onClick={() => this.props.history.push('/contents/list')}
          >
            Back to List
          </Button>
        }
      />
    );
  }

  render() {
    const { current_user: { data: { company_id, is_admin, role } }, file_data: { data }, form: { getFieldDecorator, isFieldsTouched, resetFields }, match: { params: { id, type } } } = this.props;

    if (this.state.isFetching) {
      return <Loader height={'90vh'} delay={500} tip='Please wait while fetching content data...' />;
    }

    if (data) {
      if (data.type_name !== 'Element.Guide' && role !== 'VIEWER') {
        return this.renderModifyContent(getFieldDecorator, isFieldsTouched, resetFields, data, id, type);
      }

      if (!role) {
        if (data.custom_scenario_auth_role === null || data.custom_scenario_auth_role === 'VIEWER') {
          return this.renderNotAllowedContent();
        } else {
          return this.renderModifyContent(getFieldDecorator, isFieldsTouched, resetFields, data, id, type);
        }
      }

      if (is_admin) {
        return this.renderModifyContent(getFieldDecorator, isFieldsTouched, resetFields, data, id, type);
      }

      if (data.privacy_level === 'PUBLIC' && (data.company_id !== company_id)) {
        return this.renderNotAllowedContent();
      }

      if (role === 'MANAGER') {
        if (data.custom_scenario_auth_role === 'VIEWER') {
          return this.renderNotAllowedContent();
        }

        if (data.custom_scenario_auth_role === null || data.custom_scenario_auth_role === 'CREATOR') {
          return this.renderModifyContent(getFieldDecorator, isFieldsTouched, resetFields, data, id, type);
        }
      }

      if (role === 'CREATOR') {
        if (data.custom_scenario_auth_role === 'CREATOR' || parseInt(data.creator_id) === this.props.current_user.data.id) {
          return this.renderModifyContent(getFieldDecorator, isFieldsTouched, resetFields, data, id, type);
        }

        if (data.custom_scenario_auth_role === 'VIEWER') {
          return this.renderNotAllowedContent();
        }
      }

      if (role === 'VIEWER') {
        if (data.custom_scenario_auth_role === 'CREATOR') {
          return this.renderModifyContent(getFieldDecorator, isFieldsTouched, resetFields, data, id, type);
        }

        if (data.custom_scenario_auth_role === null || data.custom_scenario_auth_role === 'VIEWER') {
          return this.renderNotAllowedContent();
        }

        return null;
      }
    }

    return this.renderNotAllowedContent();
  }
}

function mapStateToProps({ current_user, file_data, file_list }) {
  return {
    current_user,
    file_data,
    file_list
  };
}

export default compose(checkModules, requireAuth, connect(mapStateToProps, { fetchCompanyGroup, fetchFileData, fetchFileList, fetchUsersList }))(Form.create({ name: 'modify-content' })(ContentModify));