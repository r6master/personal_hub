import React, { Component } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import { Card, Col, Row, Button, Form, Icon, Radio, Select } from 'antd';
import {
  changeJobInput,
  changeWarningInput,
  changeJobAttach,
  changeJobAttachFromServer,
  changeToolsInput,
  changeWarningAttach,
  changeWarningAttachFromServer,
  deleteJobAttachFromServer,
  deleteWarningAttachFromServer,
  deleteTools,
  selectTools
} from '../../actions';
import Attach from '../Attach';
import AttachModal from '../Modals/AttachModal';
import FileUploader from '../FileUploader';
import ToolImage from '../ToolImage';
import styles from './JobSummary.module.css';

const { Option, OptGroup } = Select;

class JobSummary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      previewModalVisible: false,
      previewType: null,
      previewUrl: null
    };
    this.onPreviewModalCancel = this.onPreviewModalCancel.bind(this);
  }

  onPreviewModalCancel() {
    this.setState({ previewModalVisible: false });
  }

  renderReportType(data) {
    return (
      <Form.Item label='Report Type'>
        <Radio.Group
          disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
          onChange={e => this.props.changeJobInput(e.target.value, 'report_type')}
          value={!data.report_type ? 'MULTIPLE' : data.report_type}
        >
          <Radio value='MULTIPLE'>Multiple</Radio>
          <Radio value='SINGLE'>Single</Radio>
        </Radio.Group>
      </Form.Item>
    );
  }

  renderTools() {
    return this.props.tools.data.map(({ id, title, tools }) => (
      <OptGroup key={id} label={title}>
        {tools.map(({ id, resource_url, title, tool_type }) => (
          <Option
            key={title}
            tooltype={tool_type}
            resourceurl={resource_url}
            value={id}
          >
            {title}
          </Option>
        ))}
      </OptGroup>
    ));
  }

  renderGuideTools(tools) {
    return tools.map(({ resource_url, title, tool_type }, index) => (
      <div key={index}>
        <p>{tool_type}</p>
        <div className={styles.ToolRow}>
          <ToolImage resource_url={resource_url} tools={tools.length} />
          <DebounceInput
            className={`ant-input ${styles.SelectedToolsInput}`}
            debounceTimeout={300}
            disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
            onChange={e => this.props.changeToolsInput(index, e.target.value)}
            value={title}
          />
          <Button
            ghost
            className={styles.CustomToolRemoveBtn}
            disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
            icon='close'
            shape='circle'
            size='small'
            type='danger'
            onClick={() => this.props.deleteTools(index)}
          />
        </div>
      </div>
    ));
  }

  renderAttaches(data) {
    return data.map(({ title, type, url }) => (
      <div className={styles.AttachListItem} key={url}>
        <div className={styles.AttachListItemInner}>
          <Attach
            type={type}
            url={url}
          />
          <p>{title}</p>
        </div>
        {this.props.isModifying && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='delete'
            onClick={() => this.props.changeJobAttach(data.filter(attach => attach.url !== url))}
          />
        )}
      </div>
    ));
  }

  renderAttachesFromServer(data) {
    return data.map(({ title, type, url }) => (
      <div className={styles.AttachListItem} key={url}>
        <div className={styles.AttachListItemInner}>
          <Attach
            type={type}
            url={url}
          />
          <p>{title}</p>
        </div>
        <Icon
          className={styles.AttachRemoveIcon}
          type='delete'
          onClick={() => this.props.deleteJobAttachFromServer(url)}
        />
      </div>
    ));
  }

  renderWarningAttaches(data) {
    return data.map(({ title, type, url }) => (
      <div className={styles.AttachListItem} key={url}>
        <div className={styles.AttachListItemInner}>
          <Attach
            type={type}
            url={url}
          />
          <p>{title}</p>
        </div>
        {this.props.isModifying && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='delete'
            onClick={() => this.props.changeWarningAttach(data.filter(attach => attach.url !== url))}
          />
        )}
      </div>
    ));
  }

  renderWarningAttachesFromServer(data) {
    return data.map(({ title, type, url }) => (
      <div className={styles.AttachListItem} key={url}>
        <div className={styles.AttachListItemInner}>
          <Attach
            type={type}
            url={url}
          />
          <p>{title}</p>
        </div>
        <Icon
          className={styles.AttachRemoveIcon}
          type='delete'
          onClick={() => this.props.deleteWarningAttachFromServer(url)}
        />
      </div>
    ));
  }

  render() {
    const { data } = this.props.job;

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
                  onChange={e => this.props.changeJobInput(e.target.value, 'title')}
                  value={data.title}
                />
              </Form.Item>
              <Form.Item label='Description'>
                <DebounceInput
                  className={`ant-input ${styles.Input}`}
                  debounceTimeout={300}
                  disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
                  element='textarea'
                  onChange={e => this.props.changeJobInput(e.target.value, 'description')}
                  value={data.description}
                />
              </Form.Item>
              <Form.Item className={styles.FormItem} label={<span><Icon type='clock-circle' /> Estimated Time</span>}>
                {data.guide_time || 0} min
              </Form.Item>
              <Form.Item className={styles.FormItem} label={<span><Icon type='unordered-list' /> Total Steps</span>}>
                {this.props.mode === 'CREATE' ? 1 : data.step_count}
              </Form.Item>
              <Form.Item className={styles.FormItem} label='Attachment'>
                <FileUploader
                  className=''
                  fileList={this.props.mode === 'VIEW' ? data.new_attaches : data.attaches}
                  isModifying={this.props.isModifying}
                  mode={this.props.mode}
                  onLocalAttachChange={({ fileList }) => this.props.changeJobAttach(fileList, this.props.mode)}
                  onServerAttachChange={file => this.props.changeJobAttachFromServer(file, this.props.mode)}
                  onRemove={file => {
                    const fileList = this.props.mode === 'VIEW' ? data.new_attaches : data.attaches;
                    this.props.changeJobAttach(fileList.filter(({ uid }) => uid !== file.uid), this.props.mode);
                  }}
                />
                <div className={styles.AttachContainer}>
                  {this.props.mode === 'VIEW' ? this.renderAttaches(data.attaches) : this.renderAttachesFromServer(data.attaches_from_server)}
                </div>
              </Form.Item>
            </Card>
            <Card className={styles.SettingsCard} size='small' title={<div><Icon type='setting' /> Settings</div>}>
              <Form.Item label='Type'>
                <Radio.Group
                  disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
                  value={data.type}
                  onChange={e => this.props.changeJobInput(e.target.value, 'type')}
                >
                  <Radio value='AR'>AR</Radio>
                  <Radio value='PROCEDURE'>Procedure</Radio>
                </Radio.Group>
              </Form.Item>
              <Form.Item label='Privacy Level'>
                <Select
                  className={styles.Input}
                  disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
                  notFoundContent={null}
                  onChange={value => this.props.changeJobInput(value, 'privacy_level')}
                  value={data.privacy_level}
                >
                  <Option value='PUBLIC'>PUBLIC</Option>
                  <Option value='COMPANY'>COMPANY</Option>
                  <Option value='GROUP'>GROUP</Option>
                </Select>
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
                    value={data.tools && data.tools.map(({ tool_id }) => tool_id)}
                    onSelect={(value, option) => {
                      this.props.selectTools({
                        resource_url: option.props.resourceurl,
                        title: option.key,
                        tool_id: value,
                        tool_type: option.props.tooltype
                      });
                    }}
                  >
                    {this.renderTools()}
                  </Select>
                  <Button
                    ghost
                    className={styles.AddToolsBtn}
                    disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
                    icon='plus'
                    shape='circle'
                    size='small'
                    type='primary'
                    onClick={() => this.props.selectTools({
                      resource_url: 'image/etc/etc.png',
                      title: '',
                      tool_id: null,
                      tool_type: 'etc'
                    })}
                  />
                </div>
                <div className={styles.SelectedToolsContainer}>
                  {data.guide_tools && this.renderGuideTools(data.guide_tools)}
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
                  fileList={this.props.mode === 'VIEW' ? data.warning.new_attaches : data.warning.attaches}
                  isModifying={this.props.isModifying}
                  mode={this.props.mode}
                  onLocalAttachChange={({ fileList }) => this.props.changeWarningAttach(fileList, this.props.mode)}
                  onServerAttachChange={file => this.props.changeWarningAttachFromServer(file, this.props.mode)}
                  onRemove={file => {
                    const fileList = this.props.mode === 'VIEW' ? data.warning.new_attaches : data.warning.attaches;
                    this.props.changeWarningAttach(fileList.filter(({ uid }) => uid !== file.uid), this.props.mode);
                  }}
                />
                <div className={styles.AttachContainer}>
                  {this.props.mode === 'VIEW' ? this.renderWarningAttaches(data.warning.attaches) : this.renderWarningAttachesFromServer(data.warning.attaches_from_server)}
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
      </Form>
    );
  }
}

function mapStateToProps({ job, tools }) {
  return {
    job,
    tools
  };
}

export default connect(
  mapStateToProps,
  {
    changeJobInput,
    changeWarningInput,
    changeJobAttach,
    changeJobAttachFromServer,
    changeToolsInput,
    changeWarningAttach,
    changeWarningAttachFromServer,
    deleteJobAttachFromServer,
    deleteWarningAttachFromServer,
    deleteTools,
    selectTools
  }
)(Form.create({ name: 'job-create' })(JobSummary));