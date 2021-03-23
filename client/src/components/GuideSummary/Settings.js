import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Button, Breadcrumb, Card, Form, Icon, Radio, Select } from 'antd';
import AssignGuideGroupModal from '../Modals/AssignGuideGroupModal';
import {
  changeGuideInput,
  fetchGuideGroup,
  resetGuideGroup,
  setDefaultGuidePrivacyLevel,
} from '../../actions';
import styles from './GuideSummary.module.css';

const { Option } = Select;

class Settings extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isGroupBtnVisible: false,
      isGuideGroupModalVisible: false,
    };
    this.onGuideGroupModalOpen = this.onGuideGroupModalOpen.bind(this);
    this.onGuideGroupModalCancel = this.onGuideGroupModalCancel.bind(this);
    this.handleGuideTypeChange = this.handleGuideTypeChange.bind(this);
    this.handleGuidePrivacyLevelChange = this.handleGuidePrivacyLevelChange.bind(
      this
    );
  }

  componentDidMount() {
    const getDefaultPrivacyLevel = () => {
      if (this.props.guide_mode === 'VIEW') {
        return this.props.privacy_level;
      } else {
        if (this.props.current_user.data.company_id) {
          return 'b51529fa-4f5c-4e3f-96a7-347c3bdff769';
        } else {
          return '1f2e980f-c997-47f8-b018-435ab980e5d8';
        }
      }
    };
    this.props.setDefaultGuidePrivacyLevel(getDefaultPrivacyLevel());
  }

  onGuideGroupModalOpen() {
    this.setState({ isGuideGroupModalVisible: true });
  }

  onGuideGroupModalCancel() {
    this.setState({ isGuideGroupModalVisible: false });
  }

  handleGuideTypeChange(e) {
    this.props.changeGuideInput(e.target.value, 'type');
  }

  handleGuidePrivacyLevelChange(value) {
    if (value === '224f542f-5389-4417-be6d-75c5b09e0ff5') {
      this.setState({ isGroupBtnVisible: true });
      this.props.guide_mode === 'VIEW' &&
        this.props.fetchGuideGroup(this.props.guide_id);
    } else {
      this.setState({ isGroupBtnVisible: false });
      this.props.resetGuideGroup();
    }

    this.props.changeGuideInput(value, 'privacy_level');
  }

  renderGuideGroupList() {
    if (this.props.guide_group.data.length > 0) {
      return (
        <Form.Item label='Assigned Group'>
          {this.props.guide_group.data.map(
            ({ group_id, g1_name, g2_name, g3_name, g4_name }) => (
              <Breadcrumb key={group_id} separator='>'>
                <Breadcrumb.Item>{g1_name}</Breadcrumb.Item>
                <Breadcrumb.Item>{g2_name}</Breadcrumb.Item>
                <Breadcrumb.Item>{g3_name}</Breadcrumb.Item>
                <Breadcrumb.Item>{g4_name}</Breadcrumb.Item>
              </Breadcrumb>
            )
          )}
        </Form.Item>
      );
    }

    return null;
  }

  render() {
    return (
      <Card
        className={styles.SettingsCard}
        size='small'
        title={
          <div>
            <Icon type='setting' /> Settings
          </div>
        }
      >
        <Form.Item label='Type'>
          <Radio.Group
            disabled={this.props.guide_mode === 'VIEW'}
            value={this.props.type}
            onChange={this.handleGuideTypeChange}
          >
            <Radio disabled value='AR'>
              AR
            </Radio>
            <Radio value='PROCEDURE'>Procedure</Radio>
            <Radio value='CHECKLIST'>Checklist</Radio>
          </Radio.Group>
        </Form.Item>
        <Form.Item label='Privacy Level'>
          <Select
            className={styles.Input}
            disabled={
              this.props.guide_mode === 'VIEW' && !this.props.is_modifying
            }
            notFoundContent={null}
            onChange={this.handleGuidePrivacyLevelChange}
            value={this.props.privacy_level}
          >
            <Option value='1f2e980f-c997-47f8-b018-435ab980e5d8'>PUBLIC</Option>
            <Option
              disabled={this.props.current_user.data.company_id ? false : true}
              value='b51529fa-4f5c-4e3f-96a7-347c3bdff769'
            >
              COMPANY
            </Option>
            <Option
              disabled={this.props.current_user.data.company_id ? false : true}
              value='224f542f-5389-4417-be6d-75c5b09e0ff5'
            >
              GROUP
            </Option>
            <Option value='dfd897b5-2b88-4a49-8086-cf7d3a01cab6'>
              PRIVATE
            </Option>
          </Select>
          {(this.state.isGroupBtnVisible ||
            this.props.privacy_level ===
              '224f542f-5389-4417-be6d-75c5b09e0ff5') && (
            <Button
              className={styles.GroupBtn}
              disabled={
                this.props.guide_mode === 'VIEW' && !this.props.is_modifying
              }
              icon='more'
              shape='circle'
              size='small'
              onClick={this.onGuideGroupModalOpen}
            />
          )}
        </Form.Item>
        {this.renderGuideGroupList()}
        <AssignGuideGroupModal
          visible={this.state.isGuideGroupModalVisible}
          onCancel={this.onGuideGroupModalCancel}
        />
      </Card>
    );
  }
}

function mapStateToProps({
  current_user,
  guide,
  guide_group,
  guide_mode,
  is_modifying,
}) {
  return {
    current_user,
    guide_group,
    guide_mode,
    is_modifying,
    guide_id: guide.data.id,
    privacy_level: guide.data.privacy_level,
    type: guide.data.type,
  };
}

export default connect(mapStateToProps, {
  changeGuideInput,
  fetchGuideGroup,
  resetGuideGroup,
  setDefaultGuidePrivacyLevel,
})(Settings);
