import React, { Component } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import { Card, Col, Row, Button, Form, Icon, Radio, Select } from 'antd';
import {
  changeGuideInput,
  changeWarningInput,
  addGuideAttach,
  addGuideAttachFromServer,
  changeToolsInput,
  addWarningAttach,
  addWarningAttachFromServer,
  deleteGuideAttach,
  deleteWarningAttach,
  deleteTools,
  fetchTools,
  selectTools
} from '../../actions';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import AssignGuideGroupModal from '../Modals/AssignGuideGroupModal';
import FileUploader from '../FileUploader';
import ToolImage from '../ToolImage';
import styles from './GuideSummary.module.css';

const { Option, OptGroup } = Select;

class GuideSummary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      isGroupBtnVisible: false,
      isGuideGroupModalVisible: false,
      previewModalVisible: false,
      previewType: null,
      previewUrl: null
    };
    this.onPreviewModalCancel = this.onPreviewModalCancel.bind(this);
    this.onGuideGroupModalCancel = this.onGuideGroupModalCancel.bind(this);
    this.onGuideGroupModalOpen = this.onGuideGroupModalOpen.bind(this);
  }

  componentDidMount() {
    this.props.fetchTools();
  }

  onPreviewModalCancel() {
    this.setState({ previewModalVisible: false });
  }

  onGuideGroupModalOpen() {
    this.setState({ isGuideGroupModalVisible: true });
  }

  onGuideGroupModalCancel() {
    this.setState({ isGuideGroupModalVisible: false });
  }

  renderReportType(data) {
    return (
      <Form.Item label='Report Type'>
        <Radio.Group
          disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
          onChange={e => this.props.changeGuideInput(e.target.value, 'report_type')}
          value={!data.report_type ? 'MULTIPLE' : data.report_type}
        >
          <Radio value='MULTIPLE'>Multiple</Radio>
          <Radio value='SINGLE'>Single</Radio>
        </Radio.Group>
      </Form.Item>
    );
  }

  renderTools() {
    return this.props.tools.data.map(({ id, title, tools, url }) => (
      <OptGroup key={id} label={title}>
        {tools.map(({ id, title, type }) => (
          <Option
            key={title}
            tooltype={type}
            url={url}
            value={id}
          >
            {title}
          </Option>
        ))}
      </OptGroup>
    ));
  }

  renderGuideTools(tools) {
    return tools.map(({ url, title, type }, index) => (
      <div key={index}>
        <p>{type}</p>
        <div className={styles.ToolRow}>
          <ToolImage url={url} tools={tools.length} />
          <DebounceInput
            className={`ant-input ${styles.SelectedToolsInput}`}
            debounceTimeout={300}
            disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
            onChange={e => this.props.changeToolsInput(index, e.target.value)}
            value={title}
          />
          {this.props.mode === 'VIEW' && this.props.isModifying && (
            <Button
              ghost
              className={styles.CustomToolRemoveBtn}
              icon='close'
              shape='circle'
              size='small'
              type='danger'
              onClick={() => this.props.deleteTools(index)}
            />
          )}
        </div>
      </div>
    ));
  }

  renderAttaches(data) {
    return data.map(({ name, thumbnail_url, title, type, uid, url }) => (
      <div className={styles.AttachListItem} key={uid}>
        <div className={styles.AttachListItemInner}>
          <Attach
            thumbnail_url={thumbnail_url}
            type={type}
            url={url}
          />
          <p>{title || name}</p>
        </div>
        {(this.props.mode === 'CREATE' || this.props.isModifying) && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='delete'
            onClick={() => this.props.deleteGuideAttach(uid)}
          />
        )}
      </div>
    ));
  }

  renderWarningAttaches(data) {
    return data.map(({ name, thumbnail_url, title, type, uid, url }) => (
      <div className={styles.AttachListItem} key={uid}>
        <div className={styles.AttachListItemInner}>
          <Attach
            thumbnail_url={thumbnail_url}
            type={type}
            url={url}
          />
          <p>{title || name}</p>
        </div>
        {(this.props.mode === 'CREATE' || this.props.isModifying) && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='delete'
            onClick={() => this.props.deleteWarningAttach(uid)}
          />
        )}
      </div>
    ));
  }

  renderEstimatedTime(steps) {
    const time = steps.reduce((acc, curr) => acc + curr.expected_time, 0);
    if (this.props.mode === 'CREATE') {
      return (
        <Form.Item className={styles.FormItem} label='Estimated Time'>
          {time || 0} min
        </Form.Item>
      )
    }

    if (this.props.mode === 'VIEW' && time > 0) {
      return (
        <Form.Item className={styles.FormItem} label='Estimated Time'>
          {time} min
        </Form.Item>
      );
    }

    return null;
  }

  render() {
    const { data } = this.props.guide;

    return (
      <Form onSubmit={this.onFormSubmit}>
        <Row gutter={24}>
          <Col xs={24} sm={24} md={24} lg={12} xl={12}>
            <Card className={styles.SummaryCard} size='small' title={<div><Icon type='project' /> Summary</div>}>
              <Form.Item label='Title' required>
                <DebounceInput
                  className={`ant-input ${styles.Input}`}
                  debounceTimeout={300}
                  disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
                  onChange={e => this.props.changeGuideInput(e.target.value, 'title')}
                  value={data.title}
                />
              </Form.Item>
              <Form.Item label='Description'>
                <DebounceInput
                  className={`ant-input ${styles.Input}`}
                  debounceTimeout={300}
                  disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
                  element='textarea'
                  onChange={e => this.props.changeGuideInput(e.target.value, 'description')}
                  value={data.description}
                />
              </Form.Item>
              {this.renderEstimatedTime(data.steps)}
              <Form.Item className={styles.FormItem} label='Total Steps'>
                {this.props.mode === 'CREATE' ? 1 : data.step_count}
              </Form.Item>
              <Form.Item className={styles.FormItem} label='Attachment'>
                <FileUploader
                  className=''
                  isModifying={this.props.isModifying}
                  mode={this.props.mode}
                  onLocalAttach={({ file }) => this.props.addGuideAttach(file)}
                  onServerAttach={file => this.props.addGuideAttachFromServer(file)}
                  onRemove={file => this.props.deleteGuideAttach(file.uid)}
                />
                <div className={styles.AttachContainer}>
                  {this.renderAttaches(data.attaches)}
                </div>
              </Form.Item>
            </Card>
            <Card className={styles.SettingsCard} size='small' title={<div><Icon type='setting' /> Settings</div>}>
              <Form.Item label='Type'>
                <Radio.Group
                  disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
                  value={data.type}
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
                  value={data.privacy_level}
                >
                  <Option value={1}>PUBLIC</Option>
                  <Option value={2}>COMPANY</Option>
                  <Option value={3}>GROUP</Option>
                </Select>
                {(this.state.isGroupBtnVisible || data.privacy_level === 3) && (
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
          </Col>
          <Col xs={24} sm={24} md={24} lg={12} xl={12}>
            <Card className={styles.ToolsCard} size='small' title={<div><Icon type='tool' /> Tools</div>}>
              <Form.Item>
                <div className={styles.ToolInputContainer}>
                  <Select
                    showSearch
                    className={styles.Input}
                    disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
                    filterOption={(value, option) => option.key.toLowerCase().includes(value)}
                    notFoundContent={null}
                    placeholder='Search for a tool'
                    showArrow={false}
                    onSelect={(value, option) => {
                      this.props.selectTools({
                        id: value,
                        title: option.key,
                        type: option.props.tooltype,
                        url: option.props.url
                      });
                    }}
                  >
                    {this.renderTools()}
                  </Select>
                  {(this.props.mode === 'CREATE' || (this.props.mode === 'VIEW' && this.props.isModifying)) && (
                    <Button
                      ghost
                      className={styles.AddToolsBtn}
                      icon='plus'
                      shape='circle'
                      size='small'
                      type='primary'
                      onClick={() => this.props.selectTools({
                        id: null,
                        title: '',
                        type: 'etc',
                        url: 'image/etc/etc.png'
                      })}
                    />
                  )}
                </div>
                <div className={styles.SelectedToolsContainer}>
                  {data.tools && this.renderGuideTools(data.tools)}
                </div>
              </Form.Item>
            </Card>
            <Card className={styles.WarningCard} size='small' title={<div><Icon className={styles.WarningIcon} type='warning' /> Warning</div>}>
              <Form.Item label='Description'>
                <DebounceInput
                  className={`ant-input ${styles.Input}`}
                  debounceTimeout={300}
                  disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
                  element='textarea'
                  onChange={e => this.props.changeWarningInput(e.target.value, 'description')}
                  value={data.warning && data.warning.description}
                />
              </Form.Item>
              <Form.Item className={styles.FormItem} label='Attachment'>
                <FileUploader
                  className=''
                  isModifying={this.props.isModifying}
                  mode={this.props.mode}
                  onLocalAttach={({ file }) => this.props.addWarningAttach(file)}
                  onServerAttach={file => this.props.addWarningAttachFromServer(file)}
                  onRemove={file => this.props.deleteWarningAttach(file.uid)}
                />
                <div className={styles.AttachContainer}>
                  {this.renderWarningAttaches(data.warning.attaches)}
                </div>
              </Form.Item>
            </Card>
          </Col>
        </Row>
        <AttachModal
          handleOnCancel={this.onPreviewModalCancel}
          isVisible={this.state.previewModalVisible}
          type={this.state.previewType}
          url={this.state.previewUrl}
        />
        <AssignGuideGroupModal
          mode={this.props.mode}
          visible={this.state.isGuideGroupModalVisible}
          onCancel={this.onGuideGroupModalCancel}
        />
      </Form>
    );
  }
}

function mapStateToProps({ guide, tools }) {
  return {
    guide,
    tools
  };
}

export default connect(
  mapStateToProps,
  {
    changeGuideInput,
    changeWarningInput,
    addGuideAttach,
    addGuideAttachFromServer,
    changeToolsInput,
    addWarningAttach,
    addWarningAttachFromServer,
    deleteGuideAttach,
    deleteWarningAttach,
    deleteTools,
    fetchTools,
    selectTools
  }
)(Form.create({ name: 'guide-create' })(GuideSummary));