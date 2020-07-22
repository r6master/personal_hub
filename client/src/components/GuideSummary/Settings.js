import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Card, Form, Icon, Radio, Select } from 'antd';
import { changeGuideInput } from '../../actions';
import styles from './GuideSummary.module.css';

const { Option } = Select;

class Settings extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isGroupBtnVisible: false
    }
  }

  render() {
    return (
      <Card className={styles.SettingsCard} size='small' title={<div><Icon type='setting' /> Settings</div>}>
        <Form.Item label='Type'>
          <Radio.Group
            disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
            value={this.props.type}
            onChange={e => this.props.changeGuideInput(e.target.value, 'type')}
          >
            <Radio disabled value='AR'>AR</Radio>
            <Radio value='PROCEDURE'>Procedure</Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item label='Privacy Level'>
          <Select
            className={styles.Input}
            disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
            notFoundContent={null}
            onChange={value => {
              if (value === 3) this.setState({ isGroupBtnVisible: true });
              this.props.changeGuideInput(value, 'privacy_level');
            }}
            value={this.props.privacy_level}
          >
            <Option value={1}>PUBLIC</Option>
            <Option value={2}>COMPANY</Option>
            <Option value={3}>GROUP</Option>
          </Select>
          {(this.state.isGroupBtnVisible || this.props.privacy_level === 3) && (
            <Button
              className={styles.GroupBtn}
              disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
              icon='more'
              shape='circle'
              size='small'
              onClick={this.onGuideGroupModalOpen}
            />
          )}
        </Form.Item>
      </Card>
    );
  }
}

function mapStateToProps({ guide }) {
  return {
    privacy_level: guide.data.privacy_level,
    type: guide.data.type
  };
}

export default connect(mapStateToProps, { changeGuideInput })(Settings);
