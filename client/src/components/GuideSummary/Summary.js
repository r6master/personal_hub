import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Card, Form, Input, Icon, Row } from 'antd';
import FileUploader from '../FileUploader';
import Attach from '../Attach';
import { addGuideAttach, addGuideAttachFromServer, changeGuideInput, deleteGuideAttach } from '../../actions';
import styles from './GuideSummary.module.css';

const { TextArea } = Input;

class Summary extends Component {
  renderAttaches(data, onClick) {
    return data.map(({ name, thumbnail_url, title, type, uid, url }) => (
      <Attach
        key={uid}
        thumbnail_url={thumbnail_url}
        title={title || name}
        type={type}
        url={url}
      >
        {(this.props.guide_mode === 'CREATE' || this.props.is_modifying) && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='close'
            onClick={() => onClick(uid)}
          />
        )}
      </Attach>
    ));
  }

  renderEstimatedTime(steps) {
    const time = steps.reduce((acc, curr) => acc + curr.expected_time, 0);
    if (this.props.guide_mode === 'CREATE') {
      return (
        <Form.Item className={styles.FormItem} label='Estimated Time'>
          {time || 0} min
        </Form.Item>
      )
    }

    if (this.props.guide_mode === 'VIEW' && time > 0) {
      return (
        <Form.Item className={styles.FormItem} label='Estimated Time'>
          {time} min
        </Form.Item>
      );
    }

    return null;
  }

  render() {
    return (
      <Card className={styles.SummaryCard} size='small' title={<div><Icon type='project' /> Summary</div>}>
        <Form.Item label='Title' required>
          <Input
            className={styles.Input}
            disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
            onChange={e => this.props.changeGuideInput(e.target.value, 'title')}
            value={this.props.title}
          />
        </Form.Item>
        <Form.Item label='Description'>
          <TextArea
            autoSize
            className={styles.Input}
            disabled={this.props.guide_mode === 'VIEW' && !this.props.is_modifying}
            onChange={e => this.props.changeGuideInput(e.target.value, 'description')}
            value={this.props.description}
          />
        </Form.Item>
        {this.renderEstimatedTime(this.props.steps)}
        <Form.Item className={styles.FormItem} label='Attachment'>
          <FileUploader
            className=''
            onLocalAttach={({ file }) => this.props.addGuideAttach(file)}
            onServerAttach={file => this.props.addGuideAttachFromServer(file)}
            onRemove={file => this.props.deleteGuideAttach(file.uid)}
          />
          <Row className={styles.AttachRow} type='flex'>
            {this.renderAttaches(this.props.attaches, this.props.deleteGuideAttach)}
          </Row>
        </Form.Item>
      </Card>
    );
  }
}

function mapStateToProps({ guide, guide_mode, is_modifying }) {
  return {
    guide_mode,
    is_modifying,
    attaches: guide.data.attaches,
    title: guide.data.title,
    description: guide.data.description,
    steps: guide.data.steps
  };
}

export default connect(mapStateToProps, { addGuideAttach, addGuideAttachFromServer, changeGuideInput, deleteGuideAttach })(Summary);