import React, { Component } from 'react';
import { connect } from 'react-redux';
import { DebounceInput } from 'react-debounce-input';
import { Card, Col, Row, Button, Form, Icon, Radio, Select, Upload } from 'antd';
import { changeJobInput, changeWarningInput, changeJobAttach, changeToolsInput, changeWarningAttach, deleteTools, selectTools } from '../../actions';
import { getBase64Async } from '../../utils/getBase64Async';
import AttachModal from '../Modals/AttachModal';
import ToolImage from '../ToolImage';
import styles from './JobCreate.module.css';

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

  async onFilePreview(file) {
    const preview = await getBase64Async(file);
    file.thumbUrl = preview;
    if (file.type.includes('video')) return '/icon/video.png';
    if (file.type.includes('pdf')) return '/icon/pdf.png';
    return preview;
  }

  onPreviewModalCancel() {
    this.setState({ previewModalVisible: false });
  }

  renderReportType(data) {
    return (
      <Form.Item label='Report Type'>
        <Radio.Group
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

  renderSelectedTools(tools) {
    return tools.map(({ description, resource_url, title }, index) => (
      <div key={index}>
        <p>{title}</p>
        <div className={styles.ToolRow}>
          <ToolImage resource_url={resource_url} tools={tools.length} />
          <DebounceInput
            className='ant-input'
            debounceTimeout={300}
            onChange={e => this.props.changeToolsInput(index, e.target.value)}
            value={description}
          />
          <Button
            ghost
            className={styles.CustomToolRemoveBtn}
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

  render() {
    const { data } = this.props.job;

    return (
      <Form onSubmit={this.onFormSubmit}>
        <Row gutter={24}>
          <Col xs={24} sm={24} md={24} lg={14} xl={14}>
            <Card className={styles.JobCard} size='small' title='Summary'>
              <Form.Item label='Title' required>
                <DebounceInput
                  className={`ant-input ${styles.Input}`}
                  debounceTimeout={300}
                  onChange={e => this.props.changeJobInput(e.target.value, 'title')}
                  value={data.title}
                />
              </Form.Item>
              <Form.Item label='Description'>
                <DebounceInput
                  className={`ant-input ${styles.Input}`}
                  debounceTimeout={300}
                  element='textarea'
                  onChange={e => this.props.changeJobInput(e.target.value, 'description')}
                  value={data.description}
                />
              </Form.Item>
              <Form.Item className={styles.FormItem} label={<span><Icon type='clock-circle' /> Estimated Time</span>}>
                {data.steps && data.steps.reduce((acc, curr) => typeof curr.expected_time === 'number' ? acc + curr.expected_time : null, 0)} min
              </Form.Item>
              <Form.Item className={styles.FormItem} label={<span><Icon type='unordered-list' /> Total Steps</span>}>
                {data.steps && data.steps.length}
              </Form.Item>
              <Form.Item className={styles.FormItem} label='Attachment'>
                <Upload
                  multiple
                  action='/api/job'
                  beforeUpload={() => false}
                  fileList={data.attach}
                  listType='picture'
                  onChange={({ fileList }) => this.props.changeJobAttach(fileList)}
                  onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
                  onRemove={file => this.props.changeJobAttach(data.attach.filter(({ uid }) => uid !== file.uid))}
                  previewFile={file => this.onFilePreview(file)}
                >
                  <Button icon='upload'>Upload</Button>
                </Upload>
              </Form.Item>
            </Card>
            <Card className={styles.JobCard} size='small' title='Settings'>
              <Form.Item label='Type'>
                <Radio.Group
                  value={data.type}
                  onChange={e => {
                    this.props.changeJobInput(e.target.value, 'type');
                    if (e.target.value !== 'REPORT') {
                      this.props.changeJobInput(null, 'report_type');
                    }
                  }}
                >
                  <Radio value='GUIDE'>Guide</Radio>
                  <Radio value='REPORT'>Report</Radio>
                  <Radio value='HOLOSHOW'>Holoshow</Radio>
                </Radio.Group>
              </Form.Item>
              {data.type === 'REPORT' ? this.renderReportType(data) : null}
              <Form.Item label='Privacy Level'>
                <Select
                  className={styles.Input}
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
          <Col xs={24} sm={24} md={24} lg={10} xl={10}>
            <Card className={styles.JobCard} size='small' title='Tools'>
              <Form.Item>
                <div className={styles.ToolInputContainer}>
                  <Select
                    showSearch
                    className={styles.Input}
                    filterOption={(value, option) => option.key.toLowerCase().includes(value)}
                    notFoundContent={null}
                    placeholder='Search for a tool'
                    showArrow={false}
                    value={data.tools && data.tools.map(({ tool_id }) => tool_id)}
                    onSelect={(value, option) => {
                      this.props.selectTools({
                        description: option.key,
                        resource_url: option.props.resourceurl,
                        title: option.props.tooltype,
                        tool_id: value
                      });
                    }}
                  >
                    {this.renderTools()}
                  </Select>
                  <Button
                    ghost
                    className={styles.AddToolsBtn}
                    icon='plus'
                    shape='circle'
                    size='small'
                    type='primary'
                    onClick={() => this.props.selectTools({
                      description: '',
                      resource_url: 'etc.png',
                      title: 'etc',
                      tool_id: null,
                    })}
                  />
                </div>
                <div className={styles.SelectedToolsContainer}>
                  {data.selected_tools && this.renderSelectedTools(data.selected_tools)}
                </div>
              </Form.Item>
            </Card>
            <Card className={styles.JobCard} size='small' title='Warning'>
              <Form.Item label='Title' required>
                <DebounceInput
                  className={`ant-input ${styles.Input}`}
                  debounceTimeout={300}
                  onChange={e => this.props.changeWarningInput(e.target.value, 'title')}
                  value={data.warning && data.warning.title}
                />
              </Form.Item>
              <Form.Item label='Description'>
                <DebounceInput
                  className={`ant-input ${styles.Input}`}
                  debounceTimeout={300}
                  element='textarea'
                  onChange={e => this.props.changeWarningInput(e.target.value, 'description')}
                  value={data.warning && data.warning.description}
                />
              </Form.Item>
              <Form.Item className={styles.FormItem} label='Attachment'>
                <Upload
                  multiple
                  action='/api/job'
                  beforeUpload={() => false}
                  fileList={data.warning.attach}
                  listType='picture'
                  onChange={({ fileList }) => this.props.changeWarningAttach(fileList)}
                  onPreview={({ originFileObj, type }) => this.setState({ previewModalVisible: true, previewType: type, previewUrl: originFileObj.thumbUrl })}
                  onRemove={file => this.props.changeJobAttach(data.warning.warning_attach.filter(({ uid }) => uid !== file.uid))}
                  previewFile={file => this.onFilePreview(file)}
                >
                  <Button icon='upload'>Upload</Button>
                </Upload>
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
  { changeJobInput, changeWarningInput, changeJobAttach, changeToolsInput, changeWarningAttach, deleteTools, selectTools }
)(Form.create({ name: 'job-create' })(JobSummary));