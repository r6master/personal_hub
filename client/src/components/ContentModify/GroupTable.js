import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Form, Select } from 'antd';
import axios from 'axios';
import MaterialTable from 'material-table';
import AssignGroupModal from '../Modals/AssignGroupModal';
import styles from './ContentModify.module.css';

const { Option } = Select;
const TOKEN = localStorage.getItem('token');
const AUTHORIZATION = { headers: { Authorization: `Bearer ${TOKEN}` } };

class GroupTable extends Component {
  constructor(props) {
    super(props);
    this.state = {
      companyGroupDetail: [],
      hasWarning: false,
      isFetching: false,
      isVisible: false,
      privacyLevel: [],
      selectValue: ''
    };
    this.handleOnCancel = this.handleOnCancel.bind(this);
    this.handleOnOk = this.handleOnOk.bind(this);
  }

  async componentDidMount() {
    this.setState({ isFetching: true });
    if (Object.entries(this.props.file_data.data).length > 0) {
      const privacyLevel = await axios.get('/api/privacy_level', AUTHORIZATION);
      const companyGroupDetail = await axios.get(`/api/company_group_level?id=${this.props.file_data.data.company_id}`, AUTHORIZATION);
      this.setState({
        companyGroupDetail: companyGroupDetail.data,
        isFetching: false,
        privacyLevel: privacyLevel.data
      });
    }
  }

  handleOnCancel() {
    this.setState({ isVisible: false });
  }

  handleOnOk() {
    this.setState({ isVisible: false });
  }

  renderTable() {
    const currentGroup = this.state.companyGroupDetail.filter(({ l1_id, l2_id, l3_id, l4_id }) => this.props.selectedRowKeys.includes(`${l1_id}${l2_id}${l3_id}${l4_id}`));
    const companyGroupColumns = this.props.company_group.data.map(({ level, name }) => (
      {
        title: name,
        field: `group_l${level}`
      }
    ));

    return (
      <MaterialTable
        columns={companyGroupColumns}
        data={currentGroup}
        isLoading={this.state.isFetching}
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

  render() {
    return (
      <>
        <Form.Item
          label='Privacy Level'
          hasFeedback={this.state.hasWarning}
          validateStatus={this.state.hasWarning ? 'warning' : null}
          help={this.state.hasWarning ? 'Selected groups will be lost if you change the privacy level' : ''}
        >
          {this.props.getFieldDecorator('privacy_level', {
            initialValue: this.props.file_data.data.privacy_level
          })(
            <Select
              className={styles.Input}
              onSelect={value => {
                this.setState({ selectValue: value });

                if (this.props.file_data.data.privacy_level === 'GROUP' && (value === 'PUBLIC' || value === 'COMPANY')) {
                  this.setState({ hasWarning: true });
                } else {
                  this.setState({ hasWarning: false });
                }

                if (value === 'GROUP') {
                  this.setState({ isVisible: true });
                }
              }}
            >
              {this.state.privacyLevel.map(({ level }) => <Option key={level}>{level}</Option>)}
            </Select>
          )}
        </Form.Item>
        {this.renderTable()}
        <AssignGroupModal
          companyGroupDetail={this.state.companyGroupDetail}
          handleOnCancel={this.handleOnCancel}
          handleOnChange={this.props.handleOnChange}
          handleOnOk={this.handleOnOk}
          handleOnSelect={this.props.handleOnSelect}
          isVisible={this.state.isVisible}
          selectedRowKeys={this.props.selectedRowKeys}
        />
      </>
    );
  }
}

function mapStateToProps({ company_group, file_data }) {
  return {
    company_group,
    file_data
  };
}

export default connect(mapStateToProps)(GroupTable);