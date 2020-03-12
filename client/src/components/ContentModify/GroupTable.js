import React, { Component } from 'react';
import { connect } from 'react-redux';
import { withRouter } from 'react-router-dom';
import { Form, Select } from 'antd';
import MaterialTable from 'material-table';
import axios from 'axios';
import styles from './ContentModify.module.css';

const { Option } = Select;
const TOKEN = localStorage.getItem('token');
const AUTHORIZATION = { headers: { Authorization: `Bearer ${TOKEN}` } };

class GroupTable extends Component {
  state = {
    companyGroupDetail: [],
    privacyLevel: [],
    selectedRowKeys: []
  }

  async componentDidMount() {
    const { id, type } = this.props.match.params;
    console.log('hi')
    try {
      const privacyLevel = await axios.get('/api/privacy_level', AUTHORIZATION);
      const currentScenarioData = await this.props.fetchFileData(type, id);
      await this.props.fetchCompanyGroup(currentScenarioData.payload.company_id);
      const companyGroupDetail = await axios.get(`/api/company_group_level?id=${currentScenarioData.payload.company_id}`, AUTHORIZATION);
      const scenarioAuth = await axios.get(`/api/scenario_auth?id=${currentScenarioData.payload.id}`, AUTHORIZATION);
      this.setState({
        companyGroupDetail: companyGroupDetail.data,
        privacyLevel: privacyLevel.data,
        selectedRowKeys: scenarioAuth.data.map(({ l1_id, l2_id, l3_id, l4_id }) => `${l1_id}${l2_id}${l3_id}${l4_id}`)
      });
    } catch (err) {
      return err;
    }
  }

  render() {
    const currentGroup = this.state.companyGroupDetail.filter(({ l1_id, l2_id, l3_id, l4_id }) => this.state.selectedRowKeys.includes(`${l1_id}${l2_id}${l3_id}${l4_id}`));
    const companyGroupColumns = this.props.company_group.data.map(({ level, name }) => (
      {
        title: name,
        field: `group_l${level}`
      }
    ));

    return (
      <>
        <Form.Item label='Privacy Level'>
          {this.props.form.getFieldDecorator('privacy_level', {
            initialValue: this.props.file_data.data.privacy_level
          })(
            <Select
              className={styles.Input}
              notFoundContent={null}
              onSelect={value => value === 'GROUP' ? this.setState({ isVisible: true }) : null}
            >
              {this.state.privacyLevel.map(({ level }) => <Option key={level}>{level}</Option>)}
            </Select>
          )}
        </Form.Item>
        <MaterialTable
          columns={companyGroupColumns}
          data={currentGroup}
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

export default withRouter(connect(mapStateToProps)(Form.create({ name: 'group' })(GroupTable)));