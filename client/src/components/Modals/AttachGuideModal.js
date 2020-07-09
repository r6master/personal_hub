import React, { Component } from 'react';
import { connect } from 'react-redux';
import axios from 'axios';
import { Modal, Select } from 'antd';
import DataTable from '../DataTable';
import { authorizeRequest } from '../../utils/token';
import styles from './Modals.module.css';

const { Option } = Select;
const columns = [
  {
    title: 'Title',
    field: 'title'
  },
  {
    title: 'Description',
    field: 'description',
    cellStyle: { textOverflow: 'ellipsis', whiteSpace: 'nowrap', overflow: 'hidden', maxWidth: 200 },
  },
  {
    title: 'Type',
    field: 'type'
  }
];

class AttachGuideModal extends Component {
  constructor(props) {
    super(props);
    this.state = {
      data: [],
      isFetching: false,
      selectedGuide: null,
      selectedStepId: null,
      steps: []
    };
  }

  async componentDidMount() {
    const { company_id, privacy_level } = this.props.guide.data;
    const group_id = this.props.guide_group.data.map(({ group_id }) => group_id);
    this.setState({ isFetching: true });
    const request = await axios.get(`/api/attachable_guide?privacy_level=${privacy_level}&company_id=${company_id}&group_id={${group_id}}`, authorizeRequest());
    this.setState({ data: request.data, isFetching: false });
  }

  renderSteps() {
    return (
      <Select
        className={styles.GroupInput}
        placeholder='Select a step'
        onSelect={value => this.setState({ selectedStepId: value })}
      >
        {this.state.steps.map(({ id, title }) => <Option key={id}>{title}</Option>)}
      </Select>
    );
  }

  render() {
    return (
      <Modal
        destroyOnClose
        onCancel={this.props.onCancel}
        onOk={() => {
          this.props.onRowClick({ ...this.state.selectedGuide, step_id: this.state.selectedStepId });
          this.props.onCancel();
        }}
        okButtonProps={{ disabled: this.state.selectedGuide ? false : true }}
        visible={this.props.visible}
      >
        <DataTable
          columns={columns}
          data={this.state.data}
          height='30vh'
          onRowClick={async data => {
            const request = await axios.get(`/api/steps?guide_id=${data.id}`, authorizeRequest());
            this.setState({
              selectedGuide: data,
              steps: request.data
            });
          }}
        />
        {this.state.selectedGuide && (
          <>
            <h1>Selected Guide: {this.state.selectedGuide.title}</h1>
            {this.state.steps.length > 0 && this.renderSteps()}
          </>
        )}
      </Modal>
    );
  }
}

function mapStateToProps({ guide, guide_group }) {
  return {
    guide,
    guide_group
  };
};

export default connect(mapStateToProps)(AttachGuideModal);