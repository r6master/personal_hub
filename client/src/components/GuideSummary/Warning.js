import React, { Component } from 'react';
import { connect } from 'react-redux';
import { Card, Form, Icon, Input, Row } from 'antd';
import FileUploader from '../FileUploader';
import Attach from '../Attach';
import { addWarningAttach, addWarningAttachFromServer, changeWarningInput, deleteWarningAttach } from '../../actions';
import styles from './GuideSummary.module.css';

const { TextArea } = Input;

class Warning extends Component {
  renderAttaches(data, onClick) {
    return data.map(({ name, thumbnail_url, title, type, uid, url }) => (
      <Attach
        key={uid}
        thumbnail_url={thumbnail_url}
        title={title || name}
        type={type}
        url={url}
      >
        {(this.props.mode === 'CREATE' || this.props.isModifying) && (
          <Icon
            className={styles.AttachRemoveIcon}
            type='delete'
            onClick={() => onClick(uid)}
          />
        )}
      </Attach>
    ));
  }

  render() {
    return (
      <Card className={styles.WarningCard} size='small' title={<div><Icon className={styles.WarningIcon} type='warning' /> Warning</div>}>
        <Form.Item label='Description'>
          <TextArea
            autoSize
            className={styles.Input}
            disabled={this.props.mode === 'VIEW' && !this.props.isModifying}
            onChange={e => this.props.changeWarningInput(e.target.value, 'description')}
            value={this.props.warning && this.props.warning.description}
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
          <Row className={styles.AttachRow} type='flex'>
            {this.renderAttaches(this.props.warning.attaches, this.props.deleteWarningAttach)}
          </Row>
        </Form.Item>
      </Card>
    );
  }
}

function mapStateToProps({ guide }) {
  return {
    warning: guide.data.warning
  };
}

export default connect(mapStateToProps, { addWarningAttach, addWarningAttachFromServer, changeWarningInput, deleteWarningAttach })(Warning);