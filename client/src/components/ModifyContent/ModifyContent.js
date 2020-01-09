import axios from 'axios';
import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Input, Form, message, Modal, Select, Table } from 'antd';
import { fetchCompanyGroup, fetchFileList, fetchFileData } from '../../actions';

const { Option } = Select;
const { TextArea } = Input;
const TOKEN = localStorage.getItem('token');
const AUTHORIZATION = { headers: { Authorization: `Bearer ${TOKEN}` } };

class ModifyContent extends Component {
  constructor(props) {
    super(props);
    this.state = {
      companyGroupDetail: [],
      isSubmitting: false,
      isVisible: false,
      privacyLevel: []
    };
    this.handleFormSubmit = this.handleFormSubmit.bind(this);
    this.handleOnOk = this.handleOnOk.bind(this);
    this.handleOnCancel = this.handleOnCancel.bind(this);
  }

  async componentDidMount() {
    let selectedContent;
    const { id, type } = this.props.match.params;

    if (type === 'scenario') {
      await this.props.fetchFileList('651dfce3-7412-4982-b4de-0fcf27036609');
      selectedContent = this.props.file_list.data.find(({ scenario_id }) => scenario_id === id);
    } else {
      await this.props.fetchFileList('9d3447fc-e4b5-4687-9f69-017cdee3a7b8');
      selectedContent = this.props.file_list.data.find(content => content.id === id);
    }

    try {
      this.props.fetchFileData(selectedContent);
      this.props.fetchCompanyGroup(this.props.file_data.data.company_id);
      const privacyLevel = await axios.get('/api/privacy_level', AUTHORIZATION);
      const companyGroupDetail = await axios.get(`/api/company_group_level?id=${this.props.file_data.data.company_id}`, AUTHORIZATION);
      this.setState({
        companyGroupDetail: companyGroupDetail.data,
        privacyLevel: privacyLevel.data
      });
    } catch (err) {
      return console.error(err);
    }
  }

  handleFormSubmit(e) {
    e.preventDefault();
    this.props.form.validateFields(async (err, value) => {
      const { file_data: { data }, file_list: { type_id } } = this.props;
      const id = data.scenario_id || data.id;
      const type = data.scenario_id ? 'scenario' : 'resource';

      if (!err) {
        try {
          this.setState({ isSubmitting: true });
          await axios.put('/api/files', { ...value, id, type }, AUTHORIZATION);
          await this.props.fetchFileList(type_id);
          this.setState({ isSubmitting: false });
          this.props.history.push('/contents/list');
          message.success('Content successfully updated');
        } catch (err) {
          console.error(err);
          this.setState({ isSubmitting: false });
          message.error('Something went wrong! Content could not be modified');
        }
      }
    });
  }

  handleOnOk() {
    this.setState({ isVisible: false });
  }

  handleOnCancel() {
    this.setState({ isVisible: false });
  }

  renderFieldsForScenario(getFieldDecorator, type, data) {
    if (type === 'scenario') {
      return (
        <>
          <Form.Item label='Description'>
            {getFieldDecorator('description', {
              initialValue: data.description
            })(
              <TextArea
                autoComplete='off'
                style={{ width: '20rem' }}
                type='text'
              />
            )}
          </Form.Item>
          <Form.Item label='Privacy Level'>
            {getFieldDecorator('privacy_level', {
              initialValue: data.privacy_level
            })(
              <Select
                notFoundContent={null}
                style={{ width: '20rem', marginRight: '1rem' }}
                onSelect={value => value === 'GROUP' ? this.setState({ isVisible: true }) : null}
              >
                {this.state.privacyLevel.map(({ level }) => <Option key={level}>{level}</Option>)}
              </Select>
            )}
          </Form.Item>
        </>
      )
    }
  }

  renderGroupColumn() {
    return this.props.company_group.data.map(({ level, name }) => (
      {
        title: name,
        dataIndex: `group_l${level}`,
        key: `group_l${level}`,
        defaultSortOrder: 'ascend',
        sorter: (a, b) => a[`group_l${level}`] > b[`group_l${level}`] ? 1 : -1
      }
    ));
  }

  renderGroupLevelTable() {
    const COLUMNS = this.renderGroupColumn();
    const rowSelection = {
      onChange: (_x, selectedRows) => {
        console.log('selectedRows: ', selectedRows);
      }
    };

    return (
      <Table
        columns={COLUMNS}
        dataSource={this.state.companyGroupDetail}
        pagination={{ pageSize: 10 }}
        rowKey={record => `${record.id}-${record.group_l1}-${record.group_l2}-${record.group_l3}-${record.group_l4}`}
        rowSelection={rowSelection}
        size='middle'
        tableLayout={undefined}
      />
    );
  }

  renderModal() {
    if (this.state.isVisible) {
      return (
        <Modal
          destroyOnClose
          title='Assign Group'
          footer={null}
          closable={false}
          visible={this.state.isVisible}
          onOk={this.handleOnOk}
          onCancel={this.handleOnCancel}
        >
          <p>Select Groups</p>
          {this.renderGroupLevelTable()}
          <Button onClick={this.handleOnCancel}>Close</Button>
        </Modal>
      );
    }

    return null;
  }

  render() {
    const { file_data: { data }, form: { getFieldDecorator, isFieldsTouched }, match: { params: { type } } } = this.props;

    if (data) {
      return (
        <div>
          <Button
            ghost
            icon='arrow-left'
            onClick={() => this.props.history.push('/contents/list')}
            style={{ marginBottom: '1rem' }}
            type='primary'
          >
            List
          </Button>
          <Form onSubmit={this.handleFormSubmit}>
            <Form.Item label='Name'>
              {getFieldDecorator('name', {
                initialValue: data.scenario_name || data.name
              })(
                <Input
                  autoComplete='off'
                  autoFocus
                  style={{ width: '20rem' }}
                  type='text'
                />
              )}
            </Form.Item>
            {this.renderFieldsForScenario(getFieldDecorator, type, data)}
            <Form.Item>
              <Button
                disabled={!isFieldsTouched()}
                htmlType='submit'
                loading={this.state.isSubmitting}
                style={{ marginRight: '0.5rem' }}
                type='primary'
              >
                Save
              </Button>
              <Button onClick={() => this.props.history.push('/contents/list')}>Cancel</Button>
            </Form.Item>
          </Form>
          {this.renderModal()}
        </div>
      );
    }

    return null;
  }
}

function mapStateToProps({ company_group, file_data, file_list }) {
  return {
    company_group,
    file_data,
    file_list
  };
}

export default connect(mapStateToProps, { fetchCompanyGroup, fetchFileList, fetchFileData })(Form.create({ name: 'modify-content' })(ModifyContent));